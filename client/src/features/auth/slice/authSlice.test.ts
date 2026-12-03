import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { apiClient, configureAxiosAuthBridge } from "../../../lib/axios";
import { makeStore } from "../../../store";
import { restoreSessionThunk, signInThunk } from "../actions/auth.actions";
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

function makeAxiosHttpError(
  status: number,
  data: unknown,
  config: InternalAxiosRequestConfig,
): AxiosError {
  return new AxiosError(
    `Request failed with status code ${status}`,
    AxiosError.ERR_BAD_RESPONSE,
    config,
    undefined,
    {
      status,
      statusText: String(status),
      headers: {},
      config,
      data,
    },
  );
}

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

describe("auth Redux lifecycle and bridge recovery", () => {
  it("prevents a stale boot refresh 401 from wiping a concurrent sign-in session", async () => {
    const store = makeStore();
    const originalAdapter = apiClient.defaults.adapter;

    const mockAdapter: AxiosAdapter = async (config) => {
      if (config.url?.endsWith("/auth/refreshToken")) {
        await new Promise((resolve) => setTimeout(resolve, 35));
        throw makeAxiosHttpError(401, { message: "No cookie" }, config);
      }

      if (config.url?.endsWith("/auth/login")) {
        return {
          status: 200,
          statusText: "OK",
          headers: {},
          config,
          data: {
            success: true,
            message: "Logged in",
            data: { user: demoUser, accessToken: "fresh-login-jwt" },
          },
        };
      }

      throw new Error(`Unexpected URL: ${config.url}`);
    };

    apiClient.defaults.adapter = mockAdapter;
    try {
      const bootPromise = store.dispatch(restoreSessionThunk());
      await new Promise((resolve) => setTimeout(resolve, 5));
      await store
        .dispatch(
          signInThunk({ email: "elena@downbot.ai", password: "password123" }),
        )
        .unwrap();
      await bootPromise;

      const state = store.getState().auth;
      assert.equal(state.status, "authenticated");
      assert.equal(state.accessToken, "fresh-login-jwt");
      assert.deepEqual(state.user, demoUser);
    } finally {
      apiClient.defaults.adapter = originalAdapter;
    }
  });

  it("routes transient 503 refresh failures to sessionFailed while clearing on 401 expiry", async () => {
    const store = makeStore();
    const originalAdapter = apiClient.defaults.adapter;

    configureAxiosAuthBridge({
      getAccessToken: () => store.getState().auth.accessToken,
      onSessionRefreshed: (payload) => {
        store.dispatch(sessionReceived(payload));
      },
      onUnauthorized: (reason) => {
        store.dispatch(sessionCleared(reason));
      },
      onSessionError: (reason) => {
        store.dispatch(sessionFailed(reason));
      },
    });

    store.dispatch(
      sessionReceived({ user: demoUser, accessToken: "expired-jwt" }),
    );

    let refreshStatus = 503;
    const mockAdapter: AxiosAdapter = async (config) => {
      if (config.url?.endsWith("/auth/refreshToken")) {
        throw makeAxiosHttpError(
          refreshStatus,
          refreshStatus === 503
            ? { message: "Upstream unavailable" }
            : { message: "Refresh expired" },
          config,
        );
      }
      throw makeAxiosHttpError(401, { message: "Token expired" }, config);
    };

    apiClient.defaults.adapter = mockAdapter;
    try {
      await assert.rejects(() => apiClient.get("/auth/getMe"));
      assert.equal(store.getState().auth.status, "error");
      assert.equal(store.getState().auth.sessionError, "Upstream unavailable");
      assert.deepEqual(store.getState().auth.user, demoUser);

      refreshStatus = 401;
      await assert.rejects(() => apiClient.get("/auth/getMe"));
      assert.equal(store.getState().auth.status, "anonymous");
      assert.equal(store.getState().auth.user, null);
      assert.equal(store.getState().auth.accessToken, null);
    } finally {
      apiClient.defaults.adapter = originalAdapter;
    }
  });
});
