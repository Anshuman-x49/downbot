import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthPayload, AuthState, AuthUser } from "../types/auth.types";

const initialState: AuthState = {
  user: null,
  accessToken: null,
  status: "checking",
  sessionError: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionReceived(state, { payload }: PayloadAction<AuthPayload>) {
      state.user = payload.user;
      state.accessToken = payload.accessToken;
      state.status = "authenticated";
      state.sessionError = null;
    },
    sessionCleared(
      state,
      { payload }: PayloadAction<string | null | undefined>,
    ) {
      state.user = null;
      state.accessToken = null;
      state.status = "anonymous";
      state.sessionError = payload || null;
    },
    sessionFailed(state, { payload }: PayloadAction<string>) {
      state.status = "error";
      state.sessionError = payload;
    },
    sessionChecking(state) {
      state.status = "checking";
      state.sessionError = null;
    },
    profileReceived(state, { payload }: PayloadAction<AuthUser>) {
      state.user = payload;
    },
  },
});

export const {
  sessionReceived,
  sessionCleared,
  sessionFailed,
  sessionChecking,
  profileReceived,
} = authSlice.actions;

export const selectAuth = (state: { auth: AuthState }) => state.auth;
export const selectAuthUser = (state: { auth: AuthState }) => state.auth.user;
export const selectAuthStatus = (state: { auth: AuthState }) =>
  state.auth.status;
export const selectAccessToken = (state: { auth: AuthState }) =>
  state.auth.accessToken;
export const selectSessionError = (state: { auth: AuthState }) =>
  state.auth.sessionError;

export default authSlice.reducer;
