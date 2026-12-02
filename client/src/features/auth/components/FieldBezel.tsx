import type { ReactNode } from "react";

interface FieldBezelProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  labelRight?: ReactNode;
  children: (describedBy: string | undefined) => ReactNode;
}

/**
 * Shared Double-Bezel field wrapper ensuring uniform spacing, ring focus
 * choreography, helper hints, and accessible inline validation messages.
 */
export function FieldBezel({
  id,
  label,
  error,
  hint,
  labelRight,
  children,
}: FieldBezelProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy =
    [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-gutter-sm w-full">
      <div className="flex items-center justify-between gap-gutter-sm">
        <label
          htmlFor={id}
          className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
        >
          {label}
        </label>
        {labelRight}
      </div>

      <div
        className={`rounded-2xl p-[3px] bg-black/[0.03] dark:bg-white/[0.02] ring-1 transition-[box-shadow,ring-color] duration-[320ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${
          error
            ? "ring-light-error/60 dark:ring-dark-error/60 focus-within:ring-light-error dark:focus-within:ring-dark-error"
            : "ring-black/[0.07] dark:ring-white/[0.08] focus-within:ring-light-primary/70 dark:focus-within:ring-dark-primary/70"
        }`}
      >
        {children(describedBy)}
      </div>

      {hint && !error && (
        <span
          id={hintId}
          className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          {hint}
        </span>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="font-label text-label-sm text-light-error dark:text-dark-error"
        >
          {error}
        </p>
      )}
    </div>
  );
}
