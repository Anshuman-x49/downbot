import { configureStore, type UnknownAction } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/slice/authSlice";
import type { AuthState } from "@/features/auth/types/auth.types";
import conversationReducer from "@/features/conversation/slice/conversationSlice";
import type { ConversationState } from "@/features/conversation/types/conversation.types";

export interface RootState {
  auth: AuthState;
  conversation: ConversationState;
}

/**
 * Single root reducer avoids Redux `combineReducers`' runtime `Math.random()`
 * probe inside Next.js 16 `cacheComponents` client prerenders.
 */
function rootReducer(
  state: RootState | undefined,
  action: UnknownAction,
): RootState {
  const nextAuth = authReducer(state?.auth, action);
  const nextConversation = conversationReducer(state?.conversation, action);

  if (
    state &&
    nextAuth === state.auth &&
    nextConversation === state.conversation
  ) {
    return state;
  }

  return {
    auth: nextAuth,
    conversation: nextConversation,
  };
}

export function makeStore() {
  return configureStore({
    reducer: rootReducer,
    devTools: process.env.NODE_ENV !== "production",
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
