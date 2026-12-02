"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../hooks/useAuth";
import { ArrowUpRightIcon, SpinnerIcon } from "./AuthIcons";

export function WorkspaceGate() {
  const router = useRouter();
  const { status, sessionError, refreshSession } = useAuth();
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    if (status === "anonymous") {
      router.replace("/signin");
    } else if (status === "authenticated") {
      router.replace("/conversation");
    }
  }, [status, router]);

  const handleRetrySession = async () => {
    setIsRetrying(true);
    try {
      await refreshSession();
    } finally {
      setIsRetrying(false);
    }
  };

  if (status === "error") {
    return (
      <main className="relative min-h-[100dvh] w-full flex flex-col items-center justify-center px-4 py-8 md:py-24 bg-light-surface dark:bg-dark-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_50%_20%,rgba(217,119,87,0.12),transparent_70%)]"
        />
        <div className="relative z-10 w-full max-w-md rounded-[2rem] p-2 bg-black/[0.04] dark:bg-white/[0.03] ring-1 ring-black/[0.07] dark:ring-white/[0.08] animate-downbot-enter">
          <div className="rounded-[calc(2rem-0.5rem)] bg-light-surface-container-low dark:bg-dark-surface-container-low p-card-pad shadow-[inset_0_1px_1px_rgba(245,244,238,0.12)] flex flex-col items-center gap-gutter-lg text-center">
            <span className="inline-flex items-center rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-medium bg-dark-error-container/40 text-dark-error ring-1 ring-dark-error/40">
              Connection Interrupted
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Unable to verify session
              </p>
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
                className="group inline-flex items-center gap-gutter-sm rounded-full pl-5 pr-2 py-2 bg-gradient-to-r from-light-primary-container to-dark-primary dark:from-dark-primary-container dark:to-dark-primary text-dark-on-primary active:scale-[0.98] disabled:opacity-60 transition-[transform,filter,opacity] duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
              >
                <span className="font-label text-label-sm">
                  {isRetrying ? "Retrying..." : "Retry connection"}
                </span>
                <span className="w-7 h-7 rounded-full bg-black/15 flex items-center justify-center">
                  {isRetrying ? (
                    <SpinnerIcon className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowUpRightIcon className="w-3.5 h-3.5" />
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

  return (
    <main className="relative min-h-[100dvh] w-full flex flex-col items-center justify-center px-4 py-8 md:py-24 bg-light-surface dark:bg-dark-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_50%_20%,rgba(217,119,87,0.12),transparent_70%)]"
      />
      <div className="relative z-10 w-full max-w-md rounded-[2rem] p-2 bg-black/[0.04] dark:bg-white/[0.03] ring-1 ring-black/[0.07] dark:ring-white/[0.08] animate-downbot-enter">
        <div className="rounded-[calc(2rem-0.5rem)] bg-light-surface-container-low dark:bg-dark-surface-container-low p-card-pad shadow-[inset_0_1px_1px_rgba(245,244,238,0.12)] flex flex-col items-center gap-gutter-lg text-center">
          <SpinnerIcon className="w-5 h-5 text-light-primary dark:text-dark-primary" />
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {status === "authenticated"
                ? "Opening conversation"
                : status === "anonymous"
                  ? "Redirecting to sign in"
                  : "Restoring workspace"}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {status === "authenticated"
                ? "Taking you to your DownBot conversation space."
                : status === "anonymous"
                  ? "Taking you to the DownBot authentication screen."
                  : "Verifying your session securely."}
            </p>
          </div>
          {status === "authenticated" && (
            <Link
              href="/conversation"
              className="font-label text-label-lg underline decoration-dark-primary underline-offset-4 text-light-on-surface dark:text-dark-on-surface"
            >
              Continue to Conversation
            </Link>
          )}
          {status === "anonymous" && (
            <Link
              href="/signin"
              className="font-label text-label-lg underline decoration-dark-primary underline-offset-4 text-light-on-surface dark:text-dark-on-surface"
            >
              Continue to Sign in
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
