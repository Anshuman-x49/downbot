export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthPayload {
  user: AuthUser;
  accessToken: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiMessageResponse {
  success: true;
  message: string;
}

export interface ApiErrorItem {
  path?: string;
  field?: string;
  msg?: string;
  message?: string;
}

export interface ApiErrorResponse {
  success?: false;
  message?: string;
  errors?: ApiErrorItem[];
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
}

export type AuthStatus =
  | "checking"
  | "authenticated"
  | "anonymous"
  | "error";

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  status: AuthStatus;
  sessionError: string | null;
}

export interface ParsedApiError {
  message: string;
  fieldErrors: Record<string, string>;
}

export interface UseAuthResult {
  user: AuthUser | null;
  accessToken: string | null;
  status: AuthStatus;
  sessionError: string | null;
  signIn: (input: SignInInput) => Promise<AuthUser>;
  signUp: (input: SignUpInput) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<AuthUser | null>;
  fetchProfile: () => Promise<AuthUser>;
}
