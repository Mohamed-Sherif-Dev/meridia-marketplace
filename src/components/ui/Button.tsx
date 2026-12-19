import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "gold"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-navy text-brand-white hover:bg-brand-navy/90 border border-brand-navy shadow-card",
  secondary:
    "bg-brand-white text-brand-navy border border-border-strong hover:border-brand-navy hover:bg-surface-canvas/60",
  gold: "bg-brand-gold text-brand-navy font-semibold hover:bg-brand-gold/90 border border-brand-gold shadow-card",
  ghost:
    "bg-transparent text-brand-navy hover:bg-surface-subtle border border-transparent",
  danger:
    "bg-status-danger text-brand-white hover:bg-status-danger/90 border border-status-danger",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs gap-1.5 rounded-sm",
  md: "h-11 px-5 text-sm gap-2 rounded-md",
  lg: "h-12 px-7 text-base gap-2.5 rounded-md",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      fullWidth = false,
      disabled,
      type = "button",
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = Boolean(disabled || isLoading);

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-colors duration-150",
          "disabled:pointer-events-none disabled:opacity-50",
          "cursor-pointer select-none whitespace-nowrap",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";