import assert from "node:assert/strict";
import { describe, it } from "node:test";
import authReducer, {
  profileReceived,
  sessionChecking,
  sessionCleared,
  sessionFailed,
  sessionReceived,
} from "./authSlice";

const demoUser = {
  id: "user_123",
  name: "Elena Vance",
  email: "elena@downbot.ai",
};

describe("authSlice reducers", () => {
  it("starts in checking status with empty credentials", () => {
    const state = authReducer(undefined, { type: "@@INIT" });
    assert.deepEqual(state, {
      user: null,
      accessToken: null,
      status: "checking",
      sessionError: null,
    });
  });

  it("handles sessionReceived and clears any prior error", () => {
    const errored = authReducer(undefined, sessionFailed("Temporary error"));
    const next = authReducer(
      errored,
      sessionReceived({ user: demoUser, accessToken: "jwt-token" }),
    );
    assert.deepEqual(next, {
      user: demoUser,
      accessToken: "jwt-token",
      status: "authenticated",
      sessionError: null,
    });
  });

  it("handles sessionCleared with and without payload", () => {
    const signedIn = authReducer(
      undefined,
      sessionReceived({ user: demoUser, accessToken: "jwt-token" }),
    );

    const clearedNoReason = authReducer(signedIn, sessionCleared());
    assert.deepEqual(clearedNoReason, {
      user: null,
      accessToken: null,
      status: "anonymous",
      sessionError: null,
    });

    const clearedWithReason = authReducer(
      signedIn,
      sessionCleared("Session expired"),
    );
    assert.deepEqual(clearedWithReason, {
      user: null,
      accessToken: null,
      status: "anonymous",
      sessionError: "Session expired",
    });
  });

  it("handles sessionFailed and resets cleanly on sessionChecking", () => {
    const failed = authReducer(
      undefined,
      sessionFailed("Server unreachable"),
    );
    assert.equal(failed.status, "error");
    assert.equal(failed.sessionError, "Server unreachable");

    const rechecking = authReducer(failed, sessionChecking());
    assert.equal(rechecking.status, "checking");
    assert.equal(rechecking.sessionError, null);
  });

  it("updates user via profileReceived without altering token or status", () => {
    const signedIn = authReducer(
      undefined,
      sessionReceived({ user: demoUser, accessToken: "jwt-token" }),
    );
    const updatedUser = { ...demoUser, name: "Elena V." };
    const next = authReducer(signedIn, profileReceived(updatedUser));

    assert.deepEqual(next.user, updatedUser);
    assert.equal(next.accessToken, "jwt-token");
    assert.equal(next.status, "authenticated");
  });
});
