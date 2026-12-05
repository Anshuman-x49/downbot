"use client";

import { memo, useMemo } from "react";
import { LoaderCircle, LogOut, MessageSquare, Plus, RotateCcw, X } from "lucide-react";
import { DownBotLogoMark } from "@/features/auth/components/AuthIcons";
import { useAppSelector } from "@/store/hooks";
import { selectConversationList, selectIsCurrent } from "../slice/conversationSlice";

interface ConversationSidebarItemProps {
  id: string;
  title: string;
  onSelect: (id: string) => void;
}

const ConversationSidebarItem = memo(function ConversationSidebarItem({
  id,
  title,
  onSelect,
}: ConversationSidebarItemProps) {
  const isCurrentSelector = useMemo(() => selectIsCurrent(id), [id]);
  const isCurrent = useAppSelector(isCurrentSelector);

  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
        isCurrent
          ? "bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface"
          : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-black/5 dark:hover:bg-white/5 hover:text-light-on-surface dark:hover:text-dark-on-surface"
      }`}
    >
      <MessageSquare strokeWidth={1.25} className="w-4 h-4 shrink-0 opacity-75" />
      <span className="font-body text-body-md truncate">{title}</span>
    </button>
  );
});

interface ConversationSidebarProps {
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  userName: string;
  userEmail: string;
  isSigningOut: boolean;
  onClose: () => void;
  onNewConversation: () => void;
  onSelectConversation: (id: string) => void;
  onRetry: () => void;
  onSignOut: () => void;
}

function ConversationSidebarComponent({
  isOpen,
  isLoading,
  error,
  userName,
  userEmail,
  isSigningOut,
  onClose,
  onNewConversation,
  onSelectConversation,
  onRetry,
  onSignOut,
}: ConversationSidebarProps) {
  const conversations = useAppSelector(selectConversationList);

  return (
    <>
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        aria-label="Conversation sidebar"
        className={`fixed inset-y-0 left-0 z-40 w-72 shrink-0 flex flex-col bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-black/8 dark:border-white/8 transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-14 px-4 flex items-center justify-between border-b border-black/8 dark:border-white/8">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl flex items-center justify-center bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary">
              <DownBotLogoMark className="w-4 h-4" />
            </span>
            <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              DownBot
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-black/5 dark:hover:bg-white/6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <X strokeWidth={1.25} className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3">
          <button
            type="button"
            onClick={onNewConversation}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 bg-light-surface-container-lowest dark:bg-dark-surface-container ring-1 ring-black/8 dark:ring-white/8 font-label text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high active:scale-[0.99] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <Plus strokeWidth={1.25} className="w-4 h-4 text-light-primary dark:text-dark-primary" />
            <span>New chat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-3 flex flex-col gap-1">
          <p className="px-3 pt-1 pb-2 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Recent
          </p>
          {isLoading && conversations.length === 0 && (
            <div className="flex items-center gap-2 px-3 py-2 text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm">
              <LoaderCircle strokeWidth={1.25} className="w-4 h-4 animate-spin" />
              <span>Loading conversations...</span>
            </div>
          )}

          {error && conversations.length === 0 && (
            <div className="rounded-xl p-3 bg-light-error-container/60 dark:bg-dark-error-container/35 ring-1 ring-light-error/30 dark:ring-dark-error/40 flex flex-col gap-2">
              <p className="font-body text-label-sm text-light-on-error-container dark:text-dark-on-error-container">
                {error}
              </p>
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 self-start font-label text-label-sm text-light-on-surface dark:text-dark-on-surface underline underline-offset-4"
              >
                <RotateCcw strokeWidth={1.25} className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {!isLoading && !error && conversations.length === 0 && (
            <p className="px-3 py-2 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No conversations yet.
            </p>
          )}

          {conversations.map((item) => (
            <ConversationSidebarItem
              key={item.id}
              id={item.id}
              title={item.title}
              onSelect={onSelectConversation}
            />
          ))}
        </div>

        <div className="p-3 border-t border-black/8 dark:border-white/8 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface truncate">
              {userName}
            </p>
            <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {userEmail}
            </p>
          </div>
          <button
            type="button"
            disabled={isSigningOut}
            onClick={onSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-xl text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-black/5 dark:hover:bg-white/6 disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            {isSigningOut ? (
              <LoaderCircle strokeWidth={1.25} className="w-4 h-4 animate-spin" />
            ) : (
              <LogOut strokeWidth={1.25} className="w-4 h-4" />
            )}
          </button>
        </div>
      </aside>
    </>
  );
}

export const ConversationSidebar = memo(ConversationSidebarComponent);
