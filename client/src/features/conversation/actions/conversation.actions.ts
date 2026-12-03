import { createAsyncThunk } from "@reduxjs/toolkit";
import { sessionCleared, sessionReceived } from "@/features/auth/slice/authSlice";
import type { ApiSuccessResponse, ParsedApiError } from "@/features/auth/types/auth.types";
import {
  apiClient,
  parseApiError,
  refreshSessionOnce,
  registerSessionCleanup,
} from "@/lib/axios";
import type { RootState } from "@/store";
import {
  aiMessageCompleted,
  aiMessageFailed,
  aiTokenReceived,
  conversationsLoaded,
  conversationStarted,
  messagesLoaded,
  NEW_CONVERSATION_KEY,
  selectCanSend,
  selectCurrentConversationId,
  userMessageSent,
} from "../slice/conversationSlice";
import type {
  ConversationMessage,
  ConversationSummary,
  RawConversationDto,
  RawMessageDto,
} from "../types/conversation.types";
import {
  consumeSseEventStream,
  normalizeConversation,
  normalizeConversationMessage,
  parseStreamHttpError,
} from "../utils/conversation.utils";

const createConversationThunk = createAsyncThunk.withTypes<{
  state: RootState;
  rejectValue: ParsedApiError;
}>();

export const fetchConversationsThunk = createConversationThunk<
  ConversationSummary[],
  void
>("conversation/fetchAll", async (_arg, { dispatch, rejectWithValue }) => {
  try {
    const response = await apiClient.get<
      ApiSuccessResponse<RawConversationDto[]>
    >("/conversation");
    const items = (response.data.data ?? [])
      .map(normalizeConversation)
      .filter((item): item is ConversationSummary => item !== null);
    dispatch(conversationsLoaded(items));
    return items;
  } catch (error) {
    return rejectWithValue(parseApiError(error));
  }
});

export const fetchConversationMessagesThunk = createConversationThunk<
  ConversationMessage[],
  string
>(
  "conversation/fetchMessages",
  async (conversationId, { dispatch, rejectWithValue }) => {
    try {
      const response = await apiClient.get<
        ApiSuccessResponse<{ messages?: RawMessageDto[] }>
      >(`/conversation/messages/${conversationId}`);
      const rawMessages = response.data.data?.messages ?? [];
      const messages = rawMessages
        .map(normalizeConversationMessage)
        .filter((item): item is ConversationMessage => item !== null);
      dispatch(messagesLoaded({ conversationId, messages }));
      return messages;
    } catch (error) {
      return rejectWithValue(parseApiError(error));
    }
  },
);

async function openConversationStream(
  payload: { content: string; conversation: string | null },
  accessToken: string | null,
  signal: AbortSignal,
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  return fetch("/api/conversation", {
    method: "POST",
    credentials: "include",
    headers,
    body: JSON.stringify(payload),
    signal,
  });
}

export const sendConversationMessageThunk = createConversationThunk<
  void,
  { content: string }
>(
  "conversation/sendMessage",
  async ({ content }, { dispatch, getState, rejectWithValue, signal }) => {
    const trimmed = content.trim();
    if (!trimmed) {
      return rejectWithValue({
        message: "Message content cannot be empty.",
        fieldErrors: {},
      });
    }

    const stateBefore = getState();
    if (!selectCanSend(stateBefore)) {
      return rejectWithValue({
        message: "Wait for the current response to finish before sending.",
        fieldErrors: {},
      });
    }

    const currentConversation = selectCurrentConversationId(stateBefore);
    const targetKey = currentConversation ?? NEW_CONVERSATION_KEY;
    const requestPayload = {
      content: trimmed,
      conversation: currentConversation,
    };

    dispatch(userMessageSent({ conversationId: targetKey, content: trimmed }));

    const streamController = new AbortController();
    const onThunkAbort = () => streamController.abort();
    if (signal.aborted) {
      streamController.abort();
    } else {
      signal.addEventListener("abort", onThunkAbort, { once: true });
    }
    const unregisterCleanup = registerSessionCleanup(() => {
      streamController.abort();
    });

    const isStreamStillActive = () => {
      const state = getState();
      return (
        !streamController.signal.aborted &&
        state.auth.status === "authenticated" &&
        state.conversation.aiLatestMessage !== null
      );
    };

    try {
      let response = await openConversationStream(
        requestPayload,
        getState().auth.accessToken,
        streamController.signal,
      );

      if (response.status === 401) {
        const outcome = await refreshSessionOnce();
        if (outcome.ok) {
          dispatch(sessionReceived(outcome.payload));
          response = await openConversationStream(
            requestPayload,
            outcome.payload.accessToken,
            streamController.signal,
          );
        } else {
          if (outcome.unauthenticated) {
            dispatch(sessionCleared());
          } else if (isStreamStillActive()) {
            dispatch(aiMessageFailed(outcome.message));
          }
          return rejectWithValue({
            message: outcome.message,
            fieldErrors: {},
          });
        }
      }

      if (!response.ok) {
        const message = await parseStreamHttpError(response);
        if (isStreamStillActive()) {
          dispatch(aiMessageFailed(message));
        }
        return rejectWithValue({ message, fieldErrors: {} });
      }

      if (!response.body) {
        const message = "Streaming response body is unavailable.";
        if (isStreamStillActive()) {
          dispatch(aiMessageFailed(message));
        }
        return rejectWithValue({ message, fieldErrors: {} });
      }

      let startedConversationId = currentConversation;
      let streamError: string | null = null;
      const reader = response.body.getReader();
      const onAbortCancelReader = () => {
        void reader.cancel().catch(() => {});
      };
      streamController.signal.addEventListener("abort", onAbortCancelReader, {
        once: true,
      });

      try {
        await consumeSseEventStream(reader, (event) => {
          if (!isStreamStillActive()) {
            return;
          }

          if (event.type === "meta") {
            if (!startedConversationId) {
              startedConversationId = event.conversationId;
              dispatch(
                conversationStarted({
                  id: event.conversationId,
                  title: event.title,
                }),
              );
            }
          } else if (event.type === "chunk") {
            if (event.text) {
              dispatch(aiTokenReceived(event.text));
            }
          } else if (event.type === "error") {
            streamError = event.error;
          }
        });
      } finally {
        streamController.signal.removeEventListener(
          "abort",
          onAbortCancelReader,
        );
      }

      if (!isStreamStillActive()) {
        return;
      }

      if (streamError) {
        dispatch(aiMessageFailed(streamError));
        return rejectWithValue({ message: streamError, fieldErrors: {} });
      }

      dispatch(aiMessageCompleted());
    } catch (error) {
      if (!isStreamStillActive()) {
        return;
      }
      const message = parseApiError(error).message;
      dispatch(aiMessageFailed(message));
      return rejectWithValue({ message, fieldErrors: {} });
    } finally {
      unregisterCleanup();
      signal.removeEventListener("abort", onThunkAbort);
    }
  },
);
