"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowUpRightIcon, SpinnerIcon } from "./AuthIcons";

interface PrimaryPillButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  isLoading?: boolean;
  loadingLabel?: string;
}

/**
 * Button-in-Button primary CTA: full pill surface with nested trailing
 * circular badge and spring cubic-bezier hover physics.
 */
export function PrimaryPillButton({
  children,
  isLoading = false,
  loadingLabel,
  className = "",
  disabled,
  type = "submit",
  ...props
}: PrimaryPillButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`group relative w-full min-h-[52px] inline-flex items-center justify-between gap-gutter-md rounded-full pl-6 pr-2 py-2 bg-gradient-to-r from-light-primary-container to-dark-primary dark:from-dark-primary-container dark:to-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)] hover:brightness-105 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-dark-surface-container-low transition-[transform,filter,opacity] duration-[650ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${className}`}
      {...props}
    >
      <span className="w-9 shrink-0" aria-hidden="true" />
      <span className="font-label text-label-lg tracking-[0.02em]">
        {isLoading && loadingLabel ? loadingLabel : children}
      </span>
      <span
        aria-hidden="true"
        className="w-9 h-9 shrink-0 rounded-full bg-black/10 dark:bg-black/15 flex items-center justify-center transition-transform duration-[650ms] ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-[1px] group-hover:scale-105 group-disabled:translate-x-0 group-disabled:translate-y-0 group-disabled:scale-100"
      >
        {isLoading ? (
          <SpinnerIcon className="w-4 h-4" />
        ) : (
          <ArrowUpRightIcon className="w-4 h-4" />
        )}
      </span>
    </button>
  );
}
