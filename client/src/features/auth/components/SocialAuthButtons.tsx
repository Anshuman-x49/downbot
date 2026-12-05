"use client";

import { useState } from "react";
import { GoogleIcon, SpinnerIcon } from "./AuthIcons";

export function SocialAuthButtons() {
  const [isRedirecting, setIsRedirecting] = useState(false);

  return (
    <a
      href="/api/auth/google"
      aria-disabled={isRedirecting}
      onClick={() => setIsRedirecting(true)}
      className={`w-full min-h-12 inline-flex items-center justify-center gap-3 rounded-xl border border-black/10 dark:border-white/10 bg-transparent px-4 py-2 text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors ${
        isRedirecting ? "pointer-events-none opacity-65" : ""
      }`}
    >
      <span className="inline-flex items-center justify-center shrink-0">
        {isRedirecting ? (
          <SpinnerIcon className="w-4 h-4" />
        ) : (
          <GoogleIcon className="w-4 h-4" />
        )}
      </span>
      <span className="font-label text-label-sm">
        {isRedirecting ? "Connecting to Google..." : "Continue with Google"}
      </span>
    </a>
  );
}
