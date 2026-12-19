import React from "react";
import { cn } from "@/lib/utils";

export type LogoVariant = "full" | "horizontal" | "mark";
export type LogoTheme = "light" | "dark";
export type LogoSize = "sm" | "md" | "lg";

interface MeridiaLogoProps {
  variant?: LogoVariant;
  theme?: LogoTheme;
  size?: LogoSize;
  showTagline?: boolean;
  className?: string;
}

const SIZE_MAP: Record<
  LogoSize,
  { icon: number; wordmark: string; tagline: string; gap: string }
> = {
  sm: {
    icon: 28,
    wordmark: "text-base tracking-[0.22em]",
    tagline: "text-[8px] tracking-[0.24em]",
    gap: "gap-2.5",
  },
  md: {
    icon: 36,
    wordmark: "text-xl tracking-[0.24em]",
    tagline: "text-[9px] tracking-[0.26em]",
    gap: "gap-3",
  },
  lg: {
    icon: 52,
    wordmark: "text-3xl tracking-[0.26em]",
    tagline: "text-[11px] tracking-[0.28em]",
    gap: "gap-3.5",
  },
};

export function MeridiaSymbol({
  size = 36,
  theme = "light",
  className,
}: {
  size?: number;
  theme?: LogoTheme;
  className?: string;
}) {
  const ringStroke = theme === "dark" ? "#C6A978" : "#101B2D";
  const starFill = theme === "dark" ? "#C6A978" : "#101B2D";
  const accentFill = theme === "dark" ? "#FFFFFF" : "#C6A978";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      {/* Outer Meridian Ring */}
      <circle
        cx="32"
        cy="32"
        r="24"
        stroke={ringStroke}
        strokeWidth="2.2"
      />

      {/* Western Meridian Longitude Arcs */}
      <path
        d="M32 8C22 14 17 22.5 17 32C17 41.5 22 50 32 56"
        stroke={ringStroke}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M11 22.5C17 25 24 26 32 26"
        stroke={ringStroke}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M11 41.5C17 39 24 38 32 38"
        stroke={ringStroke}
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Four-Point Compass Star */}
      <path
        d="M32 4L35.6 28.4L60 32L35.6 35.6L32 60L28.4 35.6L4 32L28.4 28.4L32 4Z"
        fill={starFill}
      />

      {/* Diagonal Champagne Accent Facets */}
      <path
        d="M32 32L41 23L35.6 28.4L32 32Z"
        fill={accentFill}
      />
      <path
        d="M32 32L23 41L28.4 35.6L32 32Z"
        fill={accentFill}
      />

      {/* Center Negative-Space Core */}
      <circle
        cx="32"
        cy="32"
        r="2.4"
        fill={theme === "dark" ? "#101B2D" : "#FFFFFF"}
      />
    </svg>
  );
}

export function MeridiaLogo({
  variant = "horizontal",
  theme = "light",
  size = "md",
  showTagline = false,
  className,
}: MeridiaLogoProps) {
  const scale = SIZE_MAP[size];
  const textColor = theme === "dark" ? "text-brand-white" : "text-brand-navy";
  const taglineColor =
    theme === "dark" ? "text-brand-gold" : "text-brand-muted";

  if (variant === "mark") {
    return (
      <span
        className={cn("inline-flex items-center justify-center", className)}
        aria-label="MERIDIA"
      >
        <MeridiaSymbol size={scale.icon} theme={theme} />
      </span>
    );
  }

  return (
    <span
      dir="ltr"
      aria-label="MERIDIA Global Travel Marketplace"
      className={cn(
        "inline-flex items-center select-none",
        variant === "full" ? "flex-col text-center" : "flex-row",
        scale.gap,
        className
      )}
    >
      <MeridiaSymbol size={scale.icon} theme={theme} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-serif font-medium uppercase",
            scale.wordmark,
            textColor
          )}
        >
          MERIDIA
        </span>
        {showTagline ? (
          <span
            className={cn(
              "mt-1.5 font-sans font-medium uppercase",
              scale.tagline,
              taglineColor
            )}
          >
            GLOBAL TRAVEL MARKETPLACE
          </span>
        ) : null}
      </span>
    </span>
  );
}