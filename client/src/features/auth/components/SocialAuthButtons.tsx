"use client";

import { useState } from "react";
import { ArrowUpRightIcon, GoogleIcon, SpinnerIcon } from "./AuthIcons";

export function SocialAuthButtons() {
  const [isRedirecting, setIsRedirecting] = useState(false);

  return (
    <a
      href="/api/auth/google"
      aria-disabled={isRedirecting}
      onClick={() => setIsRedirecting(true)}
      className={`group relative w-full min-h-[48px] inline-flex items-center justify-between gap-gutter-md rounded-full pl-5 pr-2 py-2 bg-light-surface-container dark:bg-dark-surface-container ring-1 ring-black/[0.08] dark:ring-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-[background-color,transform,opacity] duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${
        isRedirecting ? "pointer-events-none opacity-65" : ""
      }`}
    >
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-black/[0.04] dark:bg-white/[0.06] shrink-0">
        <GoogleIcon className="w-4 h-4" />
      </span>
      <span className="font-label text-label-lg">
        {isRedirecting ? "Connecting to Google..." : "Continue with Google"}
      </span>
      <span
        aria-hidden="true"
        className="w-8 h-8 shrink-0 rounded-full bg-black/[0.05] dark:bg-white/[0.07] flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant transition-transform duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-[1px] group-hover:text-light-on-surface dark:group-hover:text-dark-on-surface"
      >
        {isRedirecting ? (
          <SpinnerIcon className="w-4 h-4" />
        ) : (
          <ArrowUpRightIcon className="w-4 h-4" />
        )}
      </span>
    </a>
  );
}
