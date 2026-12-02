"use client";

import type { FormEvent, KeyboardEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bot,
  LoaderCircle,
  LogOut,
  MessageSquarePlus,
  PanelLeft,
  SendHorizontal,
  Sparkles,
} from "lucide-react";
import { DownBotLogoMark } from "@/features/auth/components/AuthIcons";
import { QUICK_STARTER_PROMPTS } from "../data/dummyConversations";
import { useDummyConversation } from "../hooks/useDummyConversation";

export function ConversationWorkspace() {
  const {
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
    toggleSidebar,
    selectThread,
    createNewThread,
    sendMessage,
    handleSignOut,
    handleRetrySession,
  } = useDummyConversation();

  if (status === "error") {
    return (
      <main className="relative min-h-dvh w-full flex flex-col items-center justify-center px-4 py-8 md:py-24 bg-light-surface dark:bg-dark-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_50%_20%,rgba(217,119,87,0.12),transparent_70%)]"
        />
        <div className="relative z-10 w-full max-w-md rounded-[2rem] p-2 bg-black/4 dark:bg-white/3 ring-1 ring-black/[0.07] dark:ring-white/8 animate-downbot-enter">
          <div className="rounded-[1.5rem] bg-light-surface-container-low dark:bg-dark-surface-container-low p-card-pad shadow-[inset_0_1px_1px_rgba(245,244,238,0.12)] flex flex-col items-center gap-gutter-lg text-center">
            <span className="inline-flex items-center rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-medium bg-dark-error-container/40 text-dark-error ring-1 ring-dark-error/40">
              Connection Interrupted
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Unable to verify session
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {sessionError ??
                  "The authentication server could not be reached. Please try again."}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-xs">
              <button
                type="button"
                disabled={isRetrying}
                onClick={handleRetrySession}
                className="group inline-flex items-center gap-gutter-sm rounded-full pl-5 pr-2 py-2 bg-linear-to-r from-light-primary-container to-dark-primary dark:from-dark-primary-container dark:to-dark-primary text-dark-on-primary active:scale-[0.98] disabled:opacity-60 transition-[transform,filter,opacity] duration-450 ease-[cubic-bezier(0.32,0.72,0,1)]"
              >
                <span className="font-label text-label-sm">
                  {isRetrying ? "Retrying..." : "Retry connection"}
                </span>
                <span className="w-7 h-7 rounded-full bg-black/15 flex items-center justify-center">
                  {isRetrying ? (
                    <LoaderCircle
                      strokeWidth={1.4}
                      className="w-3.5 h-3.5 animate-spin"
                    />
                  ) : (
                    <ArrowUpRight strokeWidth={1.35} className="w-3.5 h-3.5" />
                  )}
                </span>
              </button>
              <Link
                href="/signin"
                className="font-label text-label-lg underline decoration-dark-primary underline-offset-4 text-light-on-surface dark:text-dark-on-surface"
              >
                Go to Sign in
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (status === "checking" || status === "anonymous" || !user) {
    return (
      <main className="relative min-h-dvh w-full flex flex-col items-center justify-center px-4 py-8 md:py-24 bg-light-surface dark:bg-dark-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_50%_20%,rgba(217,119,87,0.12),transparent_70%)]"
        />
        <div className="relative z-10 w-full max-w-md rounded-[2rem] p-2 bg-black/4 dark:bg-white/3 ring-1 ring-black/[0.07] dark:ring-white/8 animate-downbot-enter">
          <div className="rounded-[1.5rem] bg-light-surface-container-low dark:bg-dark-surface-container-low p-card-pad shadow-[inset_0_1px_1px_rgba(245,244,238,0.12)] flex flex-col items-center gap-gutter-lg text-center">
            <LoaderCircle
              strokeWidth={1.4}
              className="w-5 h-5 text-light-primary dark:text-dark-primary animate-spin"
            />
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                {status === "anonymous"
                  ? "Redirecting to sign in"
                  : "Loading conversation"}
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {status === "anonymous"
                  ? "Sign in to access your DownBot conversations."
                  : "Restoring your encrypted DownBot session."}
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage();
  };

  const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <main className="relative min-h-dvh w-full flex flex-col px-4 py-6 md:px-10 md:py-10 overflow-x-clip bg-light-surface dark:bg-dark-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_18%_12%,rgba(217,119,87,0.14),transparent_65%),radial-gradient(ellipse_60%_50%_at_85%_85%,rgba(181,87,58,0.09),transparent_70%)]"
      />

      {/* Detached Fluid Island Navbar */}
      <nav
        aria-label="Conversation navigation"
        className="sticky top-4 z-30 mx-auto w-full max-w-6xl rounded-full px-3 py-2 bg-light-surface-container-low/85 dark:bg-dark-surface-container-low/80 backdrop-blur-2xl ring-1 ring-black/8 dark:ring-white/10 shadow-[inset_0_1px_1px_rgba(245,244,238,0.14)] flex items-center justify-between gap-gutter-md animate-downbot-enter"
      >
        <div className="flex items-center gap-gutter-sm pl-1">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Toggle thread sidebar"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-black/5 dark:hover:bg-white/6 transition-colors duration-250 ease-[cubic-bezier(0.32,0.72,0,1)]"
          >
            <PanelLeft strokeWidth={1.25} className="w-4 h-4" />
          </button>
          <span className="w-7 h-7 rounded-full flex items-center justify-center bg-linear-to-br from-light-primary-container to-dark-primary dark:from-dark-primary-container dark:to-dark-primary text-dark-on-primary">
            <DownBotLogoMark className="w-3.5 h-3.5" />
          </span>
          <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            DownBot
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.14em] bg-dark-primary/15 text-light-primary dark:text-dark-primary ring-1 ring-dark-primary/30">
            <Sparkles strokeWidth={1.25} className="w-3 h-3" />
            Dummy Preview
          </span>
        </div>

        <div className="flex items-center gap-gutter-md">
          <div className="hidden md:flex flex-col items-end text-right leading-tight">
            <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
              {user.name}
            </span>
            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {user.email}
            </span>
          </div>

          <button
            type="button"
            disabled={isSigningOut}
            onClick={handleSignOut}
            className="group inline-flex items-center gap-gutter-sm rounded-full pl-4 pr-1.5 py-1.5 bg-light-surface-container dark:bg-dark-surface-container-high ring-1 ring-black/8 dark:ring-white/8 text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-bright active:scale-[0.98] disabled:opacity-60 transition-[background-color,transform,opacity] duration-450 ease-[cubic-bezier(0.32,0.72,0,1)]"
          >
            <span className="font-label text-label-sm">
              {isSigningOut ? "Signing out..." : "Sign out"}
            </span>
            <span className="w-6 h-6 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center transition-transform duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-px">
              {isSigningOut ? (
                <LoaderCircle
                  strokeWidth={1.4}
                  className="w-3 h-3 animate-spin"
                />
              ) : (
                <LogOut strokeWidth={1.25} className="w-3 h-3" />
              )}
            </span>
          </button>
        </div>
      </nav>

      {/* Main Conversation Workspace */}
      <div className="relative z-10 w-full max-w-6xl mx-auto mt-6 md:mt-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch animate-downbot-enter-delayed">
        {/* Thread Sidebar (Double-Bezel) */}
        <aside
          className={`${
            isSidebarOpen ? "block" : "hidden"
          } lg:block lg:col-span-4 rounded-[2rem] p-1.5 bg-black/4 dark:bg-white/3 ring-1 ring-black/[0.07] dark:ring-white/8`}
        >
          <div className="h-full rounded-[1.625rem] bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-xl shadow-[inset_0_1px_1px_rgba(245,244,238,0.12)] flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between">
              <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Threads
              </span>
              <button
                type="button"
                onClick={createNewThread}
                className="inline-flex items-center gap-gutter-xs rounded-full px-3 py-1.5 bg-dark-primary/15 text-light-primary dark:text-dark-primary ring-1 ring-dark-primary/30 hover:bg-dark-primary/25 active:scale-[0.98] font-label text-label-sm transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
              >
                <MessageSquarePlus strokeWidth={1.25} className="w-3.5 h-3.5" />
                <span>New thread</span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {threads.map((thread) => {
                const isSelected = thread.id === activeThread.id;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => selectThread(thread.id)}
                    className={`w-full text-left rounded-2xl p-gutter-md ring-1 transition-[background-color,ring-color,transform] duration-320 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.99] ${
                      isSelected
                        ? "bg-light-surface-container-high dark:bg-dark-surface-container-high ring-light-primary/45 dark:ring-dark-primary/45 shadow-[inset_0_1px_0_rgba(245,244,238,0.1)]"
                        : "bg-light-surface-container/60 dark:bg-dark-surface-container-lowest/60 ring-black/5 dark:ring-white/6 hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                        {thread.title}
                      </span>
                      <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                        {thread.updatedAt}
                      </span>
                    </div>
                    <p className="mt-1 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2 text-pretty">
                      {thread.preview}
                    </p>
                  </button>
                );
              })}
            </div>

            {profileNotice && (
              <p
                role="status"
                className="mt-auto rounded-xl px-gutter-md py-gutter-sm bg-dark-error-container/40 ring-1 ring-dark-error/40 font-body text-label-sm text-dark-on-error-container"
              >
                {profileNotice}
              </p>
            )}
          </div>
        </aside>

        {/* Active Conversation Stage (Double-Bezel) */}
        <section className="lg:col-span-8 rounded-[2rem] p-1.5 sm:p-2 bg-black/4 dark:bg-white/3 ring-1 ring-black/[0.07] dark:ring-white/8 flex flex-col">
          <div className="relative flex-1 rounded-[1.625rem] sm:rounded-[1.5rem] bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-lg sm:p-card-pad shadow-[inset_0_1px_1px_rgba(245,244,238,0.14)] flex flex-col justify-between gap-gutter-xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-dark-primary/70 to-transparent"
            />

            {/* Thread Header */}
            <header className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-lg border-b border-black/6 dark:border-white/[0.07]">
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="w-9 h-9 rounded-xl bg-dark-primary/15 text-light-primary dark:text-dark-primary ring-1 ring-dark-primary/30 flex items-center justify-center shrink-0">
                  <Bot strokeWidth={1.25} className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h1 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface truncate">
                    {activeThread.title}
                  </h1>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {activeThread.messages.length}{" "}
                    {activeThread.messages.length === 1
                      ? "message"
                      : "messages"}{" "}
                    • Dummy Feature Mode
                  </p>
                </div>
              </div>
            </header>

            {/* Message Feed */}
            <div className="flex-1 flex flex-col gap-gutter-lg py-gutter-sm min-h-70 max-h-[52dvh] overflow-y-auto pr-1">
              {activeThread.messages.map((message) => {
                const isUser = message.role === "user";
                return (
                  <div
                    key={message.id}
                    className={`flex flex-col gap-gutter-xs ${
                      isUser ? "items-end" : "items-start"
                    }`}
                  >
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
                      {isUser ? user.name : "DownBot"} • {message.timestamp}
                    </span>
                    <div
                      className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-gutter-lg py-gutter-md font-body text-body-md whitespace-pre-line text-pretty ring-1 ${
                        isUser
                          ? "bg-user-bubble dark:bg-dark-primary/20 text-light-on-surface dark:text-dark-on-surface ring-dark-primary/35"
                          : "bg-light-surface-container dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface ring-black/6 dark:ring-white/8 shadow-[inset_0_1px_0_rgba(245,244,238,0.06)]"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                );
              })}

              {isReplying && (
                <div className="flex items-center gap-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
                  <LoaderCircle
                    strokeWidth={1.35}
                    className="w-4 h-4 animate-spin text-dark-primary"
                  />
                  <span className="font-mono text-mono-sm">
                    DownBot is drafting a dummy reply...
                  </span>
                </div>
              )}
            </div>

            {/* Starter Chips + Double-Bezel Composer */}
            <div className="flex flex-col gap-gutter-md pt-gutter-md border-t border-black/6 dark:border-white/[0.07]">
              <div className="flex flex-wrap gap-gutter-sm">
                {QUICK_STARTER_PROMPTS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    disabled={isReplying}
                    onClick={() => sendMessage(starter)}
                    className="rounded-full px-3 py-1.5 bg-light-surface-container/70 dark:bg-dark-surface-container-lowest/80 ring-1 ring-black/6 dark:ring-white/8 hover:ring-dark-primary/40 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface disabled:opacity-50 transition-[color,ring-color] duration-280 ease-[cubic-bezier(0.32,0.72,0,1)]"
                  >
                    {starter}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="w-full">
                <div className="rounded-2xl p-0.75 bg-black/3 dark:bg-white/2 ring-1 ring-black/[0.07] dark:ring-white/8 focus-within:ring-light-primary/70 dark:focus-within:ring-dark-primary/70 transition-[ring-color] duration-320 ease-[cubic-bezier(0.32,0.72,0,1)]">
                  <div className="flex items-end gap-gutter-sm rounded-[13px] bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-2 pl-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.04)]">
                    <textarea
                      rows={2}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={handleComposerKeyDown}
                      placeholder="Message DownBot (dummy preview)..."
                      aria-label="Message DownBot"
                      className="flex-1 resize-none bg-transparent py-1.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim() || isReplying}
                      aria-label="Send message"
                      className="group inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-full bg-linear-to-r from-light-primary-container to-dark-primary dark:from-dark-primary-container dark:to-dark-primary text-dark-on-primary shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)] hover:brightness-105 active:scale-[0.95] disabled:opacity-45 disabled:cursor-not-allowed transition-[transform,filter,opacity] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)]"
                    >
                      {isReplying ? (
                        <LoaderCircle
                          strokeWidth={1.4}
                          className="w-4 h-4 animate-spin"
                        />
                      ) : (
                        <SendHorizontal
                          strokeWidth={1.35}
                          className="w-4 h-4 transition-transform duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5"
                        />
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
