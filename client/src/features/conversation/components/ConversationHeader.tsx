"use client";

import { memo } from "react";
import { PanelLeft, Plus } from "lucide-react";
import { useAppSelector } from "@/store/hooks";
import { selectCurrentTitle } from "../slice/conversationSlice";

interface ConversationHeaderProps {
  onOpenSidebar: () => void;
  onNewConversation: () => void;
}

function ConversationHeaderComponent({
  onOpenSidebar,
  onNewConversation,
}: ConversationHeaderProps) {
  const title = useAppSelector(selectCurrentTitle);

  return (
    <header className="h-14 shrink-0 px-4 sm:px-6 border-b border-black/8 dark:border-white/8 flex items-center justify-between gap-3 bg-light-surface dark:bg-dark-surface">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open sidebar"
          className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-black/5 dark:hover:bg-white/6"
        >
          <PanelLeft strokeWidth={1.25} className="w-4 h-4" />
        </button>
        <h1 className="font-headline text-body-lg sm:text-title-lg text-light-on-surface dark:text-dark-on-surface truncate">
          {title}
        </h1>
      </div>

      <button
        type="button"
        onClick={onNewConversation}
        aria-label="New chat"
        className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-black/5 dark:hover:bg-white/6"
      >
        <Plus strokeWidth={1.25} className="w-4 h-4" />
      </button>
    </header>
  );
}

export const ConversationHeader = memo(ConversationHeaderComponent);
