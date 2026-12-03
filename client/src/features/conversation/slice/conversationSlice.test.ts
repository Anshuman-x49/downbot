import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AxiosAdapter } from "axios";
import { apiClient } from "../../../lib/axios";
import { makeStore } from "../../../store";
import { signOutThunk } from "../../auth/actions/auth.actions";
import { sessionCleared, sessionReceived } from "../../auth/slice/authSlice";
import { sendConversationMessageThunk } from "../actions/conversation.actions";
import reducer, {
  aiMessageCompleted,
  aiMessageFailed,
  aiTokenReceived,
  conversationSelected,
  conversationsLoaded,
  conversationStarted,
  messagesLoaded,
  NEW_CONVERSATION_KEY,
  newConversationOpened,
  selectCanSend,
  selectConversationList,
  selectCurrentAiMessage,
  selectCurrentMessages,
  selectCurrentTitle,
  selectHasCurrentAiMessage,
  selectIsCurrent,
  selectIsStreaming,
  userMessageSent,
} from "./conversationSlice";

describe("conversationSlice reducers and selectors", () => {
  it("loads and sorts conversations newest-first while preserving in-flight local items", () => {
    let state = reducer(
      undefined,
      conversationStarted({ id: "local-new", title: "In-flight Chat" }),
    );
    state = reducer(
      state,
      conversationsLoaded([
        { id: "c-old", title: "Older", createdAt: "2026-12-01T10:00:00.000Z" },
        { id: "c-new", title: "Newer", createdAt: "2026-12-02T10:00:00.000Z" },
      ]),
    );

    const root = { conversation: state };
    assert.deepEqual(
      selectConversationList(root).map((c) => c.id),
      ["local-new", "c-new", "c-old"],
    );
  });

  it("promotes __new__ messages on conversationStarted and keeps message array reference stable during token streaming", () => {
    let state = reducer(
      undefined,
      userMessageSent({
        conversationId: NEW_CONVERSATION_KEY,
        content: "Explain streaming",
      }),
    );

    assert.equal(state.messages[NEW_CONVERSATION_KEY]?.length, 1);
    assert.equal(state.aiLatestMessage?.status, "pending");
    assert.equal(selectIsStreaming({ conversation: state }), true);
    assert.equal(selectCanSend({ conversation: state }), false);

    state = reducer(
      state,
      conversationStarted({ id: "conv-1", title: "Streaming Explained" }),
    );

    assert.equal(state.currentConversation, "conv-1");
    assert.equal(state.messages[NEW_CONVERSATION_KEY], undefined);
    assert.equal(state.messages["conv-1"]?.length, 1);
    assert.equal(state.aiLatestMessage?.conversationId, "conv-1");
    assert.equal(selectCurrentTitle({ conversation: state }), "Streaming Explained");
    assert.equal(selectIsCurrent("conv-1")({ conversation: state }), true);

    const messagesBeforeStream = selectCurrentMessages({ conversation: state });

    state = reducer(state, aiTokenReceived("Tokens "));
    const messagesMidStream1 = selectCurrentMessages({ conversation: state });
    state = reducer(state, aiTokenReceived("arrive incrementally."));
    const messagesMidStream2 = selectCurrentMessages({ conversation: state });

    // Committed messages reference MUST stay identical during token streaming.
    assert.equal(messagesMidStream1, messagesBeforeStream);
    assert.equal(messagesMidStream2, messagesBeforeStream);
    assert.equal(
      selectCurrentAiMessage({ conversation: state })?.content,
      "Tokens arrive incrementally.",
    );
    assert.equal(selectHasCurrentAiMessage({ conversation: state }), true);

    state = reducer(state, aiMessageCompleted());

    const messagesAfterComplete = selectCurrentMessages({ conversation: state });
    assert.notEqual(messagesAfterComplete, messagesBeforeStream);
    assert.equal(messagesAfterComplete?.length, 2);
    assert.deepEqual(
      messagesAfterComplete?.map((m) => [m.role, m.content]),
      [
        ["user", "Explain streaming"],
        ["assistant", "Tokens arrive incrementally."],
      ],
    );
    assert.equal(selectCurrentAiMessage({ conversation: state }), null);
    assert.equal(selectCanSend({ conversation: state }), true);
  });

  it("handles errors, existing conversation message caching, and sessionCleared reset", () => {
    let state = reducer(
      undefined,
      userMessageSent({ conversationId: "c-2", content: "Ping" }),
    );
    state = reducer(state, conversationSelected("c-2"));
    state = reducer(
      state,
      messagesLoaded({
        conversationId: "c-2",
        messages: [
          {
            id: "m-server",
            role: "user",
            content: "Earlier",
            createdAt: "2026-12-01T00:00:00.000Z",
          },
        ],
      }),
    );
    assert.equal(state.messages["c-2"]?.length, 1);

    state = reducer(state, aiMessageFailed("Upstream timeout"));
    assert.equal(state.aiLatestMessage?.status, "error");
    assert.equal(state.aiLatestMessage?.error, "Upstream timeout");

    state = reducer(state, newConversationOpened());
    assert.equal(state.currentConversation, null);
    assert.equal(state.aiLatestMessage, null);

    state = reducer(state, sessionCleared());
    assert.deepEqual(state, {
      conversation: [],
      currentConversation: null,
      messages: {},
      aiLatestMessage: null,
    });
  });

  it("aborts in-flight SSE streams and resets conversation state on signOutThunk", async () => {
    const store = makeStore();
    const originalFetch = globalThis.fetch;
    const originalAdapter = apiClient.defaults.adapter;

    store.dispatch(
      sessionReceived({
        user: { id: "u1", name: "Elena", email: "elena@downbot.ai" },
        accessToken: "jwt-1",
      }),
    );

    let capturedSignal: AbortSignal | undefined;
    const encoder = new TextEncoder();

    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      capturedSignal = init?.signal ?? undefined;
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(
            encoder.encode(
              'data: {"conversationId":"c-live","title":"Live Chat"}\n\n',
            ),
          );
          controller.enqueue(encoder.encode('data: {"chunk":"Partial "}\n\n'));
          capturedSignal?.addEventListener(
            "abort",
            () => {
              try {
                controller.error(new DOMException("Aborted", "AbortError"));
              } catch {
                // already closed/errored
              }
            },
            { once: true },
          );
        },
      });
      return new Response(body, {
        status: 200,
        headers: { "Content-Type": "text/event-stream" },
      });
    }) as typeof fetch;

    const logoutAdapter: AxiosAdapter = async (config) => ({
      status: 200,
      statusText: "OK",
      headers: {},
      config,
      data: { success: true, message: "Logged out" },
    });
    apiClient.defaults.adapter = logoutAdapter;

    try {
      const streamPromise = store.dispatch(
        sendConversationMessageThunk({ content: "Hello" }),
      );
      await new Promise((resolve) => setTimeout(resolve, 20));
      assert.equal(
        store.getState().conversation.aiLatestMessage?.content,
        "Partial ",
      );

      await store.dispatch(signOutThunk()).unwrap();
      await streamPromise;

      assert.equal(capturedSignal?.aborted, true);
      assert.equal(store.getState().auth.status, "anonymous");
      assert.deepEqual(store.getState().conversation, {
        conversation: [],
        currentConversation: null,
        messages: {},
        aiLatestMessage: null,
      });
    } finally {
      globalThis.fetch = originalFetch;
      apiClient.defaults.adapter = originalAdapter;
    }
  });
});
