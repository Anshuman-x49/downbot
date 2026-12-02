import { configureStore, type UnknownAction } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/slice/authSlice";
import type { AuthState } from "@/features/auth/types/auth.types";

export interface RootState {
  auth: AuthState;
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
  if (state && nextAuth === state.auth) {
    return state;
  }
  return { auth: nextAuth };
}

export function makeStore() {
  return configureStore({
    reducer: rootReducer,
    devTools: process.env.NODE_ENV !== "production",
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
