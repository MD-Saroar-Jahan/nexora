"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

interface FloatingWhatsAppProps {
  hasMobileBar?: boolean;
}

export function FloatingWhatsApp({ hasMobileBar = true }: FloatingWhatsAppProps) {
  const { t } = useLanguage();
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const whatsappNumber =
    (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "8801700000000").replace(
      /\D/g,
      ""
    );

  const defaultMessage = encodeURIComponent(
    "Hello Nexora AI! I want to know more about Claude / Gemini AI subscriptions."
  );

  return (
    <div
      className={cn(
        "fixed right-4 sm:right-6 z-40 flex items-center gap-2.5",
        hasMobileBar ? "bottom-20 sm:bottom-6" : "bottom-5 sm:bottom-6"
      )}
    >
      {/* Back-to-Top Button beside WhatsApp when scrolled down */}
      <button
        type="button"
        onClick={handleScrollToTop}
        aria-label={t("উপরে যান", "Back to top")}
        title={t("উপরে যান", "Back to top")}
        className={cn(
          "w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white hover:bg-blue-50 text-slate-800 hover:text-blue-700 border border-slate-200/95 shadow-[0_10px_25px_-6px_rgba(15,23,42,0.18)] ring-2 ring-white/80 flex items-center justify-center transition-all duration-200 active:scale-95",
          showScrollTop
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-3 pointer-events-none"
        )}
      >
        <ArrowUp className="w-5 h-5" />
      </button>

      {/* Stable Emerald WhatsApp Support Button */}
      <a
        href={`https://wa.me/${whatsappNumber}?text=${defaultMessage}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Nexora AI on WhatsApp"
        className="group relative inline-flex items-center transition-transform duration-200 hover:-translate-y-0.5 active:scale-95"
      >
        <span className="hidden md:inline-flex items-center px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-md text-xs font-bold text-slate-800 whitespace-nowrap absolute right-full mr-2.5 opacity-0 translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200">
          {t("WhatsApp সাপোর্ট", "WhatsApp Support")}
        </span>

        <span className="w-[50px] h-[50px] sm:w-[52px] sm:h-[52px] rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-[0_10px_28px_-6px_rgba(37,211,102,0.55)] ring-4 ring-white flex items-center justify-center transition-colors">
          <svg
            width="25"
            height="25"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.31 20.62C8.76 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM17.78 16.05C17.54 16.73 16.37 17.35 15.81 17.43C15.3 17.51 14.66 17.54 13.95 17.31C13.52 17.17 12.97 16.99 12.27 16.69C9.32 15.42 7.39 12.45 7.24 12.25C7.09 12.06 6.04 10.66 6.04 9.21C6.04 7.77 6.8 7.06 7.07 6.77C7.34 6.47 7.66 6.4 7.86 6.4C8.05 6.4 8.25 6.4 8.42 6.41C8.6 6.42 8.84 6.34 9.08 6.91C9.32 7.49 9.91 8.93 9.98 9.08C10.06 9.23 10.1 9.4 10 9.6C9.91 9.79 9.86 9.91 9.71 10.08C9.56 10.26 9.4 10.47 9.27 10.61C9.12 10.75 8.96 10.91 9.14 11.21C9.31 11.51 9.92 12.5 10.82 13.3C11.98 14.33 12.95 14.65 13.25 14.8C13.55 14.95 13.72 14.93 13.9 14.73C14.07 14.53 14.65 13.86 14.85 13.56C15.05 13.26 15.24 13.31 15.51 13.41C15.79 13.51 17.25 14.23 17.55 14.38C17.85 14.53 18.04 14.6 18.12 14.73C18.19 14.85 18.19 15.46 17.78 16.05Z" />
          </svg>
        </span>
      </a>
    </div>
  );
}
