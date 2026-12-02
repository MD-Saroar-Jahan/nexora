"use client";

import React from "react";
import {
  FileCheck2,
  Inbox,
  Cog,
  MessageCircle,
  ShieldCheck,
  CreditCard,
  BadgeCheck,
  Headphones,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { RevealSection } from "@/components/ui/RevealSection";

interface DeliveryPipelineSectionProps {
  onStartOrder: () => void;
}

export function DeliveryPipelineSection({
  onStartOrder,
}: DeliveryPipelineSectionProps) {
  const { t } = useLanguage();

  const pipelineSteps = [
    {
      num: "01",
      icon: FileCheck2,
      badge: t("ধাপ ০১", "Step 01"),
      title: t("অর্ডার ফর্ম সাবমিট করুন", "Submit Your Order Form"),
      desc: t(
        "পছন্দের Claude বা Gemini প্ল্যান সিলেক্ট করে আপনার সচল WhatsApp নাম্বার ও পেমেন্টের TrxID দিয়ে অর্ডার সাবমিট করুন।",
        "Choose your Claude or Gemini plan, complete local payment, and submit the form with your WhatsApp number & TrxID."
      ),
      accent: "bg-blue-50 text-blue-600 border-blue-200",
    },
    {
      num: "02",
      icon: Inbox,
      badge: t("ধাপ ০২", "Step 02"),
      title: t("আমরা অর্ডার রিসিভ ও ভেরিফাই করি", "We Receive & Verify Order"),
      desc: t(
        "সাবমিট করার সাথে সাথেই আমাদের অ্যাডমিন প্যানেলে আপনার অর্ডার রিসিভ হয় এবং টিম পেমেন্টের TrxID ভেরিফাই করে।",
        "Your order instantly arrives in our admin panel where our team verifies your payment Transaction ID."
      ),
      accent: "bg-indigo-50 text-indigo-600 border-indigo-200",
    },
    {
      num: "03",
      icon: Cog,
      badge: t("ধাপ ০৩", "Step 03"),
      title: t("সাবস্ক্রিপশন অ্যাকাউন্ট প্রস্তুত", "Subscription Prepared"),
      desc: t(
        "Owner Account হলে আপনার নিজস্ব জিমেইলে অ্যাক্টিভেশন, আর Shared / Readymade হলে প্রি-অ্যাক্টিভেটেড অ্যাকাউন্ট রেডি করা হয়।",
        "We activate your personal Gmail (Owner Account) or prepare verified credentials (Shared / Readymade)."
      ),
      accent: "bg-violet-50 text-violet-600 border-violet-200",
    },
    {
      num: "04",
      icon: MessageCircle,
      badge: t("২৪ ঘণ্টার মধ্যে সম্পন্ন", "Step 04"),
      title: t("সরাসরি আপনার WhatsApp-এ ডেলিভারি!", "Delivered Directly on WhatsApp!"),
      desc: t(
        "সম্পূর্ণ সাবস্ক্রিপশন তথ্য, লগইন ডিটেইলস/ইনভাইট এবং ব্যবহারের গাইডলাইন সরাসরি আপনার WhatsApp নাম্বারে পাঠিয়ে দেওয়া হয়।",
        "Complete subscription info, login credentials or invite confirmation, and usage guide are sent straight to your WhatsApp."
      ),
      accent: "bg-emerald-50 text-emerald-600 border-emerald-200",
    },
  ];

  const meaningfulGuarantees = [
    {
      icon: ShieldCheck,
      title: t("১০০% ফুল মেয়াদ ওয়ারেন্টি", "Full-Term Replacement Warranty"),
      desc: t(
        "১২, ১৮ বা ২৪ মাস — যে প্ল্যানই নিন না কেন, পুরো মেয়াদের মধ্যে কোনো সমস্যা হলে আমরা বিনামূল্যে সমাধান বা রিপ্লেস করে দেই।",
        "Whether 1 month or 24 months, your entire subscription period is covered by our hassle-free replacement guarantee."
      ),
    },
    {
      icon: CreditCard,
      title: t("ডলার কার্ডের কোনো ঝামেলা নেই", "Zero International Card Hassle"),
      desc: t(
        "পাসপোর্ট এন্ডোর্সমেন্ট বা ব্যাংক চার্জ ছাড়াই সরাসরি bKash ও Nagad-এর মাধ্যমে দ্রুত পেমেন্ট করার সুবিধা।",
        "No dual-currency card or bank endorsement needed — pay locally in seconds via bKash or Nagad."
      ),
    },
    {
      icon: BadgeCheck,
      title: t("স্বচ্ছ ও পরিষ্কার অ্যাকাউন্ট তথ্য", "100% Transparent Account Types"),
      desc: t(
        "কোনটি নিজের ইমেইলে (Owner), কোনটি Shared এবং কোনটি Readymade — সব আগে থেকেই স্পষ্ট উল্লেখ করা থাকে।",
        "Every plan clearly specifies whether it activates on your Gmail (Owner), Shared, or dedicated Readymade."
      ),
    },
    {
      icon: Headphones,
      title: t("ডিরেক্ট WhatsApp সাপোর্ট", "Direct WhatsApp Live Support"),
      desc: t(
        "ডেলিভারি থেকে শুরু করে যেকোনো টেকনিক্যাল সহায়তায় সরাসরি আমাদের WhatsApp-এ মেসেজ দিয়ে দ্রুত সমাধান পাবেন।",
        "From instant delivery to after-sales guidance, message us directly on WhatsApp for fast human support."
      ),
    },
  ];

  return (
    <section
      id="delivery-flow"
      className="py-9 sm:py-16 lg:py-20 bg-white border-b border-slate-200/80 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 space-y-8 sm:space-y-12">
        <RevealSection direction="up" className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <MessageCircle className="w-3.5 h-3.5" />
            {t("ডেলিভারি প্রসেস", "How WhatsApp Delivery Works")}
          </span>
          <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900">
            {t("অর্ডার সাবমিট থেকে ", "From Order Submit to ")}{" "}
            <span className="nexora-gradient-text">
              {t("WhatsApp-এ ডেলিভারি যেভাবে পাবেন", "Direct WhatsApp Delivery")}
            </span>
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            {t(
              "কোনো জটিলতা নেই — আপনি অর্ডার সাবমিট করবেন, আমরা রিসিভ করে ভেরিফাই করবো এবং সরাসরি আপনার WhatsApp নাম্বারে সাবস্ক্রিপশন তথ্য পাঠিয়ে দেবো।",
              "Zero friction — submit your order, we receive and verify it immediately, and send your complete subscription details straight to your WhatsApp."
            )}
          </p>
        </RevealSection>

        {/* 4-Step Connected Visual Pipeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {pipelineSteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <RevealSection
                key={step.num}
                direction="up"
                delayMs={index * 130}
                className="flex"
              >
              <div
                className="w-full slick-card relative rounded-2xl sm:rounded-3xl bg-[#FCFDFF] border border-slate-200/90 p-4 sm:p-6 flex flex-col justify-between shadow-[0_10px_28px_-14px_rgba(15,23,42,0.06)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${step.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      {step.badge}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                {index < 3 && (
                  <div className="hidden lg:flex items-center justify-center w-7 h-7 rounded-full bg-white border border-slate-200 text-slate-400 shadow-sm absolute -right-4 top-1/2 -translate-y-1/2 z-10">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
              </RevealSection>
            );
          })}
        </div>

        {/* Realistic WhatsApp Delivery Preview + 4 Guarantees */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-stretch pt-1">
          <RevealSection direction="left" className="lg:col-span-5 flex">
          <div className="w-full rounded-2xl sm:rounded-3xl bg-slate-50/90 border border-slate-200/95 p-4 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-3">
                {t("WhatsApp ডেলিভারি মেসেজ প্রিভিউ", "What Arrives on Your WhatsApp")}
              </div>

              <div className="rounded-2xl bg-white border border-slate-200/95 p-4 sm:p-5 shadow-sm space-y-3.5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <MessageCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">
                        Nexora AI Fulfillment
                      </div>
                      <div className="text-[11px] text-emerald-700 font-semibold">
                        Verified WhatsApp Delivery
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                    Delivered
                  </span>
                </div>

                <div className="rounded-xl bg-emerald-50/60 border border-emerald-100 p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">
                      {t("প্ল্যান:", "Selected Plan:")}
                    </span>
                    <span className="font-bold text-slate-900">
                      Claude / Gemini 4 Subscription
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">
                      {t("অ্যাক্সেস তথ্য:", "Access Details:")}
                    </span>
                    <span className="font-semibold text-emerald-700">
                      {t(
                        "অফিসিয়াল লগইন / ইনভাইট লিংক সংযুক্ত",
                        "Login Credentials / Invite Attached"
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">
                      {t("ওয়ারেন্টি স্ট্যাটাস:", "Warranty:")}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active Full Term
                    </span>
                  </div>
                </div>

                <p className="text-[11.5px] text-slate-500 leading-relaxed">
                  {t(
                    "নোট: অর্ডার করার সময় আপনার সচল WhatsApp নাম্বার দিন যাতে ডেলিভারি মেসেজ সরাসরি আপনার চ্যাটে পৌঁছে যায়।",
                    "Tip: Enter your active WhatsApp number on the checkout form so our team sends your subscription straight to your chat."
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onStartOrder}
              className="mt-5 w-full h-11 rounded-xl nexora-btn-primary text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2"
            >
              <span>{t("এখনই অর্ডার ফর্মে যান", "Go to Order Form")}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          </RevealSection>

          <RevealSection direction="right" delayMs={150} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            {meaningfulGuarantees.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="slick-card rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-6 flex flex-col justify-between shadow-[0_8px_26px_-14px_rgba(15,23,42,0.06)]"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/80 text-blue-600 flex items-center justify-center mb-3.5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
