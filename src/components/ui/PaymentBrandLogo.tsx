"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface PaymentBrandLogoProps {
  method: "bkash" | "nagad";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function PaymentBrandLogo({
  method,
  size = "md",
  className,
}: PaymentBrandLogoProps) {
  const heightClass =
    size === "sm"
      ? "h-5"
      : size === "lg"
      ? "h-8 sm:h-9"
      : "h-7";

  if (method === "bkash") {
    return (
      <span className={cn("inline-flex items-center gap-1.5 select-none", className)}>
        <img
          src="/logos/bkash.svg"
          alt="bKash"
          className={cn("w-auto object-contain shrink-0", heightClass)}
        />
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-1.5 select-none", className)}>
      <img
        src="/logos/nagad.svg"
        alt="Nagad"
        className={cn("w-auto object-contain shrink-0", heightClass)}
      />
    </span>
  );
}
