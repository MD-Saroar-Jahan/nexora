"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  ShoppingCart,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Terminal,
  UserCheck,
  Users,
  KeyRound,
  ArrowUpRight,
} from "lucide-react";
import {
  FLAGSHIP_PRODUCTS,
  type AccountMode,
  type FlagshipProduct,
} from "@/data/catalog";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { RevealSection } from "@/components/ui/RevealSection";
import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

interface ToolsCatalogSectionProps {
  onAddItem: (productId: string, durationId: string, scrollToOrder: boolean) => void;
}

function ProductEmblem({ themeKey }: { themeKey: FlagshipProduct["themeKey"] }) {
  if (themeKey === "claude") {
    return (
      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
        <Terminal className="w-5 h-5 sm:w-6 sm:h-6" />
      </div>
    );
  }
  return (
    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20 shrink-0">
      <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
    </div>
  );
}

function AccountModeBadge({ mode, label }: { mode: AccountMode; label: string }) {
  switch (mode) {
    case "owner":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10.5px] font-bold text-emerald-700">
          <UserCheck className="w-3 h-3" /> {label}
        </span>
      );
    case "shared":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-[10.5px] font-bold text-sky-700">
          <Users className="w-3 h-3" /> {label}
        </span>
      );
    case "readymade":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-50 border border-violet-200 text-[10.5px] font-bold text-violet-700">
          <KeyRound className="w-3 h-3" /> {label}
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-50 border border-orange-200 text-[10.5px] font-bold text-orange-700">
          {label}
        </span>
      );
  }
}

