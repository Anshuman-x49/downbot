import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyParsedApiErrors,
  createSingleFlightRunner,
  getSafeRedirectPath,
  isAuthBypassRefreshUrl,
  parseApiErrorPayload,
} from "./auth.utils";

describe("getSafeRedirectPath", () => {
  it("allows relative same-origin paths", () => {
    assert.equal(getSafeRedirectPath("/"), "/");
    assert.equal(getSafeRedirectPath("/chat?id=123"), "/chat?id=123");
  });

  it("rejects external, protocol-relative, and malformed targets", () => {
    assert.equal(getSafeRedirectPath("https://evil.example"), "/");
    assert.equal(getSafeRedirectPath("//evil.example"), "/");
    assert.equal(getSafeRedirectPath("/\\evil.example"), "/");
    assert.equal(getSafeRedirectPath("signin"), "/");
    assert.equal(getSafeRedirectPath("/chat\nHost: evil"), "/");
    assert.equal(getSafeRedirectPath(undefined, "/signin"), "/signin");
  });
});

describe("createSingleFlightRunner", () => {
  it("coalesces concurrent executions into a single call and clears afterwards", async () => {
    let invocations = 0;
    const runner = createSingleFlightRunner(async () => {
      invocations += 1;
      await new Promise((resolve) => setTimeout(resolve, 15));
      return invocations;
    });

    const [a, b, c] = await Promise.all([runner(), runner(), runner()]);
    assert.equal(invocations, 1);
    assert.deepEqual([a, b, c], [1, 1, 1]);

    const next = await runner();
    assert.equal(invocations, 2);
    assert.equal(next, 2);
  });
});

describe("isAuthBypassRefreshUrl", () => {
  it("matches auth endpoints and ignores protected endpoints", () => {
    assert.equal(isAuthBypassRefreshUrl("/auth/login"), true);
    assert.equal(isAuthBypassRefreshUrl("/api/auth/register"), true);
    assert.equal(isAuthBypassRefreshUrl("/auth/refreshToken?t=1"), true);
    assert.equal(isAuthBypassRefreshUrl("/auth/logout"), true);
    assert.equal(isAuthBypassRefreshUrl("/auth/getMe"), false);
    assert.equal(isAuthBypassRefreshUrl("/conversation"), false);
  });
});

describe("parseApiErrorPayload", () => {
  it("extracts Express AppError and express-validator field errors", () => {
    const parsed = parseApiErrorPayload({
      success: false,
      message: "Validation failed",
      errors: [
        { path: "email", msg: "Email is invalid" },
        { field: "password", message: "Password too short" },
      ],
    });

    assert.equal(parsed.message, "Validation failed");
    assert.deepEqual(parsed.fieldErrors, {
      email: "Email is invalid",
      password: "Password too short",
    });
  });

  it("handles 5xx fallback safely without exposing raw objects", () => {
    const parsed = parseApiErrorPayload(null, 502);
    assert.match(parsed.message, /unexpected error/i);
    assert.deepEqual(parsed.fieldErrors, {});
  });
});

describe("applyParsedApiErrors", () => {
  it("maps matching field errors without triggering form banner", () => {
    const fields: Record<string, string> = {};
    let banner = "";

    applyParsedApiErrors(
      { message: "Invalid credentials", fieldErrors: { email: "Not found" } },
      ["email", "password"] as const,
      (field, msg) => {
        fields[field] = msg;
      },
      (msg) => {
        banner = msg;
      },
    );

    assert.deepEqual(fields, { email: "Not found" });
    assert.equal(banner, "");
  });

  it("falls back to form banner when no target fields match", () => {
    const fields: Record<string, string> = {};
    let banner = "";

    applyParsedApiErrors(
      { message: "Server offline", fieldErrors: {} },
      ["email", "password"] as const,
      (field, msg) => {
        fields[field] = msg;
      },
      (msg) => {
        banner = msg;
      },
    );

    assert.deepEqual(fields, {});
    assert.equal(banner, "Server offline");
  });
});
