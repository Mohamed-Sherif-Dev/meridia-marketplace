import React from "react";
import { AlertTriangle, Compass, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-md bg-surface-subtle/90",
        className
      )}
      {...props}
    />
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border-strong bg-brand-white/70 px-6 py-14 text-center",
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-ivory text-brand-navy">
        {icon ?? <Compass className="h-6 w-6 text-brand-gold" />}
      </div>
      <h3 className="font-serif text-xl font-semibold text-brand-navy">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
        {description}
      </p>
      {actionLabel && onAction ? (
        <Button
          variant="secondary"
          size="sm"
          onClick={onAction}
          className="mt-6"
        >
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

interface ErrorStateProps {
  title: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title,
  description,
  retryLabel,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-status-danger/25 bg-brand-white px-6 py-12 text-center shadow-card",
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-status-danger/10 text-status-danger">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="font-serif text-xl font-semibold text-brand-navy">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
        {description}
      </p>
      {retryLabel && onRetry ? (
        <Button
          variant="primary"
          size="sm"
          onClick={onRetry}
          className="mt-6"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}