"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface NexoraBrandProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

export function NexoraBrand({
  size = "md",
  showTagline = true,
  className,
}: NexoraBrandProps) {
  const avatarSizes = {
    sm: "w-9 h-9",
    md: "w-10 h-10 sm:w-11 sm:h-11",
    lg: "w-14 h-14",
  };

  const titleSizes = {
    sm: "text-base sm:text-lg",
    md: "text-lg sm:text-xl",
    lg: "text-2xl sm:text-3xl",
  };

  return (
    <div className={cn("inline-flex items-center gap-2.5 sm:gap-3 select-none", className)}>
      <div
        className={cn(
          "relative rounded-full p-[1.5px] bg-gradient-to-tr from-cyan-500 via-blue-600 to-violet-600 shadow-sm shrink-0",
          avatarSizes[size]
        )}
      >
        <div className="w-full h-full rounded-full overflow-hidden bg-[#050816]">
          <img
            src="/nexora-logo.jpg"
            alt="Nexora AI Logo"
            className="w-full h-full object-cover scale-[1.06]"
          />
        </div>
      </div>
      <div className="flex flex-col leading-none">
        <div className={cn("font-extrabold tracking-tight flex items-center gap-1.5", titleSizes[size])}>
          <span className="text-slate-900">Nexora</span>
          <span className="nexora-gradient-text">AI</span>
        </div>
        {showTagline && (
          <span className="text-[10.5px] sm:text-[11px] font-medium text-slate-500 tracking-wide mt-1">
            Unlock the Power of AI
          </span>
        )}
      </div>
    </div>
  );
}
