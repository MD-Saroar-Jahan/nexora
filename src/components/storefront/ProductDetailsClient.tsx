"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Cpu,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Terminal,
  UserCheck,
  Users,
  KeyRound,
  ShoppingCart,
} from "lucide-react";
import type { AccountMode, FlagshipProduct } from "@/data/catalog";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { RevealSection } from "@/components/ui/RevealSection";
import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

interface ProductDetailsClientProps {
  product: FlagshipProduct;
  otherProduct: FlagshipProduct;
}

function ModePill({ mode, label }: { mode: AccountMode; label: string }) {
  switch (mode) {
    case "owner":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
          <UserCheck className="w-3 h-3" /> {label}
        </span>
      );
    case "shared":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[11px] font-bold text-sky-700">
          <Users className="w-3 h-3" /> {label}
        </span>
      );
    case "readymade":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-violet-50 border border-violet-200 text-[11px] font-bold text-violet-700">
          <KeyRound className="w-3 h-3" /> {label}
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-[11px] font-bold text-orange-700">
          {label}
        </span>
      );
  }
}

export function ProductDetailsClient({
  product,
  otherProduct,
}: ProductDetailsClientProps) {
  const router = useRouter();
  const { formatNumber } = useCurrency();
  const { lang, t } = useLanguage();

  const isClaude = product.themeKey === "claude";
  const defaultPlan = product.plans.find((p) => p.popular) ?? product.plans[0];
  const [selectedPlanId, setSelectedPlanId] = useState<string>(defaultPlan.id);

  const activePlan =
    product.plans.find((p) => p.id === selectedPlanId) ?? product.plans[0];
  const savingsPct = Math.round(
    ((activePlan.regularPrice - activePlan.price) / activePlan.regularPrice) * 100
  );
  const highlights =
    lang === "bn" ? activePlan.highlightsBn : activePlan.highlightsEn;

  const handleOrderPlan = (planId: string) => {
    router.push(`/?product=${product.id}&plan=${planId}#order-section`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFDFF] text-slate-900">
      <Navbar
        onJumpToOrder={() => handleOrderPlan(activePlan.id)}
      />

      <main className="flex-1 nexora-light-mesh py-6 sm:py-12">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-6 sm:space-y-10">
          {/* Breadcrumb Back Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/#tools"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 hover:text-blue-700 hover:border-blue-300 shadow-sm transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t("সব প্রোডাক্টে ফিরে যান", "Back to All Plans")}</span>
            </Link>

            <Link
              href={`/products/${otherProduct.id}`}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 hover:text-blue-700 hover:border-blue-300 shadow-sm transition-colors"
            >
              <span>
                {t("দেখুন:", "Also View:")}{" "}
                {lang === "bn" ? otherProduct.nameBn : otherProduct.nameEn}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Main Product Overview + Interactive Tier Selector */}
          <RevealSection>
            <div className="rounded-[28px] bg-white border border-slate-200/95 overflow-hidden shadow-[0_24px_60px_-22px_rgba(15,23,42,0.1)]">
              <div
                className={cn(
                  "h-2 w-full",
                  isClaude
                    ? "bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500"
                    : "bg-gradient-to-r from-sky-500 via-blue-600 to-violet-600"
                )}
              />

              <div className="p-4 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
                {/* Left: Full Product Story, Models & Specifications */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        "w-14 h-14 rounded-2xl text-white flex items-center justify-center shadow-md shrink-0",
                        isClaude
                          ? "bg-gradient-to-br from-orange-500 to-amber-600 shadow-orange-500/20"
                          : "bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 shadow-blue-600/20"
                      )}
                    >
                      {isClaude ? (
                        <Terminal className="w-7 h-7" />
                      ) : (
                        <Sparkles className="w-7 h-7" />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "text-xs font-extrabold uppercase tracking-wider",
                            isClaude ? "text-orange-700" : "text-blue-700"
                          )}
                        >
                          {product.brand} Official
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
                          <MessageCircle className="w-3 h-3" />
                          {lang === "bn" ? product.deliveryBn : product.deliveryEn}
                        </span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 mt-1">
                        {lang === "bn" ? product.nameBn : product.nameEn}
                      </h1>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {lang === "bn" ? product.longDescBn : product.longDescEn}
                  </p>

                  {/* Included Latest AI Models Chips */}
                  <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-4 sm:p-5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 mb-3">
                      <Cpu className="w-4 h-4 text-blue-600" />
                      <span>
                        {t("সাবস্ক্রিপশনে যা অন্তর্ভুক্ত থাকছে", "Included in This Subscription")}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {product.modelsIncluded.map((model) => (
                        <div
                          key={model}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200/90 text-xs sm:text-sm font-bold text-slate-800"
                        >
                          <CheckCircle2
                            className={cn(
                              "w-4 h-4 shrink-0",
                              isClaude ? "text-orange-600" : "text-blue-600"
                            )}
                          />
                          <span>{model}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Key Technical Specifications */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {product.specs.map((spec) => (
                      <div
                        key={spec.labelEn}
                        className="rounded-2xl bg-white border border-slate-200/90 p-4"
                      >
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          {lang === "bn" ? spec.labelBn : spec.labelEn}
                        </div>
                        <div className="mt-1 text-xs sm:text-sm font-extrabold text-slate-900">
                          {lang === "bn" ? spec.valueBn : spec.valueEn}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Plan Selector & Direct Checkout Trigger */}
                <div className="lg:col-span-5 rounded-2xl sm:rounded-3xl bg-slate-50/90 border border-slate-200/95 p-4 sm:p-6 space-y-4 sm:space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                      {t("আপনার প্ল্যান সিলেক্ট করুন", "Choose Your Plan")}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700 tabular-nums">
                      Save {savingsPct}%
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {product.plans.map((plan) => {
                      const selected = plan.id === activePlan.id;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setSelectedPlanId(plan.id)}
                          className={cn(
                            "w-full text-left rounded-2xl p-3.5 border transition-all flex items-center justify-between gap-3 bg-white",
                            selected
                              ? isClaude
                                ? "border-orange-500 ring-2 ring-orange-500/20"
                                : "border-blue-600 ring-2 ring-blue-600/20"
                              : "border-slate-200/90 hover:border-slate-300"
                          )}
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-sm font-extrabold text-slate-900">
                                {lang === "bn" ? plan.tierBadgeBn : plan.tierBadgeEn}
                              </span>
                              <ModePill
                                mode={plan.accountMode}
                                label={lang === "bn" ? plan.modeTagBn : plan.modeTagEn}
                              />
                            </div>
                            <div className="text-xs text-slate-500">
                              {lang === "bn" ? plan.durationBn : plan.durationEn}
                            </div>
                          </div>

                          <div className="shrink-0 text-right">
                            <div className="text-base font-extrabold text-slate-900 tabular-nums inline-flex items-baseline gap-0.5">
                              <CurrencyIcon
                                size={11.5}
                                className={isClaude ? "text-orange-600" : "text-blue-600"}
                              />
                              {formatNumber(plan.price)}
                            </div>
                            <div className="text-[11px] text-slate-400 line-through tabular-nums">
                              <CurrencyIcon size={9} />
                              {formatNumber(plan.regularPrice)}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Plan Features */}
                  <div className="rounded-2xl bg-white border border-slate-200/90 p-4 space-y-2.5">
                    <div className="text-xs font-extrabold text-slate-800">
                      {lang === "bn"
                        ? `${activePlan.tierBadgeBn}-এ অন্তর্ভুক্ত:`
                        : `Included in ${activePlan.tierBadgeEn}:`}
                    </div>
                    <ul className="space-y-1.5">
                      {highlights.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-xs text-slate-700"
                        >
                          <Check
                            className={cn(
                              "w-4 h-4 shrink-0 mt-0.5",
                              isClaude ? "text-orange-600" : "text-blue-600"
                            )}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2 border-t border-slate-100 flex items-start gap-2 text-xs font-semibold text-emerald-700">
                      <MessageCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                      <span>
                        {lang === "bn"
                          ? activePlan.deliveryNoteBn
                          : activePlan.deliveryNoteEn}
                      </span>
                    </div>
                  </div>

                  {/* Final Price & Order CTA */}
                  <div className="pt-2 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-bold text-slate-500">
                        {t("মোট মূল্য:", "Selected Price:")}
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-extrabold text-slate-950 tabular-nums inline-flex items-baseline gap-0.5">
                          <CurrencyIcon
                            size={16}
                            className={isClaude ? "text-orange-600" : "text-blue-600"}
                          />
                          {formatNumber(activePlan.price)}
                        </span>
                        <span className="text-xs text-slate-400 line-through tabular-nums">
                          <CurrencyIcon size={9.5} />
                          {formatNumber(activePlan.regularPrice)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOrderPlan(activePlan.id)}
                      className={cn(
                        "w-full h-12 rounded-xl text-sm font-extrabold text-white inline-flex items-center justify-center gap-2 shadow-md transition-all",
                        isClaude
                          ? "bg-gradient-to-r from-orange-600 to-amber-600 hover:brightness-105"
                          : "nexora-btn-primary"
                      )}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>
                        {t(
                          "এই প্ল্যানটি অর্ডার করুন",
                          "Order This Plan Now"
                        )}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-500">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>
                        {lang === "bn" ? product.warrantyBn : product.warrantyEn}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </RevealSection>

          {/* All Plans Side-by-Side Comparison on Details Page */}
          <RevealSection delayMs={80}>
            <div className="rounded-3xl bg-white border border-slate-200/95 p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-extrabold text-slate-900 mb-5">
                {t("সবগুলো প্ল্যানের তুলনা", "All Plans Breakdown")}
              </h2>
              <div className={cn("grid grid-cols-1 gap-5", product.plans.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3")}>
                {product.plans.map((pl) => (
                  <div
                    key={pl.id}
                    className="rounded-2xl bg-slate-50/80 border border-slate-200/90 p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <ModePill
                          mode={pl.accountMode}
                          label={lang === "bn" ? pl.modeTagBn : pl.modeTagEn}
                        />
                        <span className="font-extrabold text-lg text-slate-900 tabular-nums inline-flex items-baseline gap-0.5">
                          <CurrencyIcon size={12} className="text-blue-600" />
                          {formatNumber(pl.price)}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        {lang === "bn" ? pl.tierBadgeBn : pl.tierBadgeEn}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {lang === "bn" ? pl.durationBn : pl.durationEn}
                      </p>
                      <ul className="mt-3.5 space-y-1.5">
                        {(lang === "bn" ? pl.highlightsBn : pl.highlightsEn).map(
                          (item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2 text-xs text-slate-700"
                            >
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOrderPlan(pl.id)}
                      className="mt-5 w-full h-10 rounded-xl bg-white hover:bg-blue-600 hover:text-white border border-slate-200 text-xs font-bold text-slate-800 transition-colors"
                    >
                      {t("সিলেক্ট ও অর্ডার করুন", "Select & Order")}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </RevealSection>
        </div>
      </main>

      <Footer />
      <FloatingWhatsApp hasMobileBar={false} />
    </div>
  );
}
