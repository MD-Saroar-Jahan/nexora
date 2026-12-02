"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
  Send,
  KeyRound,
  UserCheck,
  Users,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useCurrency } from "@/context/CurrencyContext";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { RevealSection } from "@/components/ui/RevealSection";
import { cn } from "@/lib/utils";

interface HeroSectionProps {
  onExploreTools: () => void;
  onHowDeliveryWorks: () => void;
}

export function HeroSection({
  onExploreTools,
  onHowDeliveryWorks,
}: HeroSectionProps) {
  const { t } = useLanguage();
  const { formatNumber } = useCurrency();
  const [previewTab, setPreviewTab] = useState<"gemini" | "claude">("gemini");

  return (
    <section className="relative overflow-hidden nexora-hero-canvas pt-5 pb-8 sm:pt-14 sm:pb-20 border-b border-slate-200/80">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-24 bg-gradient-to-t from-[#FCFDFF] to-transparent"
      />

      <div className="relative max-w-7xl mx-auto px-3.5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
          {/* Left Column: Clean Editorial Pitch */}
          <RevealSection direction="left" className="lg:col-span-7 space-y-3.5 sm:space-y-6">
            {/* Headline */}
            <h1 className="text-[24px] sm:text-5xl lg:text-[50px] font-extrabold tracking-tight text-slate-950 leading-[1.26] sm:leading-[1.14]">
              {t(
                "ভেরিফায়েড প্রিমিয়াম AI সাবস্ক্রিপশন — ",
                "Unlock Frontier AI Power with "
              )}
              <span className="claude-gradient-text">Claude</span>{" "}
              {t("ও", "&")}{" "}
              <span className="nexora-gradient-text">Google Gemini 4</span>
            </h1>

            {/* Value Proposition */}
            <p className="text-[13px] sm:text-base lg:text-[17px] text-slate-600 max-w-2xl leading-[1.65] sm:leading-relaxed">
              {t(
                "ডলার কার্ডের ঝামেলা ছাড়াই bKash ও Nagad পেমেন্টে নিন Claude Pro / Max এবং Google Gemini 4 (Carbon, Hydrogen, Neon, Argon) — ১২ মাস Owner Account, ১৮ মাস Shared অথবা ২৪ মাস Readymade প্ল্যান। ২৪ ঘণ্টার মধ্যে WhatsApp-এ ডেলিভারি।",
                "Skip international card hassles. Choose Claude Pro / Max or Google Gemini 4 (Carbon, Hydrogen, Neon, Argon) — 12M Owner, 18M Shared, or 24M Readymade via bKash & Nagad, delivered to your WhatsApp within 24 hours."
              )}
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3.5 pt-0.5 sm:pt-1">
              <button
                type="button"
                onClick={onExploreTools}
                className="group w-full sm:w-auto h-11 sm:h-12 px-5 sm:px-7 rounded-xl sm:rounded-2xl nexora-btn-primary text-[13px] sm:text-base font-bold inline-flex items-center justify-center gap-2"
              >
                <span>{t("প্যাকেজ ও প্রাইস দেখুন", "View Plans & Pricing")}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={onHowDeliveryWorks}
                className="w-full sm:w-auto h-11 sm:h-12 px-5 sm:px-6 rounded-xl sm:rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/95 text-[13px] sm:text-base font-bold text-slate-800 inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>
                  {t("WhatsApp ডেলিভারি প্রসেস", "How Delivery Works")}
                </span>
              </button>
            </div>

            {/* Bottom Metrics Strip */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-xl rounded-2xl bg-white/85 border border-slate-200/80 p-2.5 sm:p-0 sm:bg-transparent sm:border-0 sm:rounded-none sm:border-t sm:border-slate-200/80 sm:pt-3 shadow-sm sm:shadow-none">
              <div className="text-center sm:text-left">
                <div className="text-[13px] sm:text-xl font-extrabold text-slate-900 tabular-nums">
                  Within 24h
                </div>
                <div className="text-[10px] sm:text-xs font-medium text-slate-500 leading-tight mt-0.5">
                  {t("WhatsApp ডেলিভারি", "WhatsApp Delivery")}
                </div>
              </div>
              <div className="border-l border-slate-200/80 pl-2 sm:pl-3 text-center sm:text-left">
                <div className="text-[13px] sm:text-xl font-extrabold text-slate-900 tabular-nums">
                  12–24 Mo
                </div>
                <div className="text-[10px] sm:text-xs font-medium text-slate-500 leading-tight mt-0.5">
                  {t("লং-টার্ম Gemini 4", "Gemini 4 Plans")}
                </div>
              </div>
              <div className="border-l border-slate-200/80 pl-2 sm:pl-3 text-center sm:text-left">
                <div className="text-[13px] sm:text-xl font-extrabold text-emerald-600 tabular-nums">
                  100% Safe
                </div>
                <div className="text-[10px] sm:text-xs font-medium text-slate-500 leading-tight mt-0.5">
                  {t("ফুল মেয়াদ গ্যারান্টি", "Full Warranty")}
                </div>
              </div>
            </div>
          </RevealSection>

          {/* Right Column: Interactive Live Product + WhatsApp Fulfillment Stage */}
          <RevealSection direction="right" delayMs={160} className="lg:col-span-5 relative">
            {/* Floating Top-Right WhatsApp Delivery Notification Pill */}
            <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white border border-emerald-200 shadow-[0_14px_34px_-10px_rgba(16,185,129,0.22)] absolute -top-5 right-2 z-20 animate-gentle-float">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                <Send className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <div className="text-[11px] font-extrabold text-slate-900">
                  {t("WhatsApp-এ অ্যাক্সেস পাঠানো হয়েছে!", "Delivered on WhatsApp!")}
                </div>
                <div className="text-[10px] text-emerald-700 font-semibold">
                  ✓ Verified • Within 24 Hours
                </div>
              </div>
            </div>

            <div className="relative mx-auto max-w-md rounded-2xl sm:rounded-[28px] bg-white border border-slate-200/95 p-3.5 sm:p-6 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.12)]">
              <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full p-[1.5px] bg-gradient-to-tr from-cyan-500 via-blue-600 to-violet-600 shrink-0">
                    <div className="w-full h-full rounded-full overflow-hidden bg-[#050816]">
                      <img
                        src="/nexora-logo.jpg"
                        alt="Nexora AI"
                        className="w-full h-full object-cover scale-[1.05]"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                      Nexora AI Hub
                    </div>
                    <div className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium">
                      Unlock the Power of AI
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Model Switcher Tabs */}
              <div className="mt-3 sm:mt-4 grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setPreviewTab("gemini")}
                  className={cn(
                    "py-1.5 sm:py-2 px-2.5 sm:px-3 rounded-lg text-[11.5px] sm:text-xs font-extrabold transition-all flex items-center justify-center gap-1.5",
                    previewTab === "gemini"
                      ? "bg-white text-blue-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Gemini 4 Models</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab("claude")}
                  className={cn(
                    "py-1.5 sm:py-2 px-2.5 sm:px-3 rounded-lg text-[11.5px] sm:text-xs font-extrabold transition-all flex items-center justify-center gap-1.5",
                    previewTab === "claude"
                      ? "bg-white text-orange-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  <Terminal className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Claude Pro / Max</span>
                </button>
              </div>

              {/* Fixed-Height Overlapping Grid prevents any layout jump when switching tabs */}
              <div className="mt-3 sm:mt-4 grid grid-cols-1">
                {/* Tab 1: Gemini 4 Models */}
                <div
                  aria-hidden={previewTab !== "gemini"}
                  className={cn(
                    "col-start-1 row-start-1 space-y-2 sm:space-y-2.5 transition-opacity duration-200",
                    previewTab === "gemini"
                      ? "opacity-100 pointer-events-auto z-10"
                      : "opacity-0 pointer-events-none z-0"
                  )}
                >
                  <Link
                    href="/products/gemini-ai"
                    tabIndex={previewTab === "gemini" ? 0 : -1}
                    className="rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 bg-blue-50/65 hover:bg-blue-50 border border-blue-200/90 transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                        <UserCheck className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                          {t("১২ মাস — Owner Account", "12 Months — Owner Account")}
                        </div>
                        <div className="text-[10.5px] sm:text-[11px] text-blue-700 font-semibold truncate">
                          {t("নিজের জিমেইল • Carbon, Hydrogen, Neon", "Your Gmail • Carbon, Hydrogen, Neon")}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-extrabold text-xs sm:text-sm text-slate-900 tabular-nums inline-flex items-baseline gap-0.5">
                      <CurrencyIcon size={10.5} className="text-blue-600" />
                      {formatNumber(1890)}
                    </span>
                  </Link>

                  <Link
                    href="/products/gemini-ai"
                    tabIndex={previewTab === "gemini" ? 0 : -1}
                    className="rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/90 transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                          {t("১৮ মাস — Shared Account", "18 Months — Shared Account")}
                        </div>
                        <div className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium truncate">
                          {t("সাশ্রয়ী শেয়ার্ড • Gemini 4 মডেলস", "Budget shared • Gemini 4 models")}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-extrabold text-xs sm:text-sm text-slate-900 tabular-nums inline-flex items-baseline gap-0.5">
                      <CurrencyIcon size={10.5} className="text-indigo-600" />
                      {formatNumber(1390)}
                    </span>
                  </Link>

                  <Link
                    href="/products/gemini-ai"
                    tabIndex={previewTab === "gemini" ? 0 : -1}
                    className="rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 bg-violet-50/60 hover:bg-violet-50 border border-violet-200/90 transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0">
                        <KeyRound className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                          {t("২৪ মাস — Readymade Account", "24 Months — Readymade Account")}
                        </div>
                        <div className="text-[10.5px] sm:text-[11px] text-violet-700 font-semibold truncate">
                          {t("রেডিমেড অ্যাকাউন্ট • ২ বছরের অ্যাক্সেস", "Pre-activated • 2 Years access")}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-extrabold text-xs sm:text-sm text-slate-900 tabular-nums inline-flex items-baseline gap-0.5">
                      <CurrencyIcon size={10.5} className="text-violet-600" />
                      {formatNumber(2590)}
                    </span>
                  </Link>
                </div>

                {/* Tab 2: Claude Pro & Max */}
                <div
                  aria-hidden={previewTab !== "claude"}
                  className={cn(
                    "col-start-1 row-start-1 flex flex-col justify-between gap-2 sm:gap-2.5 transition-opacity duration-200",
                    previewTab === "claude"
                      ? "opacity-100 pointer-events-auto z-10"
                      : "opacity-0 pointer-events-none z-0"
                  )}
                >
                  <Link
                    href="/products/claude-ai"
                    tabIndex={previewTab === "claude" ? 0 : -1}
                    className="flex-1 rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 bg-orange-50/70 hover:bg-orange-50 border border-orange-200/90 transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0">
                        <Terminal className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                          Claude Pro Subscription (1M)
                        </div>
                        <div className="text-[10.5px] sm:text-[11px] text-orange-700 font-semibold truncate">
                          Projects, Artifacts & Claude Code
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-extrabold text-xs sm:text-sm text-slate-900 tabular-nums inline-flex items-baseline gap-0.5">
                      <CurrencyIcon size={10.5} className="text-orange-600" />
                      {formatNumber(550)}
                    </span>
                  </Link>

                  <Link
                    href="/products/claude-ai"
                    tabIndex={previewTab === "claude" ? 0 : -1}
                    className="flex-1 rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 bg-amber-50/60 hover:bg-amber-50 border border-amber-200/90 transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                          Claude Max Subscription (1M)
                        </div>
                        <div className="text-[10.5px] sm:text-[11px] text-amber-800 font-semibold truncate">
                          5× Capacity + $100 API Credits
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-extrabold text-xs sm:text-sm text-slate-900 tabular-nums inline-flex items-baseline gap-0.5">
                      <CurrencyIcon size={10.5} className="text-orange-600" />
                      {formatNumber(2490)}
                    </span>
                  </Link>

                  <Link
                    href="/products/claude-ai"
                    tabIndex={previewTab === "claude" ? 0 : -1}
                    className="rounded-xl sm:rounded-2xl px-3 py-2 sm:px-3.5 sm:py-2.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/90 transition-colors flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold text-slate-700"
                  >
                    <span className="truncate">
                      {t("Claude Pro ও Max বিস্তারিত তুলনা দেখুন", "Compare Claude Pro vs Max Details")}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                  </Link>
                </div>
              </div>

              {/* Mini Fulfillment Flow Bar */}
              <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-slate-100">
                <div className="rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200/80 px-2.5 py-2 sm:p-3 flex flex-wrap items-center justify-center sm:justify-between gap-x-2 gap-y-1 text-[10.5px] sm:text-[11px]">
                  <span className="inline-flex items-center gap-1 font-bold text-slate-700">
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    {t("১. অর্ডার সাবমিট", "1. Submit")}
                  </span>
                  <span className="text-slate-300">→</span>
                  <span className="inline-flex items-center gap-1 font-bold text-slate-700">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    {t("২. ভেরিফাই", "2. Verify")}
                  </span>
                  <span className="text-slate-300">→</span>
                  <span className="inline-flex items-center gap-1 font-extrabold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    {t("৩. ২৪ ঘণ্টার মধ্যে ডেলিভারি", "3. Delivered in 24h")}
                  </span>
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
