import axios, { type InternalAxiosRequestConfig } from "axios";
import type {
  ApiSuccessResponse,
  AuthPayload,
  ParsedApiError,
} from "@/features/auth/types/auth.types";
import {
  createSingleFlightRunner,
  isAuthBypassRefreshUrl,
  parseApiErrorPayload,
} from "@/features/auth/utils/auth.utils";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export interface AxiosAuthBridge {
  getAccessToken: () => string | null;
  onSessionRefreshed: (payload: AuthPayload) => void;
  onUnauthorized: (reason?: string | null) => void;
  onSessionError?: (reason: string) => void;
}

export type RefreshSessionOutcome =
  | { ok: true; payload: AuthPayload }
  | { ok: false; unauthenticated: boolean; message: string };

let authBridge: AxiosAuthBridge | null = null;
const sessionCleanupCallbacks = new Set<() => void>();

/**
 * Registers an in-flight side effect (such as an active SSE stream) to be
 * aborted when the active session ends or expires.
 */
export function registerSessionCleanup(cleanup: () => void): () => void {
  sessionCleanupCallbacks.add(cleanup);
  return () => {
    sessionCleanupCallbacks.delete(cleanup);
  };
}

/**
 * Aborts registered session side effects cleanly during sign-out or expiry.
 */
export function runSessionCleanupCallbacks(): void {
  for (const cleanup of Array.from(sessionCleanupCallbacks)) {
    try {
      cleanup();
    } catch {
      // Ignore individual cleanup errors during teardown.
    }
  }
}

/**
 * Connects Axios interceptors to the active Redux store without introducing
 * circular imports between lib/axios.ts and store/index.ts.
 */
export function configureAxiosAuthBridge(bridge: AxiosAuthBridge): void {
  authBridge = bridge;
}

export const apiClient = axios.create({
  baseURL: "/api",
  withCredentials: true,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
  },
});

function isParsedApiError(value: unknown): value is ParsedApiError {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof (value as ParsedApiError).message === "string" &&
    "fieldErrors" in value &&
    typeof (value as ParsedApiError).fieldErrors === "object" &&
    (value as ParsedApiError).fieldErrors !== null
  );
}

export function parseApiError(error: unknown): ParsedApiError {
  if (isParsedApiError(error)) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return {
        message:
          "Unable to reach the authentication server. Check your connection and try again.",
        fieldErrors: {},
      };
    }
    return parseApiErrorPayload(
      error.response.data,
      error.response.status,
      error.message,
    );
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return { message: error.message, fieldErrors: {} };
  }

  return parseApiErrorPayload(null);
}

/**
 * Single-flight refresh call shared between boot hydration and 401 retries
 * so concurrent requests never trigger Express refresh-token hash revocation.
 */
export const refreshSessionOnce =
  createSingleFlightRunner<RefreshSessionOutcome>(async () => {
    try {
      const response = await apiClient.post<ApiSuccessResponse<AuthPayload>>(
        "/auth/refreshToken",
      );
      const payload = response.data?.data;
      if (payload?.accessToken) {
        return { ok: true, payload };
      }
      return {
        ok: false,
        unauthenticated: true,
        message: "Invalid refresh response payload",
      };
    } catch (error) {
      const parsed = parseApiError(error);
      const status = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;
      const unauthenticated = status === 400 || status === 401;
      return {
        ok: false,
        unauthenticated,
        message: parsed.message,
      };
    }
  });

apiClient.interceptors.request.use((config) => {
  const token = authBridge?.getAccessToken() ?? null;
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as RetryableRequestConfig;
    const status = error.response?.status;

    if (
      status !== 401 ||
      originalRequest._retry ||
      isAuthBypassRefreshUrl(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    const outcome = await refreshSessionOnce();

    if (!outcome.ok) {
      if (outcome.unauthenticated) {
        runSessionCleanupCallbacks();
        authBridge?.onUnauthorized(null);
      } else {
        authBridge?.onSessionError?.(outcome.message);
      }
      return Promise.reject(error);
    }

    authBridge?.onSessionRefreshed(outcome.payload);
    originalRequest.headers.Authorization = `Bearer ${outcome.payload.accessToken}`;
    return apiClient(originalRequest);
  },
);