export function ToolsCatalogSection({ onAddItem }: ToolsCatalogSectionProps) {
  const { formatNumber } = useCurrency();
  const { lang, t } = useLanguage();

  const [selectedPlanMap, setSelectedPlanMap] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const prod of FLAGSHIP_PRODUCTS) {
      const pop = prod.plans.find((p) => p.popular) ?? prod.plans[0];
      initial[prod.id] = pop.id;
    }
    return initial;
  });

  return (
    <section id="tools" className="py-8 sm:py-16 lg:py-20 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6">
        <RevealSection direction="up" className="text-center max-w-2xl mx-auto mb-6 sm:mb-12">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-blue-700">
            <Sparkles className="w-3.5 h-3.5" />
            {t("অফিসিয়াল প্রোডাক্ট ও প্ল্যান", "Official Subscriptions")}
          </span>
          <h2 className="mt-2.5 text-[22px] sm:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-snug">
            {t("আপনার পছন্দের ", "Choose Your ")}{" "}
            <span className="nexora-gradient-text">
              {t("সাবস্ক্রিপশন প্ল্যান বেছে নিন", "Claude or Gemini Plan")}
            </span>
          </h2>
          <p className="mt-1.5 sm:mt-2 text-[13px] sm:text-base text-slate-600">
            {t(
              "Claude (Pro ও Max) এবং Google Gemini 4 (১২ মাস Owner, ১৮ মাস Shared, ২৪ মাস Readymade) — যেকোনো প্রোডাক্টের বিস্তারিত দেখুন অথবা সরাসরি অর্ডার করুন।",
              "Select between Claude (Pro & Max) and Google Gemini 4 (12M Owner, 18M Shared, 24M Readymade) — view full product details or order directly."
            )}
          </p>
        </RevealSection>

        {/* 2-Product Flagship Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-7 items-stretch">
          {FLAGSHIP_PRODUCTS.map((product, index) => {
            const isClaude = product.themeKey === "claude";
            const activePlanId = selectedPlanMap[product.id] ?? product.plans[0].id;
            const activePlan =
              product.plans.find((p) => p.id === activePlanId) ?? product.plans[0];
            const savingsPct = Math.round(
              ((activePlan.regularPrice - activePlan.price) / activePlan.regularPrice) * 100
            );
            const highlights =
              lang === "bn" ? activePlan.highlightsBn : activePlan.highlightsEn;

            return (
              <RevealSection
                key={product.id}
                direction="up"
                delayMs={index * 160}
                className="flex"
              >
              <article
                className="w-full slick-card relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 overflow-hidden flex flex-col justify-between shadow-[0_14px_38px_-16px_rgba(15,23,42,0.07)]"
              >
                <div
                  className={cn(
                    "h-1.5 w-full",
                    isClaude
                      ? "bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500"
                      : "bg-gradient-to-r from-sky-500 via-blue-600 to-violet-600"
                  )}
                />

                <div className="p-3.5 sm:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Mobile-Friendly Card Header */}
                    <div className="flex items-start gap-3">
                      <ProductEmblem themeKey={product.themeKey} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              "text-[11px] font-bold uppercase tracking-wider",
                              isClaude ? "text-orange-700" : "text-blue-700"
                            )}
                          >
                            {product.brand}
                          </span>

                          <span className="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
                            Save {savingsPct}%
                          </span>
                        </div>

                        <h3 className="text-lg sm:text-2xl font-extrabold text-slate-900 mt-0.5 leading-snug">
                          {lang === "bn" ? product.nameBn : product.nameEn}
                        </h3>

                        <div className="mt-1 inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-slate-500">
                          <MessageCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 shrink-0" />
                          <span>
                            {lang === "bn" ? product.deliveryBn : product.deliveryEn}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {lang === "bn" ? product.subtitleBn : product.subtitleEn}
                    </p>

                    <div className="mt-4 sm:mt-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11.5px] sm:text-xs font-bold text-slate-700">
                          {t(
                            "প্যাকেজ ভ্যারিয়েন্ট সিলেক্ট করুন:",
                            "Select Subscription Package:"
                          )}
                        </span>
                        <Link
                          href={`/products/${product.id}`}
                          className={cn(
                            "inline-flex items-center gap-1 text-[11.5px] sm:text-xs font-extrabold hover:underline shrink-0",
                            isClaude ? "text-orange-700" : "text-blue-700"
                          )}
                        >
                          <span>{t("বিস্তারিত পেজ", "Full Details")}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>

                      <div className="space-y-2 sm:space-y-2.5">
                        {product.plans.map((plan) => {
                          const isSelected = plan.id === activePlan.id;
                          return (
                            <button
                              key={plan.id}
                              type="button"
                              onClick={() =>
                                setSelectedPlanMap((prev) => ({
                                  ...prev,
                                  [product.id]: plan.id,
                                }))
                              }
                              className={cn(
                                "w-full text-left rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 border transition-all flex items-center justify-between gap-2 sm:gap-3",
                                isSelected
                                  ? isClaude
                                    ? "bg-orange-50/75 border-orange-500 ring-1 ring-orange-500/25"
                                    : "bg-blue-50/75 border-blue-600 ring-1 ring-blue-600/25"
                                  : "bg-slate-50/70 hover:bg-slate-100/80 border-slate-200/90"
                              )}
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                  <span className="text-[13px] sm:text-sm font-extrabold text-slate-900">
                                    {lang === "bn" ? plan.tierBadgeBn : plan.tierBadgeEn}
                                  </span>
                                  <AccountModeBadge
                                    mode={plan.accountMode}
                                    label={lang === "bn" ? plan.modeTagBn : plan.modeTagEn}
                                  />
                                  {plan.popular && (
                                    <span
                                      className={cn(
                                        "px-1.5 sm:px-2 py-0.5 rounded text-[9.5px] sm:text-[10px] font-bold text-white",
                                        isClaude ? "bg-orange-600" : "bg-blue-600"
                                      )}
                                    >
                                      {t("জনপ্রিয়", "Best Seller")}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] sm:text-xs text-slate-600">
                                  {lang === "bn" ? plan.durationBn : plan.durationEn}
                                </div>
                              </div>

                              <div className="shrink-0 text-right">
                                <div className="text-sm sm:text-lg font-extrabold text-slate-900 tabular-nums inline-flex items-baseline gap-0.5">
                                  <CurrencyIcon
                                    size={11.5}
                                    className={isClaude ? "text-orange-600" : "text-blue-600"}
                                  />
                                  <span>{formatNumber(plan.price)}</span>
                                </div>
                                <div className="text-[10.5px] sm:text-[11px] text-slate-400 line-through tabular-nums">
                                  <CurrencyIcon size={9} />
                                  {formatNumber(plan.regularPrice)}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Dynamic Plan Highlights + WhatsApp Delivery Note */}
                    <div className="mt-4 sm:mt-5 rounded-xl sm:rounded-2xl bg-slate-50/90 border border-slate-200/80 p-3 sm:p-4 space-y-2.5 sm:space-y-3">
                      <div>
                        <div className="text-xs font-bold text-slate-800 mb-1.5 sm:mb-2">
                          {lang === "bn"
                            ? `${activePlan.tierBadgeBn}-এ যা যা পাচ্ছেন:`
                            : `What You Get with ${activePlan.tierBadgeEn}:`}
                        </div>
                        <ul className="space-y-1 sm:space-y-1.5">
                          {highlights.map((feat) => (
                            <li
                              key={feat}
                              className="flex items-start gap-2 text-[11.5px] sm:text-sm text-slate-700"
                            >
                              <Check
                                className={cn(
                                  "w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 mt-0.5",
                                  isClaude ? "text-orange-600" : "text-blue-600"
                                )}
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-2 border-t border-slate-200/80 flex items-start gap-2 text-[11.5px] sm:text-xs font-medium text-emerald-800">
                        <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          {lang === "bn"
                            ? activePlan.deliveryNoteBn
                            : activePlan.deliveryNoteEn}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Price & CTA Footer */}
                  <div className="mt-4 sm:mt-6 pt-3.5 sm:pt-5 border-t border-slate-200/80">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
                      <div>
                        <div className="text-[11px] font-semibold text-slate-500">
                          {t("নির্বাচিত প্যাকেজ মূল্য", "Selected Package Price")}
                        </div>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="text-xl sm:text-3xl font-extrabold text-slate-900 tabular-nums inline-flex items-baseline gap-0.5">
                            <CurrencyIcon
                              size={16}
                              className={isClaude ? "text-orange-600" : "text-blue-600"}
                            />
                            <span>{formatNumber(activePlan.price)}</span>
                          </span>
                          <span className="text-xs sm:text-sm text-slate-400 line-through tabular-nums inline-flex items-baseline gap-0.5">
                            <CurrencyIcon size={10.5} />
                            <span>{formatNumber(activePlan.regularPrice)}</span>
                          </span>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 sm:px-2.5 py-1 rounded-lg">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>{lang === "bn" ? product.warrantyBn : product.warrantyEn}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-2.5">
                      <Link
                        href={`/products/${product.id}`}
                        className="h-10 sm:h-11 px-3 sm:px-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 inline-flex items-center justify-center gap-1 transition-colors shrink-0"
                      >
                        <span>{t("বিস্তারিত দেখুন", "View Details")}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => onAddItem(product.id, activePlan.id, true)}
                        className={cn(
                          "flex-1 h-10 sm:h-11 px-3.5 sm:px-5 rounded-xl text-xs sm:text-sm font-bold text-white inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-all shadow-sm",
                          isClaude
                            ? "bg-gradient-to-r from-orange-600 to-amber-600 hover:brightness-105 shadow-orange-500/20"
                            : "nexora-btn-primary"
                        )}
                      >
                        <ShoppingCart className="w-4 h-4 shrink-0" />
                        <span>{t("অর্ডার করুন", "Order Now")}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
              </RevealSection>
            );
          })}
        </div>
      </div>
    </section>
  );
}
