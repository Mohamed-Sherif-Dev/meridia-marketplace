import React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      hint,
      startIcon,
      endIcon,
      id,
      type = "text",
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    return (
      <div className="w-full space-y-1.5">
        {label ? (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold uppercase tracking-wider text-brand-navy"
          >
            {label}
          </label>
        ) : null}

        <div className="relative flex items-center">
          {startIcon ? (
            <span className="pointer-events-none absolute start-3.5 text-brand-muted">
              {startIcon}
            </span>
          ) : null}

          <input
            ref={ref}
            id={inputId}
            type={type}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? errorId : hint ? hintId : undefined
            }
            className={cn(
              "h-11 w-full rounded-md border bg-brand-white px-3.5 text-sm text-brand-ink",
              "placeholder:text-brand-muted/80 transition-colors duration-150",
              "border-border-subtle hover:border-border-strong focus:border-brand-navy focus:outline-none",
              "disabled:cursor-not-allowed disabled:bg-surface-subtle/60 disabled:opacity-70",
              Boolean(startIcon) && "ps-10",
              Boolean(endIcon) && "pe-10",
              error &&
                "border-status-danger focus:border-status-danger",
              className
            )}
            {...props}
          />

          {endIcon ? (
            <span className="absolute end-3.5 text-brand-muted">
              {endIcon}
            </span>
          ) : null}
        </div>

        {error ? (
          <p id={errorId} className="text-xs font-medium text-status-danger">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-xs text-brand-muted">
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";