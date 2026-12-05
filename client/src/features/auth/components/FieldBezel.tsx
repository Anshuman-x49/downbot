import type { ReactNode } from "react";

interface FieldBezelProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  labelRight?: ReactNode;
  children: (describedBy: string | undefined) => ReactNode;
}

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
    <div className="flex w-full flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
        >
          {label}
        </label>
        {labelRight}
      </div>

      <div
        className={`rounded-xl border transition-colors focus-within:ring-2 focus-within:ring-light-primary/20 dark:focus-within:ring-dark-primary/25 ${
          error
            ? "border-light-error dark:border-dark-error"
            : "border-black/10 dark:border-white/10 focus-within:border-light-primary dark:focus-within:border-dark-primary"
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
