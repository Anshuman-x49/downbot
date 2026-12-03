import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sessionCleared } from "../../auth/slice/authSlice";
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
    // messagesLoaded does not overwrite already populated messages["c-2"]
    assert.equal(state.messages["c-2"]?.length, 1);

    state = reducer(state, aiMessageFailed("Upstream timeout"));
    assert.equal(state.aiLatestMessage?.status, "error");
    assert.equal(state.aiLatestMessage?.error, "Upstream timeout");

    // Switching threads clears prior error indicator
    state = reducer(state, newConversationOpened());
    assert.equal(state.currentConversation, null);
    assert.equal(state.aiLatestMessage, null);

    // Clearing auth session wipes all conversations and messages
    state = reducer(state, sessionCleared());
    assert.deepEqual(state, {
      conversation: [],
      currentConversation: null,
      messages: {},
      aiLatestMessage: null,
    });
  });
});
