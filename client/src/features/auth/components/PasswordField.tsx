"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { EyeIcon, EyeOffIcon, LockIcon } from "./AuthIcons";
import { FieldBezel } from "./FieldBezel";

interface PasswordFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  labelRight?: ReactNode;
}

/**
 * Double-Bezel password input with ultra-light lock icon, accessible show/hide
 * visibility toggle, optional header slot, and inline validation feedback.
 */
export function PasswordField({
  id,
  label,
  error,
  hint,
  labelRight,
  className = "",
  ...inputProps
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <FieldBezel
      id={id}
      label={label}
      error={error}
      hint={hint}
      labelRight={labelRight}
    >
      {(describedBy) => (
        <div className="relative flex items-center">
          <LockIcon className="w-4 h-4 absolute left-3.5 text-light-outline dark:text-dark-outline pointer-events-none" />
          <input
            id={id}
            type={visible ? "text" : "password"}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={`w-full pl-10 pr-11 py-gutter-md rounded-[13px] bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline shadow-[inset_0_1px_1px_rgba(255,255,255,0.04)] focus:outline-none ${className}`}
            {...inputProps}
          />
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            onClick={() => setVisible((prev) => !prev)}
            className="absolute right-1.5 inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-[color,background-color,transform] duration-[280ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
          >
            {visible ? (
              <EyeOffIcon className="w-4 h-4" />
            ) : (
              <EyeIcon className="w-4 h-4" />
            )}
          </button>
        </div>
      )}
    </FieldBezel>
  );
}
