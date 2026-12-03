"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth";
import { parseApiError } from "@/lib/axios";
import { useAppDispatch, useAppStore } from "@/store/hooks";
import {
  fetchConversationMessagesThunk,
  fetchConversationsThunk,
} from "../actions/conversation.actions";
import {
  conversationSelected,
  newConversationOpened,
} from "../slice/conversationSlice";

export function useConversation() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const { user, status, sessionError, signOut, refreshSession, fetchProfile } =
    useAuth();

  const [isLoadingList, setIsLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [loadingMessagesForId, setLoadingMessagesForId] = useState<
    string | null
  >(null);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isRetryingSession, setIsRetryingSession] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const bootFetchedRef = useRef(false);
  const signingOutRef = useRef(false);
  const messageRequestIdRef = useRef(0);

  useEffect(() => {
    if (status === "anonymous") {
      bootFetchedRef.current = false;
      if (!signingOutRef.current) {
        router.replace("/signin?next=/conversation");
      }
    }
  }, [status, router]);

  const loadConversations = useCallback(async () => {
    setIsLoadingList(true);
    setListError(null);
    try {
      await dispatch(fetchConversationsThunk()).unwrap();
    } catch (error) {
      setListError(parseApiError(error).message);
    } finally {
      setIsLoadingList(false);
    }
  }, [dispatch]);

  useEffect(() => {
    if (status !== "authenticated" || bootFetchedRef.current) return;
    bootFetchedRef.current = true;
    signingOutRef.current = false;

    if (!store.getState().auth.user) {
      void fetchProfile().catch(() => {
        // Session endpoint normally embeds user summary; profile fetch is only a fallback.
      });
    }
    void loadConversations();
  }, [status, store, fetchProfile, loadConversations]);

  const loadMessagesForConversation = useCallback(
    async (conversationId: string) => {
      const requestId = ++messageRequestIdRef.current;
      setLoadingMessagesForId(conversationId);
      setMessagesError(null);

      try {
        await dispatch(fetchConversationMessagesThunk(conversationId)).unwrap();
      } catch (error) {
        if (messageRequestIdRef.current === requestId) {
          setMessagesError(parseApiError(error).message);
        }
      } finally {
        if (messageRequestIdRef.current === requestId) {
          setLoadingMessagesForId((current) =>
            current === conversationId ? null : current,
          );
        }
      }
    },
    [dispatch],
  );

  const selectConversation = useCallback(
    (conversationId: string) => {
      setIsSidebarOpen(false);
      setMessagesError(null);
      dispatch(conversationSelected(conversationId));

      const cached = store.getState().conversation.messages[conversationId];
      if (!cached) {
        void loadMessagesForConversation(conversationId);
      } else {
        messageRequestIdRef.current += 1;
        setLoadingMessagesForId(null);
      }
    },
    [dispatch, store, loadMessagesForConversation],
  );

  const openNewConversation = useCallback(() => {
    messageRequestIdRef.current += 1;
    setLoadingMessagesForId(null);
    setMessagesError(null);
    setIsSidebarOpen(false);
    dispatch(newConversationOpened());
  }, [dispatch]);

  const retryLoadMessages = useCallback(() => {
    const currentId = store.getState().conversation.currentConversation;
    if (currentId) {
      void loadMessagesForConversation(currentId);
    }
  }, [store, loadMessagesForConversation]);

  const handleSignOut = useCallback(async () => {
    signingOutRef.current = true;
    setIsSigningOut(true);
    try {
      await signOut();
      router.replace("/signin");
    } catch (error) {
      signingOutRef.current = false;
      throw error;
    } finally {
      setIsSigningOut(false);
    }
  }, [signOut, router]);

  const handleRetrySession = useCallback(async () => {
    setIsRetryingSession(true);
    try {
      await refreshSession();
    } finally {
      setIsRetryingSession(false);
    }
  }, [refreshSession]);

  return {
    user,
    status,
    sessionError,
    isLoadingList,
    listError,
    loadingMessagesForId,
    messagesError,
    isSigningOut,
    isRetryingSession,
    isSidebarOpen,
    openSidebar: () => setIsSidebarOpen(true),
    closeSidebar: () => setIsSidebarOpen(false),
    retryLoadConversations: loadConversations,
    retryLoadMessages,
    selectConversation,
    openNewConversation,
    handleSignOut,
    handleRetrySession,
  };
}
