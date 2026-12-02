"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type RevealDirection = "up" | "left" | "right" | "none";

interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction?: RevealDirection;
}

export function RevealSection({
  children,
  className,
  delayMs = 0,
  direction = "up",
}: RevealSectionProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      setSettled(true);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    let raf1 = 0;
    let raf2 = 0;
    let triggered = false;

    const revealNow = () => {
      if (triggered) return;
      triggered = true;
      observer.disconnect();
      window.removeEventListener("scroll", onScrollFallback);
      // Double-rAF guarantees initial opacity:0 state paints cleanly before sliding in
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    };

    const onScrollFallback = () => {
      const doc = document.documentElement;
      const atBottom =
        window.scrollY + window.innerHeight >= doc.scrollHeight - 60;
      if (atBottom) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight - 12) {
          revealNow();
        }
      }
    };

    // Require element to travel well past the bottom edge (26% inside viewport)
    // so animations play right in front of the user rather than finishing below view
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealNow();
            break;
          }
        }
      },
      {
        threshold: 0.01,
        rootMargin: "0px 0px -26% 0px",
      }
    );

    observer.observe(el);
    window.addEventListener("scroll", onScrollFallback, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScrollFallback);
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, []);

  const directionClass =
    direction === "left"
      ? "reveal-left"
      : direction === "right"
      ? "reveal-right"
      : direction === "none"
      ? "reveal-none"
      : "reveal-up";

  return (
    <div
      ref={ref}
      onTransitionEnd={(e) => {
        if (
          e.target === ref.current &&
          e.propertyName === "transform" &&
          visible &&
          !settled
        ) {
          setSettled(true);
        }
      }}
      style={
        delayMs > 0
          ? ({ "--reveal-delay": `${delayMs}ms` } as React.CSSProperties)
          : undefined
      }
      className={cn(
        "reveal-base",
        directionClass,
        visible && "reveal-visible",
        settled && "reveal-settled",
        className
      )}
    >
      {children}
    </div>
  );
}
