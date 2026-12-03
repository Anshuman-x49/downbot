import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  apiClient,
  parseApiError,
  refreshSessionOnce,
  runSessionCleanupCallbacks,
} from "@/lib/axios";
import {
  profileReceived,
  sessionChecking,
  sessionCleared,
  sessionFailed,
  sessionReceived,
} from "../slice/authSlice";
import type {
  ApiMessageResponse,
  ApiSuccessResponse,
  AuthPayload,
  AuthState,
  AuthUser,
  ParsedApiError,
  SignInInput,
  SignUpInput,
} from "../types/auth.types";

const createAuthThunk = createAsyncThunk.withTypes<{
  state: { auth: AuthState };
  rejectValue: ParsedApiError;
}>();

export const restoreSessionThunk = createAuthThunk<AuthUser | null, void>(
  "auth/restoreSession",
  async (_arg, { dispatch, getState }) => {
    const initialToken = getState().auth.accessToken;
    const initialStatus = getState().auth.status;

    if (initialStatus !== "authenticated") {
      dispatch(sessionChecking());
    }

    const outcome = await refreshSessionOnce();

    if (outcome.ok) {
      dispatch(sessionReceived(outcome.payload));
      return outcome.payload.user;
    }

    // Never let a stale boot refresh failure wipe a session created concurrently.
    const currentAuth = getState().auth;
    if (
      currentAuth.accessToken !== initialToken ||
      (initialToken === null && currentAuth.status === "authenticated")
    ) {
      return currentAuth.user;
    }

    if (outcome.unauthenticated) {
      dispatch(sessionCleared());
      return null;
    }

    dispatch(sessionFailed(outcome.message));
    return null;
  },
);

export const signInThunk = createAuthThunk<AuthUser, SignInInput>(
  "auth/signIn",
  async (input, { dispatch, rejectWithValue }) => {
    try {
      const response = await apiClient.post<ApiSuccessResponse<AuthPayload>>(
        "/auth/login",
        input,
      );
      const payload = response.data.data;
      dispatch(sessionReceived(payload));
      return payload.user;
    } catch (error) {
      return rejectWithValue(parseApiError(error));
    }
  },
);

export const signUpThunk = createAuthThunk<AuthUser, SignUpInput>(
  "auth/signUp",
  async (input, { dispatch, rejectWithValue }) => {
    try {
      const response = await apiClient.post<ApiSuccessResponse<AuthPayload>>(
        "/auth/register",
        input,
      );
      const payload = response.data.data;
      dispatch(sessionReceived(payload));
      return payload.user;
    } catch (error) {
      return rejectWithValue(parseApiError(error));
    }
  },
);

export const fetchProfileThunk = createAuthThunk<AuthUser, void>(
  "auth/fetchProfile",
  async (_arg, { dispatch, rejectWithValue }) => {
    try {
      const response = await apiClient.get<
        ApiSuccessResponse<{ user: AuthUser }>
      >("/auth/getMe");
      const user = response.data.data.user;
      dispatch(profileReceived(user));
      return user;
    } catch (error) {
      return rejectWithValue(parseApiError(error));
    }
  },
);

export const signOutThunk = createAuthThunk<void, void>(
  "auth/signOut",
  async (_arg, { dispatch }) => {
    runSessionCleanupCallbacks();
    try {
      await apiClient.post<ApiMessageResponse>("/auth/logout");
    } finally {
      // Always reset Redux session state even if the backend refresh cookie already expired.
      dispatch(sessionCleared());
    }
  },
);
