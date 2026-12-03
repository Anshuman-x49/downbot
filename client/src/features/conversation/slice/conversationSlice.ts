import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import { sessionCleared } from "@/features/auth/slice/authSlice";
import type {
  ConversationMessage,
  ConversationState,
  ConversationSummary,
} from "../types/conversation.types";

// Messages for a conversation the server has not created yet live under this key.
export const NEW_CONVERSATION_KEY = "__new__";

const initialState: ConversationState = {
  conversation: [],
  currentConversation: null,
  messages: {},
  aiLatestMessage: null,
};

const byNewest = (a: ConversationSummary, b: ConversationSummary) =>
  (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);

const conversationSlice = createSlice({
  name: "conversation",
  initialState,
  reducers: {
    conversationsLoaded(state, { payload }: PayloadAction<ConversationSummary[]>) {
      const known = new Set(payload.map(({ id }) => id));
      // Keep conversations created locally while the list request was in flight.
      const local = state.conversation.filter(({ id }) => !known.has(id));
      state.conversation = [...local, ...[...payload].sort(byNewest)];
    },
    conversationSelected(state, { payload }: PayloadAction<string>) {
      state.currentConversation = payload;
      if (state.aiLatestMessage?.status === "error") {
        state.aiLatestMessage = null;
      }
    },
    newConversationOpened(state) {
      state.currentConversation = null;
      if (state.aiLatestMessage?.conversationId !== NEW_CONVERSATION_KEY) {
        delete state.messages[NEW_CONVERSATION_KEY];
      }
      if (state.aiLatestMessage?.status === "error") {
        state.aiLatestMessage = null;
      }
    },
    messagesLoaded(
      state,
      {
        payload: { conversationId, messages },
      }: PayloadAction<{
        conversationId: string;
        messages: ConversationMessage[];
      }>,
    ) {
      if (!state.messages[conversationId]) {
        state.messages[conversationId] = messages;
      }
    },
    userMessageSent: {
      reducer(
        state,
        {
          payload: { conversationId, message },
        }: PayloadAction<{
          conversationId: string;
          message: ConversationMessage;
        }>,
      ) {
        (state.messages[conversationId] ??= []).push(message);
        state.aiLatestMessage = {
          conversationId,
          content: "",
          status: "pending",
          error: null,
        };
      },
      prepare: ({
        conversationId,
        content,
      }: {
        conversationId: string;
        content: string;
      }) => ({
        payload: {
          conversationId,
          message: {
            id: nanoid(),
            role: "user" as const,
            content,
            createdAt: new Date().toISOString(),
          },
        },
      }),
    },
    conversationStarted(
      state,
      { payload: { id, title } }: PayloadAction<{ id: string; title: string }>,
    ) {
      if (!state.conversation.some((item) => item.id === id)) {
        state.conversation.unshift({
          id,
          title,
          createdAt: new Date().toISOString(),
        });
      }
      if (state.messages[NEW_CONVERSATION_KEY]) {
        state.messages[id] = [
          ...(state.messages[id] ?? []),
          ...state.messages[NEW_CONVERSATION_KEY],
        ];
        delete state.messages[NEW_CONVERSATION_KEY];
      }
      if (state.aiLatestMessage?.conversationId === NEW_CONVERSATION_KEY) {
        state.aiLatestMessage.conversationId = id;
      }
      if (state.currentConversation === null) {
        state.currentConversation = id;
      }
    },
    aiTokenReceived(state, { payload }: PayloadAction<string>) {
      if (!state.aiLatestMessage) return;
      state.aiLatestMessage.content += payload;
      state.aiLatestMessage.status = "streaming";
    },
    aiMessageCompleted(state) {
      const latest = state.aiLatestMessage;
      if (!latest) return;
      if (latest.content) {
        (state.messages[latest.conversationId] ??= []).push({
          id: nanoid(),
          role: "assistant",
          content: latest.content,
          createdAt: new Date().toISOString(),
        });
      }
      state.aiLatestMessage = null;
    },
    aiMessageFailed(state, { payload }: PayloadAction<string>) {
      if (!state.aiLatestMessage) return;
      state.aiLatestMessage.status = "error";
      state.aiLatestMessage.error = payload;
    },
  },
  extraReducers: (builder) => {
    // Never leak one account's conversations into the next session.
    builder.addCase(sessionCleared, () => initialState);
  },
});

export const {
  conversationsLoaded,
  conversationSelected,
  newConversationOpened,
  messagesLoaded,
  userMessageSent,
  conversationStarted,
  aiTokenReceived,
  aiMessageCompleted,
  aiMessageFailed,
} = conversationSlice.actions;

export default conversationSlice.reducer;

type ConversationRootState = { conversation: ConversationState };

// Narrow selectors: each returns a primitive or reference that only changes when its own data does.
export const selectConversationList = (state: ConversationRootState) =>
  state.conversation.conversation;
export const selectCurrentConversationId = (state: ConversationRootState) =>
  state.conversation.currentConversation;
export const selectCurrentKey = (state: ConversationRootState) =>
  state.conversation.currentConversation ?? NEW_CONVERSATION_KEY;
export const selectIsCurrent =
  (id: string) => (state: ConversationRootState) =>
    state.conversation.currentConversation === id;
export const selectCurrentMessages = (state: ConversationRootState) =>
  state.conversation.messages[selectCurrentKey(state)];
export const selectCurrentTitle = (state: ConversationRootState) => {
  const id = state.conversation.currentConversation;
  return id
    ? (state.conversation.conversation.find((item) => item.id === id)?.title ??
        "Conversation")
    : "New conversation";
};
export const selectCurrentAiMessage = (state: ConversationRootState) => {
  const latest = state.conversation.aiLatestMessage;
  return latest && latest.conversationId === selectCurrentKey(state)
    ? latest
    : null;
};
export const selectHasCurrentAiMessage = (state: ConversationRootState) =>
  selectCurrentAiMessage(state) !== null;
export const selectIsStreaming = (state: ConversationRootState) => {
  const status = state.conversation.aiLatestMessage?.status;
  return status === "pending" || status === "streaming";
};
export const selectCanSend = (state: ConversationRootState) =>
  !selectIsStreaming(state) &&
  (state.conversation.currentConversation === null ||
    selectCurrentMessages(state) !== undefined);
