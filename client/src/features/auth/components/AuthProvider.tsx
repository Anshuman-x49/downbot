"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import {
  configureAxiosAuthBridge,
  runSessionCleanupCallbacks,
} from "@/lib/axios";
import { makeStore, type AppStore } from "@/store";
import { useAppDispatch } from "@/store/hooks";
import { restoreSessionThunk } from "../actions/auth.actions";
import {
  sessionCleared,
  sessionFailed,
  sessionReceived,
} from "../slice/authSlice";

function createBoundAuthStore(): AppStore {
  const store = makeStore();
  if (typeof window !== "undefined") {
    configureAxiosAuthBridge({
      getAccessToken: () => store.getState().auth.accessToken,
      onSessionRefreshed: (payload) => {
        store.dispatch(sessionReceived(payload));
      },
      onUnauthorized: (reason) => {
        runSessionCleanupCallbacks();
        store.dispatch(sessionCleared(reason));
      },
      onSessionError: (reason) => {
        store.dispatch(sessionFailed(reason));
      },
    });
  }
  return store;
}

function AuthSessionBootstrap({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(restoreSessionThunk());
  }, [dispatch]);

  return children;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [store] = useState<AppStore>(createBoundAuthStore);

  return (
    <Provider store={store}>
      <AuthSessionBootstrap>{children}</AuthSessionBootstrap>
    </Provider>
  );
}
