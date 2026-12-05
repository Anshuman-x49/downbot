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
    <div className="shrink-0 px-3 sm:px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 bg-light-surface dark:bg-dark-surface">
      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
        <div className="flex items-center gap-2 rounded-2xl p-2 pl-4 bg-light-surface-container-lowest dark:bg-dark-surface-container-low ring-1 ring-black/10 dark:ring-white/10 focus-within:ring-2 focus-within:ring-light-primary/55 dark:focus-within:ring-dark-primary/55 transition-[box-shadow,border-color]">
          <textarea
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message DownBot..."
            aria-label="Message DownBot"
            className="min-h-11 max-h-32 flex-1 resize-none bg-transparent py-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim() || !canSend}
            aria-label="Send message"
            className="inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:brightness-105 active:scale-[0.96] disabled:opacity-40 disabled:cursor-not-allowed transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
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
