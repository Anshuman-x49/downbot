"use client";

import { memo, useState, type FormEvent, type KeyboardEvent } from "react";
import { LoaderCircle, SendHorizontal } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { sendConversationMessageThunk } from "../actions/conversation.actions";
import { selectCanSend, selectIsStreaming } from "../slice/conversationSlice";

function ConversationComposerComponent() {
  const dispatch = useAppDispatch();
  const canSend = useAppSelector(selectCanSend);
  const isStreaming = useAppSelector(selectIsStreaming);
  const [draft, setDraft] = useState("");

  const submitMessage = () => {
    const trimmed = draft.trim();
    if (!trimmed || !canSend) return;
    setDraft("");
    void dispatch(sendConversationMessageThunk({ content: trimmed }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitMessage();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitMessage();
    }
  };

  return (
    <div className="shrink-0 px-4 sm:px-6 pb-5 pt-2 bg-light-surface dark:bg-dark-surface">
      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
        <div className="flex items-end gap-2 rounded-2xl p-2 pl-4 bg-light-surface-container-low dark:bg-dark-surface-container-low ring-1 ring-black/10 dark:ring-white/10 focus-within:ring-light-primary/70 dark:focus-within:ring-dark-primary/70 transition-[box-shadow,border-color]">
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message DownBot..."
            aria-label="Message DownBot"
            className="flex-1 resize-none bg-transparent py-1.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim() || !canSend}
            aria-label="Send message"
            className="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-xl bg-linear-to-r from-light-primary-container to-dark-primary dark:from-dark-primary-container dark:to-dark-primary text-dark-on-primary hover:brightness-105 active:scale-[0.96] disabled:opacity-40 disabled:cursor-not-allowed transition-transform"
          >
            {isStreaming ? (
              <LoaderCircle strokeWidth={1.25} className="w-4 h-4 animate-spin" />
            ) : (
              <SendHorizontal strokeWidth={1.25} className="w-4 h-4" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export const ConversationComposer = memo(ConversationComposerComponent);
