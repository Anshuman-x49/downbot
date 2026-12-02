"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth";
import { parseApiError } from "@/lib/axios";
import { INITIAL_DUMMY_THREADS } from "../data/dummyConversations";
import type { DummyMessage, DummyThread } from "../types/conversation.types";
import {
  buildDummyAssistantReply,
  buildThreadTitle,
} from "../utils/conversation.utils";

export function useDummyConversation() {
  const router = useRouter();
  const { user, status, sessionError, signOut, refreshSession, fetchProfile } =
    useAuth();

  const [threads, setThreads] = useState<DummyThread[]>(INITIAL_DUMMY_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(
    INITIAL_DUMMY_THREADS[0].id,
  );
  const [draft, setDraft] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const profileFetchedRef = useRef(false);

  useEffect(() => {
    if (status === "anonymous") {
      router.replace("/signin?next=/conversation");
    }
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated" || profileFetchedRef.current) return;
    profileFetchedRef.current = true;
    let active = true;

    void fetchProfile()
      .then(() => {
        if (active) setProfileNotice(null);
      })
      .catch((error) => {
        if (active) setProfileNotice(parseApiError(error).message);
      });

    return () => {
      active = false;
    };
  }, [status, fetchProfile]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) {
        clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const activeThread =
    threads.find((thread) => thread.id === activeThreadId) ?? threads[0];

  const selectThread = useCallback((threadId: string) => {
    setActiveThreadId(threadId);
    setIsSidebarOpen(false);
  }, []);

  const createNewThread = useCallback(() => {
    if (replyTimerRef.current) {
      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
      setIsReplying(false);
    }

    const id = `thread-${Date.now()}`;
    const nextThread: DummyThread = {
      id,
      title: "New conversation",
      updatedAt: "Just now",
      preview: "Ask DownBot anything to start this dummy thread.",
      messages: [
        {
          id: `msg-init-${Date.now()}`,
          role: "assistant",
          timestamp: "Now",
          content:
            "Started a fresh dummy thread. Type a message below to preview multi-turn replies.",
        },
      ],
    };

    setThreads((prev) => [nextThread, ...prev]);
    setActiveThreadId(id);
    setIsSidebarOpen(false);
  }, []);

  const sendMessage = useCallback(
    (rawContent?: string) => {
      const content = (rawContent ?? draft).trim();
      if (!content || isReplying) return;

      const targetThreadId = activeThread.id;
      const userMessage: DummyMessage = {
        id: `msg-user-${Date.now()}`,
        role: "user",
        content,
        timestamp: "Just now",
      };

      setThreads((prev) =>
        prev.map((thread) => {
          if (thread.id !== targetThreadId) return thread;
          const isUntouchedNew =
            thread.title === "New conversation" && thread.messages.length <= 1;
          return {
            ...thread,
            title: isUntouchedNew ? buildThreadTitle(content) : thread.title,
            updatedAt: "Just now",
            preview: content,
            messages: [...thread.messages, userMessage],
          };
        }),
      );

      if (!rawContent) {
        setDraft("");
      }

      setIsReplying(true);
      if (replyTimerRef.current) {
        clearTimeout(replyTimerRef.current);
      }

      replyTimerRef.current = setTimeout(() => {
        const assistantMessage: DummyMessage = {
          id: `msg-bot-${Date.now()}`,
          role: "assistant",
          content: buildDummyAssistantReply(content),
          timestamp: "Just now",
        };

        setThreads((prev) =>
          prev.map((thread) =>
            thread.id === targetThreadId
              ? {
                  ...thread,
                  updatedAt: "Just now",
                  preview: assistantMessage.content.split("\n")[0] ?? content,
                  messages: [...thread.messages, assistantMessage],
                }
              : thread,
          ),
        );
        setIsReplying(false);
        replyTimerRef.current = null;
      }, 420);
    },
    [activeThread.id, draft, isReplying],
  );

  const handleSignOut = useCallback(async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      router.replace("/signin");
    } finally {
      setIsSigningOut(false);
    }
  }, [signOut, router]);

  const handleRetrySession = useCallback(async () => {
    setIsRetrying(true);
    try {
      await refreshSession();
    } finally {
      setIsRetrying(false);
    }
  }, [refreshSession]);

  return {
    user,
    status,
    sessionError,
    profileNotice,
    threads,
    activeThread,
    draft,
    setDraft,
    isReplying,
    isSigningOut,
    isRetrying,
    isSidebarOpen,
    toggleSidebar: () => setIsSidebarOpen((prev) => !prev),
    selectThread,
    createNewThread,
    sendMessage,
    handleSignOut,
    handleRetrySession,
  };
}
