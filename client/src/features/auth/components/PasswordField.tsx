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
            className={`w-full min-h-12 pl-10 pr-12 rounded-xl bg-transparent font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none ${className}`}
            {...inputProps}
          />
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            onClick={() => setVisible((prev) => !prev)}
            className="absolute right-1 inline-flex items-center justify-center w-10 h-10 rounded-xl text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors"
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
