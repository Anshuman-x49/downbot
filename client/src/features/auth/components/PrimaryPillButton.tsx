"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowUpRightIcon, SpinnerIcon } from "./AuthIcons";

interface PrimaryPillButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  isLoading?: boolean;
  loadingLabel?: string;
}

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
      className={`w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-light-primary dark:bg-dark-primary px-4 py-3 font-label text-label-sm text-light-on-primary dark:text-dark-on-primary hover:brightness-105 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface transition-[transform,filter,opacity] ${className}`}
      {...props}
    >
      {isLoading && <SpinnerIcon className="w-4 h-4" />}
      <span>{isLoading && loadingLabel ? loadingLabel : children}</span>
      {!isLoading && <ArrowUpRightIcon className="w-4 h-4" />}
    </button>
  );
}
