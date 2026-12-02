import type { ApiErrorResponse, ParsedApiError } from "../types/auth.types";

const BYPASS_REFRESH_SUFFIXES = [
  "/auth/login",
  "/auth/register",
  "/auth/refreshToken",
  "/auth/logout",
] as const;

/**
 * Ensures post-auth redirect targets stay strictly same-origin relative paths.
 * Rejects protocol-relative URLs ("//evil.com"), backslashes, and full URLs.
 */
export function getSafeRedirectPath(
  rawPath: string | null | undefined,
  fallback = "/",
): string {
  if (!rawPath) return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (/[\r\n\t]/.test(trimmed)) return fallback;
  return trimmed;
}

/**
 * Deduplicates concurrent async invocations into a single inflight promise so
 * parallel 401 responses never trigger duplicate refresh-token rotations.
 */
export function createSingleFlightRunner<T>(
  task: () => Promise<T>,
): () => Promise<T> {
  let inflight: Promise<T> | null = null;

  return () => {
    if (!inflight) {
      inflight = task().finally(() => {
        inflight = null;
      });
    }
    return inflight;
  };
}

/**
 * Checks whether an Axios request URL belongs to an auth endpoint that must
 * never recursively trigger token refresh on 401.
 */
export function isAuthBypassRefreshUrl(url: string | undefined): boolean {
  if (!url) return false;
  const normalized = url.split("?")[0] ?? "";
  return BYPASS_REFRESH_SUFFIXES.some((suffix) => normalized.endsWith(suffix));
}

/**
 * Normalizes Express AppError / express-validator payloads into a user-friendly
 * banner message and per-field errors.
 */
export function parseApiErrorPayload(
  payload: unknown,
  status?: number,
  fallbackMessage = "Something went wrong. Please try again.",
): ParsedApiError {
  const fieldErrors: Record<string, string> = {};

  if (typeof payload === "object" && payload !== null) {
    const body = payload as ApiErrorResponse;
    if (Array.isArray(body.errors)) {
      for (const item of body.errors) {
        if (!item || typeof item !== "object") continue;
        const field = item.path ?? item.field;
        const msg = item.msg ?? item.message;
        if (field && msg && !fieldErrors[field]) {
          fieldErrors[field] = msg;
        }
      }
    }

    if (typeof body.message === "string" && body.message.trim().length > 0) {
      return {
        message: body.message,
        fieldErrors,
      };
    }
  }

  if (status && status >= 500) {
    return {
      message:
        "The server encountered an unexpected error. Please try again shortly.",
      fieldErrors,
    };
  }

  return {
    message: fallbackMessage,
    fieldErrors,
  };
}

/**
 * Routes parsed API field errors to matching form fields, falling back to a
 * form-level error message when no target fields match.
 */
export function applyParsedApiErrors<TField extends string>(
  parsed: ParsedApiError,
  fields: readonly TField[],
  setFieldError: (field: TField, message: string) => void,
  setFormError: (message: string) => void,
): void {
  let mappedField = false;

  for (const field of fields) {
    const message = parsed.fieldErrors[field];
    if (message) {
      setFieldError(field, message);
      mappedField = true;
    }
  }

  if (!mappedField) {
    setFormError(parsed.message);
  }
}
