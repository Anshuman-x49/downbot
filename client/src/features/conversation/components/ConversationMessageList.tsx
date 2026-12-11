"use client";

import { memo, useEffect, useRef } from "react";
import { AlertCircle, Bot, LoaderCircle, RotateCcw } from "lucide-react";
import { DownBotLogoMark } from "@/features/auth/components/AuthIcons";
import { useAppSelector } from "@/store/hooks";
import {
  selectCurrentConversationId,
  selectCurrentMessages,
} from "../slice/conversationSlice";
import type { ConversationMessage } from "../types/conversation.types";
import { AiMarkdownContent } from "./AiMarkdownContent";
import { StreamingAiMessage } from "./StreamingAiMessage";

const MessageRow = memo(function MessageRow({
  message,
  userName,
}: {
  message: ConversationMessage;
  userName: string;
}) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}
    >
      <div
        className={`flex items-center gap-1.5 px-1 text-light-on-surface-variant dark:text-dark-on-surface-variant`}
      >
        {!isUser && (
          <Bot
            strokeWidth={1.25}
            className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary"
          />
        )}
        <span className="font-label text-label-sm">
          {isUser ? userName : "DownBot"}
        </span>
      </div>
      {isUser ? (
        <div className="max-w-[88%] sm:max-w-[78%] rounded-2xl bg-user-bubble dark:bg-dark-surface-container-high px-4 py-3 font-body text-[15.5px] leading-[1.65] text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap text-pretty">
          {message.content}
        </div>
      ) : (
        <div className="w-full max-w-full px-1 py-1 text-light-on-surface dark:text-dark-on-surface">
          <AiMarkdownContent content={message.content} />
        </div>
      )}
    </div>
  );
});

interface CommittedMessagesFeedProps {
  userName: string;
  loadingMessagesForId: string | null;
  messagesError: string | null;
  onRetryMessages: () => void;
}

const CommittedMessagesFeed = memo(function CommittedMessagesFeed({
  userName,
  loadingMessagesForId,
  messagesError,
  onRetryMessages,
}: CommittedMessagesFeedProps) {
  const currentId = useAppSelector(selectCurrentConversationId);
  const messages = useAppSelector(selectCurrentMessages);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [currentId, messages?.length]);

  if (currentId !== null && messages === undefined) {
    if (messagesError && loadingMessagesForId !== currentId) {
      return (
        <div
          role="alert"
          className="my-auto mx-auto max-w-md rounded-2xl p-4 bg-light-error-container/60 dark:bg-dark-error-container/35 ring-1 ring-light-error/30 dark:ring-dark-error/40 flex flex-col items-center gap-3 text-center"
        >
          <AlertCircle
            strokeWidth={1.25}
            className="w-5 h-5 text-light-on-error-container dark:text-dark-on-error-container"
          />
          <p className="font-body text-body-md text-light-on-error-container dark:text-dark-on-error-container">
            {messagesError}
          </p>
          <button
            type="button"
            onClick={onRetryMessages}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container-low font-label text-label-sm text-light-on-surface dark:text-dark-on-surface ring-1 ring-black/10 dark:ring-white/10"
          >
            <RotateCcw strokeWidth={1.25} className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      );
    }

    return (
      <div className="my-auto flex items-center justify-center gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <LoaderCircle strokeWidth={1.25} className="w-4 h-4 animate-spin text-light-primary dark:text-dark-primary" />
        <span className="font-body text-body-md">Loading messages...</span>
      </div>
    );
  }

  if (!messages || messages.length === 0) {
    return (
      <div className="my-auto flex flex-col items-center justify-center gap-3 px-4 py-12 text-center">
        <span className="w-11 h-11 rounded-2xl flex items-center justify-center bg-light-surface-container dark:bg-dark-surface-container ring-1 ring-black/8 dark:ring-white/8 text-light-primary dark:text-dark-primary">
          <DownBotLogoMark className="w-5 h-5" />
        </span>
        <p className="font-serif text-2xl sm:text-3xl tracking-tight text-light-on-surface dark:text-dark-on-surface">
          How can I help today?
        </p>
        <p className="max-w-sm font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Start with a question, an idea, or something you&apos;re working through.
        </p>
      </div>
    );
  }

  return (
    <>
      {messages.map((message) => (
        <MessageRow key={message.id} message={message} userName={userName} />
      ))}
      <div ref={bottomRef} />
    </>
  );
});

interface ConversationMessageListProps {
  userName: string;
  loadingMessagesForId: string | null;
  messagesError: string | null;
  onRetryMessages: () => void;
}

function ConversationMessageListComponent({
  userName,
  loadingMessagesForId,
  messagesError,
  onRetryMessages,
}: ConversationMessageListProps) {
  return (
    <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-6 sm:py-8">
      <div className="max-w-3xl mx-auto min-h-full flex flex-col gap-7">
        <CommittedMessagesFeed
          userName={userName}
          loadingMessagesForId={loadingMessagesForId}
          messagesError={messagesError}
          onRetryMessages={onRetryMessages}
        />
        <StreamingAiMessage />
      </div>
    </div>
  );
}

export const ConversationMessageList = memo(ConversationMessageListComponent);
