"use client";

import React, { useState } from "react";
import {
  SearchCheck,
  ChevronDown,
  Star,
  Clock,
  CheckCircle2,
  Loader2,
  XCircle,
  MessageSquareQuote,
} from "lucide-react";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { RevealSection } from "@/components/ui/RevealSection";
import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
import type { OrderItemRecord, OrderStatus } from "@/data/catalog";
import { cn } from "@/lib/utils";

interface TrackedOrderResponse {
  orderCode: string;
  customerName: string;
  items: OrderItemRecord[];
  totalAmount: number;
  paymentMethod: string;
  status: OrderStatus;
  adminNote: string;
  createdAt: string;
}

export function ProcessAndTrustSection() {
  const { formatNumber } = useCurrency();
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number>(0);

  const [trackCode, setTrackCode] = useState("");
  const [trackPhone, setTrackPhone] = useState("");
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackedOrder, setTrackedOrder] = useState<TrackedOrderResponse | null>(null);

  const reviews = [
    {
      name: t("ফারহান কবির", "Farhan Kabir"),
      role: "Senior Software Engineer",
      comment: t(
        "Claude Max সাবস্ক্রিপশন অর্ডার করার পর WhatsApp-এ খুব দ্রুত ও নিরাপদ অ্যাক্সেস পেয়েছি। কোডিংয়ের কাজে দারুণ সুবিধা হচ্ছে!",
        "Ordered Claude Max and received verified access directly on WhatsApp smoothly. Huge boost for daily engineering work!"
      ),
    },
    {
      name: t("নুসরাত জাহান", "Nusrat Jahan"),
      role: "AI Researcher & Content Lead",
      comment: t(
        "Gemini ১২ মাসের Owner Account প্ল্যান নিয়েছি — সরাসরি আমার নিজের জিমেইলে অ্যাক্টিভ হয়েছে এবং 5 TB ক্লাউড স্টোরেজ সহ WhatsApp-এ কনফার্মেশন পেয়েছি।",
        "Got the Gemini 12-Month Owner Account activated directly on my personal Gmail with WhatsApp confirmation and 5 TB Google One storage."
      ),
    },
    {
      name: t("তানভীর হাসান", "Tanvir Hasan"),
      role: "Digital Creator & Freelancer",
      comment: t(
        "Gemini ২৪ মাসের Readymade Account নিয়েছি। অর্ডার সাবমিট করার পর WhatsApp-এ রেডি লগইন আইডি-পাসওয়ার্ড পেয়ে গেছি!",
        "Purchased the 24-Month Gemini Readymade Account. Got the ready-to-use account credentials straight on WhatsApp with zero setup hassle."
      ),
    },
  ];

  const faqs = [
    {
      q: t(
        "অর্ডার সাবমিট করার পর আমি কীভাবে সাবস্ক্রিপশন ডেলিভারি পাবো?",
        "How will I receive my subscription after submitting the order?"
      ),
      a: t(
        "আপনি অর্ডার ফর্ম সাবমিট করার সাথে সাথে আমরা আপনার অর্ডার রিসিভ করি এবং পেমেন্টের TrxID ভেরিফাই করে ২৪ ঘণ্টার মধ্যে সরাসরি আপনার WhatsApp নাম্বারে সম্পূর্ণ সাবস্ক্রিপশন তথ্য ও অ্যাক্সেস পাঠিয়ে দেই।",
        "As soon as you submit the order, we receive and verify your TrxID, then send your complete subscription login details or confirmation straight to your WhatsApp within 24 hours."
      ),
    },
    {
      q: t(
        "Gemini ১২ মাস (Owner), ১৮ মাস (Shared) ও ২৪ মাস (Readymade)-এর পার্থক্য কী?",
        "What is the difference between Gemini 12M Owner, 18M Shared, and 24M Readymade?"
      ),
      a: t(
        "১২ মাসের Owner Account সরাসরি আপনার নিজের পার্সোনাল Gmail-এ অ্যাক্টিভ হয়। ১৮ মাসের Shared Account-এ সাশ্রয়ী মূল্যে আমাদের প্রিমিয়াম শেয়ার্ড লগইন দেওয়া হয়। আর ২৪ মাসের Readymade Account-এ আগে থেকেই অ্যাক্টিভ করা একটি সম্পূর্ণ প্রস্তুত ডেডিকেটেড ইমেইল ও পাসওয়ার্ড WhatsApp-এ দিয়ে দেওয়া হয়।",
        "12M Owner Account activates directly on your own Gmail. 18M Shared Account gives budget-friendly shared login access. 24M Readymade Account provides a dedicated pre-activated email + password delivered on WhatsApp for 2 full years."
      ),
    },
    {
      q: t(
        "Claude Pro এবং Claude Max-এর মধ্যে কোনটি নেবো?",
        "Should I pick Claude Pro or Claude Max?"
      ),
      a: t(
        "নিয়মিত কোডিং, রাইটিং ও রিসার্চের জন্য Claude Pro চমৎকার। তবে আপনি যদি সারাদিন বড় প্রজেক্টে হেভি ইউজেজ ও Claude Code বেশি ব্যবহার করেন, তাহলে বাড়তি ক্যাপাসিটির জন্য Claude Max সেরা।",
        "Claude Pro is great for daily coding, research, and writing. For heavy all-day workflows and intensive Claude Code usage, Claude Max gives you higher capacity."
      ),
    },
    {
      q: t(
        "আমার অর্ডারের স্ট্যাটাস কীভাবে চেক করবো বা সাপোর্ট পাবো?",
        "How can I track my order status or contact support?"
      ),
      a: t(
        "এই পেজের 'লাইভ অর্ডার ট্র্যাকার' বক্সে আপনার Order ID ও মোবাইল নাম্বার দিয়ে স্ট্যাটাস দেখতে পারবেন, অথবা নিচের ডান কোণায় থাকা WhatsApp আইকনে ক্লিক করে সরাসরি মেসেজ দিতে পারবেন।",
        "Check live status anytime in the Track Order section using your Order ID + Phone, or click the floating WhatsApp icon at the bottom-right corner to chat with us directly."
      ),
    },
  ];

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    setTrackedOrder(null);
    setTrackLoading(true);
    try {
      const params = new URLSearchParams({
        orderCode: trackCode.trim(),
        phone: trackPhone.trim(),
      });
      const res = await fetch(`/api/orders/track?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setTrackError(
          data.error ||
            t("অর্ডার খুঁজে পাওয়া যায়নি।", "No matching order found.")
        );
      } else {
        setTrackedOrder(data.order);
      }
    } catch {
      setTrackError(
        t(
          "স্ট্যাটাস চেক করতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।",
          "Unable to check status right now. Please try again."
        )
      );
    } finally {
      setTrackLoading(false);
    }
  };

  const renderStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {t("WhatsApp-এ ডেলিভারি সম্পন্ন", "Delivered on WhatsApp")}
          </span>
        );
      case "processing":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            {t("সাবস্ক্রিপশন প্রস্তুত হচ্ছে", "Preparing Subscription")}
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5" />
            {t("বাতিল", "Cancelled")}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            {t("অর্ডার রিসিভড • ভেরিফিকেশন পেন্ডিং", "Received • Pending Verification")}
          </span>
        );
    }
  };

  return (
    <>
      <section
        id="track-order"
        className="py-9 sm:py-16 bg-slate-50/80 border-y border-slate-200/80 scroll-mt-16"
      >
        <div className="max-w-4xl mx-auto px-3.5 sm:px-6">
          <RevealSection direction="up">
          <div className="rounded-2xl sm:rounded-3xl nexora-surface p-4 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
                  <SearchCheck className="w-3.5 h-3.5" />
                  {t("লাইভ অর্ডার ট্র্যাকার", "Live Order Tracker")}
                </span>
                <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900">
                  {t(
                    "আপনার অর্ডারের বর্তমান স্ট্যাটাস দেখুন",
                    "Track Your Subscription Order"
                  )}
                </h2>
              </div>
              <span className="text-xs font-medium text-slate-500">
                {t("Order ID ও মোবাইল নাম্বার দিন", "Enter Order ID & Phone Number")}
              </span>
            </div>

            <form
              onSubmit={handleTrackOrder}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3"
            >
              <input
                type="text"
                required
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value.toUpperCase())}
                placeholder={t("Order ID (যেমন: NX-123456)", "Order ID (e.g. NX-123456)")}
                className="sm:col-span-5 h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 focus:outline-none text-sm font-mono uppercase font-bold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:text-slate-400"
              />
              <input
                type="tel"
                required
                value={trackPhone}
                onChange={(e) => setTrackPhone(e.target.value)}
                placeholder={t("অর্ডারে দেওয়া মোবাইল নাম্বার", "Phone number used in order")}
                className="sm:col-span-5 h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 focus:outline-none text-sm text-slate-900 tabular-nums placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={trackLoading}
                className="sm:col-span-2 h-11 px-4 rounded-xl nexora-btn-primary text-sm font-bold inline-flex items-center justify-center"
              >
                {trackLoading
                  ? t("খোঁজা হচ্ছে...", "Checking...")
                  : t("ট্র্যাক করুন", "Track")}
              </button>
            </form>

            {trackError && (
              <p className="mt-3 text-xs sm:text-sm font-medium text-rose-600">
                {trackError}
              </p>
            )}

            {trackedOrder && (
              <div className="mt-5 rounded-2xl bg-slate-50 border border-blue-200/90 p-4 space-y-3 animate-fade-in">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                  <div>
                    <span className="font-mono font-extrabold text-blue-700 text-sm">
                      {trackedOrder.orderCode}
                    </span>
                    <span className="text-slate-500 text-xs ml-2">
                      • {trackedOrder.customerName}
                    </span>
                  </div>
                  {renderStatusBadge(trackedOrder.status)}
                </div>

                <div className="space-y-1.5 text-xs sm:text-sm">
                  {trackedOrder.items.map((it, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between text-slate-700"
                    >
                      <span>
                        <strong className="text-slate-900">{it.durationLabel}</strong>{" "}
                        ×{it.quantity}
                      </span>
                      <span className="tabular-nums inline-flex items-baseline gap-0.5 font-bold text-slate-900">
                        <CurrencyIcon size={10.5} className="text-blue-600" />
                        {formatNumber(it.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                {trackedOrder.adminNote && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs sm:text-sm text-emerald-900">
                    <div className="font-extrabold text-emerald-700 mb-0.5">
                      {t("ডেলিভারি নোট:", "Delivery Note from Admin:")}
                    </div>
                    <div className="whitespace-pre-wrap">{trackedOrder.adminNote}</div>
                  </div>
                )}
              </div>
            )}
          </div>
          </RevealSection>
        </div>
      </section>

      <section id="reviews" className="py-9 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6">
          <RevealSection direction="up" className="text-center max-w-2xl mx-auto mb-7 sm:mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <MessageSquareQuote className="w-3.5 h-3.5" />
              {t("ভেরিফায়েড রিভিউ", "Verified Customer Feedback")}
            </span>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-slate-900">
              {t("কাস্টমারদের ", "Trusted by ")}{" "}
              <span className="nexora-gradient-text">
                {t("আস্থা ও অভিজ্ঞতা", "Developers & Researchers")}
              </span>
            </h2>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {reviews.map((rev, rIdx) => (
              <RevealSection
                key={rev.name}
                direction="up"
                delayMs={rIdx * 140}
                className="flex"
              >
              <div
                className="w-full slick-card rounded-2xl sm:rounded-3xl nexora-surface p-4 sm:p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    “{rev.comment}”
                  </p>
                </div>
                <div className="mt-5 pt-3.5 border-t border-slate-100">
                  <div className="text-sm font-extrabold text-slate-900">
                    {rev.name}
                  </div>
                  <div className="text-xs text-slate-500">{rev.role}</div>
                </div>
              </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      <section
        id="faq"
        className="py-9 sm:py-16 lg:py-20 border-t border-slate-200/80 scroll-mt-16"
      >
        <div className="max-w-3xl mx-auto px-3.5 sm:px-6">
          <RevealSection direction="up" className="text-center mb-6 sm:mb-9">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              FAQ
            </span>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-slate-900">
              {t("সচরাচর জিজ্ঞাসিত ", "Frequently Asked ")}{" "}
              <span className="nexora-gradient-text">
                {t("প্রশ্নোত্তর", "Questions")}
              </span>
            </h2>
          </RevealSection>

          <RevealSection direction="up" delayMs={120}>
          <div className="space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className={cn(
                    "rounded-2xl nexora-surface overflow-hidden transition-colors duration-300",
                    isOpen && "!border-blue-200"
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-4 sm:px-5 py-3.5 sm:py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors duration-200 cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-900">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        "w-4 h-4 text-blue-600 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)]",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                  <div
                    aria-hidden={!isOpen}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)]",
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <div className="overflow-hidden min-h-0">
                      <div className="px-4 sm:px-5 pb-4 pt-3 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                        {item.a}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          </RevealSection>
        </div>
      </section>
    </>
  );
}
