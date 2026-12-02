"use client";

import React from "react";
import { useCurrency } from "@/context/CurrencyContext";
import { cn } from "@/lib/utils";

interface CurrencyIconProps {
  size?: number;
  className?: string;
}

export function CurrencyIcon({ size = 13, className }: CurrencyIconProps) {
  const { currencyKey } = useCurrency();

  if (currencyKey === "usd") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className={cn("inline-block shrink-0 align-baseline", className)}
      >
        <path
          d="M8 1.5V14.5M11.2 4.5C11.2 3.28 9.77 2.4 8 2.4C6.23 2.4 4.8 3.28 4.8 4.5C4.8 5.72 6.2 6.25 8 6.75C9.8 7.25 11.4 7.82 11.4 9.25C11.4 10.62 9.88 11.6 8 11.6C6.12 11.6 4.6 10.62 4.6 9.25"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // Crisp vector glyph for local Taka currency without hardcoded symbol text
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn("inline-block shrink-0 align-baseline", className)}
    >
      <path
        d="M4.2 2.4C5.4 2.4 6.1 3.15 6.1 4.4V11.3C6.1 12.65 7.05 13.6 8.5 13.6C10.35 13.6 11.8 12.1 11.8 10.15C11.8 8.55 10.8 7.45 9.45 7.45C8.35 7.45 7.65 8.15 7.65 9.05C7.65 9.75 8.15 10.25 8.85 10.25M3.1 5.65H9.6"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
