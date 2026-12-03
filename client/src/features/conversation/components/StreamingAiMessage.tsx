"use client";

import { memo, useEffect, useRef } from "react";
import { AlertCircle, Bot, LoaderCircle } from "lucide-react";
import { useAppSelector } from "@/store/hooks";
import { selectCurrentAiMessage } from "../slice/conversationSlice";

/**
 * Dedicated streaming AI response view.
 * Subscribes solely to `selectCurrentAiMessage` so incoming SSE chunks never
 * re-render the sidebar, header, composer, or previously committed messages.
 */
function StreamingAiMessageComponent() {
  const aiMessage = useAppSelector(selectCurrentAiMessage);
  const anchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!aiMessage) return;
    anchorRef.current?.scrollIntoView({ block: "end" });
  }, [aiMessage]);

  if (!aiMessage) {
    return null;
  }

  return (
    <div ref={anchorRef} className="flex flex-col items-start gap-1.5">
      <div className="flex items-center gap-1.5 px-1 text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <Bot strokeWidth={1.25} className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary" />
        <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
          DownBot
        </span>
      </div>

      {aiMessage.status === "pending" && !aiMessage.content && (
        <div className="inline-flex items-center gap-2 rounded-2xl px-4 py-3 bg-light-surface-container-low dark:bg-dark-surface-container-low ring-1 ring-black/6 dark:ring-white/8 text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <LoaderCircle
            strokeWidth={1.25}
            className="w-4 h-4 animate-spin text-light-primary dark:text-dark-primary"
          />
          <span className="font-body text-body-md">Thinking...</span>
        </div>
      )}

      {aiMessage.content.length > 0 && (
        <div className="max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 bg-light-surface-container-low dark:bg-dark-surface-container-low ring-1 ring-black/6 dark:ring-white/8 font-body text-body-md text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap text-pretty">
          {aiMessage.content}
          {aiMessage.status === "streaming" && (
            <span
              aria-hidden="true"
              className="inline-block w-1.5 h-4 ml-1 align-text-bottom rounded-full bg-light-primary dark:bg-dark-primary animate-pulse"
            />
          )}
        </div>
      )}

      {aiMessage.status === "error" && (
        <div
          role="alert"
          className="inline-flex items-start gap-2 max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 bg-light-error-container/70 dark:bg-dark-error-container/35 ring-1 ring-light-error/30 dark:ring-dark-error/40 font-body text-body-md text-light-on-error-container dark:text-dark-on-error-container"
        >
          <AlertCircle strokeWidth={1.25} className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{aiMessage.error ?? "Failed to receive response."}</span>
        </div>
      )}
    </div>
  );
}

export const StreamingAiMessage = memo(StreamingAiMessageComponent);
