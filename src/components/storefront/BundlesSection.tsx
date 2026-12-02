"use client";

import React from "react";
import {
  UserCheck,
  Users,
  KeyRound,
  Layers,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useCurrency } from "@/context/CurrencyContext";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { RevealSection } from "@/components/ui/RevealSection";

interface BundlesSectionProps {
  onSelectDualCombo: () => void;
}

export function BundlesSection({ onSelectDualCombo }: BundlesSectionProps) {
  const { t } = useLanguage();
  const { formatNumber } = useCurrency();

  const accountTypes = [
    {
      icon: UserCheck,
      badge: t("১২ মাস Gemini প্ল্যান", "12-Month Gemini Plan"),
      title: t("Owner Account (নিজের ইমেইলে)", "Owner Account (Your Gmail)"),
      desc: t(
        "আপনার দেওয়া নিজস্ব পার্সোনাল Gmail অ্যাকাউন্টেই সরাসরি Gemini 4 ও 5 TB Google One স্টোরেজ অ্যাক্টিভ করে WhatsApp-এ কনফার্মেশন পাঠানো হয়।",
        "Activated directly on your own personal Gmail address with Gemini 4 & 5 TB Google One storage, and confirmed directly to your WhatsApp."
      ),
      perks: [
        t("নিজের পার্সোনাল Gmail-এ অ্যাক্টিভেশন", "Works on your personal Gmail"),
        t("5 TB Google One স্টোরেজ ও সম্পূর্ণ প্রাইভেসি", "5 TB Google One storage & full privacy"),
      ],
      tone: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      icon: Users,
      badge: t("১৮ মাস Gemini প্ল্যান", "18-Month Gemini Plan"),
      title: t("Shared Account (শেয়ার্ড অ্যাক্সেস)", "Shared Account (Budget Friendly)"),
      desc: t(
        "সবচেয়ে কম খরচে দীর্ঘ ১৮ মাস প্রিমিয়াম Gemini 4 মডেলস ব্যবহারের জন্য ভেরিফায়েড শেয়ার্ড অ্যাকাউন্টের লগইন তথ্য WhatsApp-এ প্রদান করা হয়।",
        "Our most economical 18-month option. Verified shared premium login credentials are delivered straight to your WhatsApp."
      ),
      perks: [
        t("সবচেয়ে সাশ্রয়ী ১৮ মাসের লং-টার্ম প্ল্যান", "Lowest cost for 18 months of access"),
        t("WhatsApp-এ লগইন ডিটেইলস ও সাপোর্ট", "Credentials & guide sent on WhatsApp"),
      ],
      tone: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      icon: KeyRound,
      badge: t("২৪ মাস Gemini প্ল্যান", "24-Month Gemini Plan"),
      title: t("Readymade Account (রেডিমেড)", "Readymade Account (Pre-Activated)"),
      desc: t(
        "পূর্ণ ২ বছরের জন্য আগে থেকেই অ্যাক্টিভ করা একটি সম্পূর্ণ প্রস্তুত ডেডিকেটেড অ্যাকাউন্ট (ইমেইল ও পাসওয়ার্ড) সরাসরি আপনার WhatsApp-এ পাঠানো হয়।",
        "A brand-new, pre-activated 24-month dedicated account (Email + Password) sent directly to your WhatsApp — zero setup, instant login."
      ),
      perks: [
        t("রেডি ইমেইল + পাসওয়ার্ড — সাথে সাথে লগইন", "Ready Email + Password, instant login"),
        t("টানা ২৪ মাস (২ বছর) নিশ্চিন্তে ব্যবহার", "Full 24 months (2 years) coverage"),
      ],
      tone: "bg-violet-50 text-violet-700 border-violet-200",
    },
  ];

  // Combo: Claude Pro 1M (550) + Gemini 12M Owner (1890) = 2440
  const comboTotal = 550 + 1890;

  return (
    <section
      id="compare"
      className="py-9 sm:py-16 lg:py-20 bg-slate-50/80 border-y border-slate-200/80 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 space-y-7 sm:space-y-10">
        <RevealSection direction="up" className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold uppercase tracking-wider text-indigo-600">
            <Layers className="w-3.5 h-3.5" />
            {t("অ্যাকাউন্ট টাইপ গাইড", "Account Types Explained")}
          </span>
          <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900">
            {t("Owner, Shared ও Readymade — ", "Owner vs Shared vs Readymade — ")}{" "}
            <span className="nexora-gradient-text">
              {t("কোনটি আপনার জন্য সেরা?", "Which Fits You Best?")}
            </span>
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            {t(
              "অর্ডার করার আগে প্রতিটি অ্যাকাউন্টের ধরন স্বচ্ছভাবে জেনে নিন, যাতে আপনার কাজের ধরন অনুযায়ী সঠিক প্ল্যানটি নিতে পারেন।",
              "Understand exactly how each subscription account type works before ordering so you get the ideal setup."
            )}
          </p>
        </RevealSection>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {accountTypes.map((card, idx) => {
            const Icon = card.icon;
            return (
              <RevealSection
                key={card.title}
                direction="up"
                delayMs={idx * 140}
                className="flex"
              >
              <div
                className="w-full slick-card rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-6 flex flex-col justify-between shadow-[0_12px_32px_-16px_rgba(15,23,42,0.06)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${card.tone}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${card.tone}`}
                    >
                      {card.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-slate-900">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {card.desc}
                  </p>
                </div>

                <ul className="mt-5 pt-4 border-t border-slate-100 space-y-2">
                  {card.perks.map((p) => (
                    <li
                      key={p}
                      className="flex items-center gap-2 text-xs font-semibold text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
              </RevealSection>
            );
          })}
        </div>

        <RevealSection direction="up" delayMs={120}>
        <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 p-4 sm:p-8 text-white shadow-lg shadow-blue-600/15 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-200">
              <Sparkles className="w-3.5 h-3.5" />
              {t("প্রো ডেভেলপার ও রিসার্চার প্যাক", "Pro Developer & Researcher Duo")}
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold">
              {t(
                "Claude Pro (১ মাস) + Gemini ১২ মাস (Owner Account) একসাথে নিন!",
                "Bundle Claude Pro (1M) + Gemini 12M (Owner Account)!"
              )}
            </h3>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl">
              {t(
                "এক ক্লিকে দুটি ফ্ল্যাগশিপ প্ল্যান অর্ডার সামারিতে যুক্ত করুন এবং ২৪ ঘণ্টার মধ্যে WhatsApp-এ ডেলিভারি পান।",
                "Add both flagship subscriptions to your checkout in one click and receive WhatsApp delivery within 24 hours."
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onSelectDualCombo}
            className="shrink-0 h-12 px-6 rounded-xl bg-white hover:bg-slate-50 text-slate-900 font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-md transition-transform active:scale-95"
          >
            <span>{t("দুটিই সিলেক্ট করুন", "Select Both")}</span>
            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-extrabold tabular-nums inline-flex items-baseline gap-0.5">
              <CurrencyIcon size={11} />
              {formatNumber(comboTotal)}
            </span>
            <ArrowRight className="w-4 h-4 text-blue-600" />
          </button>
        </div>
        </RevealSection>
      </div>
    </section>
  );
}
