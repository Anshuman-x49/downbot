"use client";

import type { InputHTMLAttributes, ReactNode } from "react";
import { FieldBezel } from "./FieldBezel";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  leadingIcon?: ReactNode;
}

export function TextField({
  id,
  label,
  error,
  hint,
  leadingIcon,
  className = "",
  ...inputProps
}: TextFieldProps) {
  return (
    <FieldBezel id={id} label={label} error={error} hint={hint}>
      {(describedBy) => (
        <div className="relative flex items-center">
          {leadingIcon && (
            <span className="absolute left-3.5 text-light-outline dark:text-dark-outline pointer-events-none">
              {leadingIcon}
            </span>
          )}
          <input
            id={id}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={`w-full ${
              leadingIcon ? "pl-10" : "px-gutter-lg"
            } pr-gutter-lg py-gutter-md rounded-[13px] bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline shadow-[inset_0_1px_1px_rgba(255,255,255,0.04)] focus:outline-none ${className}`}
            {...inputProps}
          />
        </div>
      )}
    </FieldBezel>
  );
}
