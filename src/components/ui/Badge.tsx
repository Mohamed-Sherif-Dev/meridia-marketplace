import React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "navy"
  | "gold"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "demo";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default: "bg-surface-subtle text-brand-ink border-border-subtle",
  navy: "bg-brand-navy text-brand-white border-brand-navy",
  gold: "bg-brand-gold/15 text-brand-navy border-brand-gold/50",
  success: "bg-status-success/10 text-status-success border-status-success/25",
  warning: "bg-status-warning/10 text-status-warning border-status-warning/25",
  danger: "bg-status-danger/10 text-status-danger border-status-danger/25",
  info: "bg-status-info/10 text-status-info border-status-info/25",
  demo: "bg-brand-ivory text-brand-muted border-dashed border-border-strong",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide",
        BADGE_VARIANTS[variant],
        className
      )}
      {...props}
    />
  );
}