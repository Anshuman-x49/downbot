"use client";

import Link from "next/link";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { useConversation } from "../hooks/useConversation";
import { ConversationComposer } from "./ConversationComposer";
import { ConversationHeader } from "./ConversationHeader";
import { ConversationMessageList } from "./ConversationMessageList";
import { ConversationSidebar } from "./ConversationSidebar";

export function ConversationWorkspace() {
  const {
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
    openSidebar,
    closeSidebar,
    retryLoadConversations,
    retryLoadMessages,
    selectConversation,
    openNewConversation,
    handleSignOut,
    handleRetrySession,
  } = useConversation();

  if (status === "error") {
    return (
      <main className="min-h-dvh w-full flex items-center justify-center px-4 bg-light-surface dark:bg-dark-surface">
        <div className="w-full max-w-md rounded-2xl p-6 bg-light-surface-container-low dark:bg-dark-surface-container-low ring-1 ring-black/8 dark:ring-white/8 flex flex-col items-center gap-4 text-center">
          <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Unable to verify session
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            {sessionError ??
              "The authentication server could not be reached. Please try again."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              disabled={isRetryingSession}
              onClick={handleRetrySession}
              className="inline-flex items-center gap-2 rounded-full px-5 py-2 bg-linear-to-r from-light-primary-container to-dark-primary dark:from-dark-primary-container dark:to-dark-primary text-dark-on-primary font-label text-label-sm disabled:opacity-60"
            >
              <span>{isRetryingSession ? "Retrying..." : "Retry"}</span>
              {isRetryingSession ? (
                <LoaderCircle strokeWidth={1.25} className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowUpRight strokeWidth={1.25} className="w-4 h-4" />
              )}
            </button>
            <Link
              href="/signin"
              className="font-label text-label-lg underline decoration-dark-primary underline-offset-4 text-light-on-surface dark:text-dark-on-surface"
            >
              Sign in
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (status === "checking" || status === "anonymous" || !user) {
    return (
      <main className="min-h-dvh w-full flex items-center justify-center px-4 bg-light-surface dark:bg-dark-surface">
        <div className="flex items-center gap-2.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <LoaderCircle
            strokeWidth={1.25}
            className="w-5 h-5 animate-spin text-light-primary dark:text-dark-primary"
          />
          <span className="font-body text-body-md">
            {status === "anonymous"
              ? "Redirecting to sign in..."
              : "Loading workspace..."}
          </span>
        </div>
      </main>
    );
  }

  return (
    <div className="h-dvh w-full flex overflow-hidden bg-light-surface dark:bg-dark-surface">
      <ConversationSidebar
        isOpen={isSidebarOpen}
        isLoading={isLoadingList}
        error={listError}
        userName={user.name}
        userEmail={user.email}
        isSigningOut={isSigningOut}
        onClose={closeSidebar}
        onNewConversation={openNewConversation}
        onSelectConversation={selectConversation}
        onRetry={retryLoadConversations}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 flex flex-col min-w-0 bg-light-surface dark:bg-dark-surface">
        <ConversationHeader
          onOpenSidebar={openSidebar}
          onNewConversation={openNewConversation}
        />
        <ConversationMessageList
          userName={user.name}
          loadingMessagesForId={loadingMessagesForId}
          messagesError={messagesError}
          onRetryMessages={retryLoadMessages}
        />
        <ConversationComposer />
      </main>
    </div>
  );
}
