export { AuthProvider } from "./components/AuthProvider";
export { AuthShell } from "./components/AuthShell";
export { SignInForm } from "./components/SignInForm";
export { SignUpForm } from "./components/SignUpForm";
export { WorkspaceGate } from "./components/WorkspaceGate";

export { useAuth } from "./hooks/useAuth";
export { useSignInForm } from "./hooks/useSignInForm";
export { useSignUpForm } from "./hooks/useSignUpForm";

export {
  fetchProfileThunk,
  restoreSessionThunk,
  signInThunk,
  signOutThunk,
  signUpThunk,
} from "./actions/auth.actions";

export {
  default as authReducer,
  profileReceived,
  selectAccessToken,
  selectAuth,
  selectAuthStatus,
  selectAuthUser,
  selectSessionError,
  sessionChecking,
  sessionCleared,
  sessionFailed,
  sessionReceived,
} from "./slice/authSlice";

export type {
  AuthPayload,
  AuthState,
  AuthStatus,
  AuthUser,
  ParsedApiError,
  SignInInput,
  SignUpInput,
  UseAuthResult,
} from "./types/auth.types";
