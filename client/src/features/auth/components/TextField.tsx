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
            className={`w-full min-h-12 ${
              leadingIcon ? "pl-10" : "px-3.5"
            } pr-3.5 rounded-xl bg-transparent font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none ${className}`}
            {...inputProps}
          />
        </div>
      )}
    </FieldBezel>
  );
}
