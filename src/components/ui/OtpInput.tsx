"use client";

import React, { useRef } from "react";
import { cn } from "@/lib/utils";

interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (nextValue: string) => void;
  disabled?: boolean;
  error?: boolean;
  autoFocus?: boolean;
}

export function OtpInput({
  length = 6,
  value,
  onChange,
  disabled = false,
  error = false,
  autoFocus = false,
}: OtpInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const digits = Array.from({ length }, (_, index) => value[index] ?? "");

  function focusIndex(index: number) {
    const clamped = Math.max(0, Math.min(length - 1, index));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  }

  function updateAt(index: number, nextChar: string) {
    const chars = digits.slice();
    chars[index] = nextChar;
    onChange(chars.join("").slice(0, length));
  }

  function handleChange(
    index: number,
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const raw = event.target.value.replace(/\D/g, "");

    if (!raw) {
      updateAt(index, "");
      return;
    }

    // If user typed or autofilled multiple digits into one box
    if (raw.length > 1) {
      const chars = digits.slice();
      for (let i = 0; i < raw.length && index + i < length; i++) {
        chars[index + i] = raw[i] ?? "";
      }
      onChange(chars.join("").slice(0, length));
      const nextFocus = Math.min(length - 1, index + raw.length);
      focusIndex(nextFocus);
      return;
    }

    updateAt(index, raw);
    if (index < length - 1) {
      focusIndex(index + 1);
    }
  }

  function handleKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Backspace") {
      if (digits[index]) {
        updateAt(index, "");
      } else if (index > 0) {
        updateAt(index - 1, "");
        focusIndex(index - 1);
      }
      event.preventDefault();
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      focusIndex(index - 1);
      event.preventDefault();
      return;
    }

    if (event.key === "ArrowRight" && index < length - 1) {
      focusIndex(index + 1);
      event.preventDefault();
    }
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);

    if (!pasted) return;

    onChange(pasted);
    focusIndex(Math.min(length - 1, pasted.length));
  }

  return (
    <div
      dir="ltr"
      role="group"
      aria-label="Verification code"
      className="flex items-center justify-center gap-2 sm:gap-3"
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={length}
          value={digit}
          disabled={disabled}
          autoFocus={autoFocus && index === 0}
          aria-label={`Digit ${index + 1} of ${length}`}
          onChange={(e) => handleChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.currentTarget.select()}
          className={cn(
            "h-12 w-11 rounded-md border bg-brand-white text-center font-serif text-xl font-semibold tabular-nums text-brand-navy shadow-card transition-all duration-150 sm:h-14 sm:w-12 sm:text-2xl",
            "focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/30 focus:outline-none",
            "disabled:cursor-not-allowed disabled:bg-surface-subtle/60 disabled:opacity-60",
            error
              ? "border-status-danger focus:border-status-danger focus:ring-status-danger/20"
              : digit
              ? "border-brand-navy"
              : "border-border-subtle hover:border-border-strong"
          )}
        />
      ))}
    </div>
  );
}