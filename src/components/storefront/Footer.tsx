"use client";

import React from "react";
import Link from "next/link";
import { Lock, MessageCircle, Mail, ShieldCheck } from "lucide-react";
import { NexoraBrand } from "@/components/ui/NexoraBrand";
import { PaymentBrandLogo } from "@/components/ui/PaymentBrandLogo";
import { useLanguage } from "@/context/LanguageContext";

export function Footer() {
  const { t } = useLanguage();
  const whatsappNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "8801700000000";

  return (
    <footer className="bg-white border-t border-slate-200/90 pt-9 pb-20 sm:pb-10">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 pb-8 sm:pb-10 border-b border-slate-200/80">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-3.5">
            <NexoraBrand size="md" />
            <p className="text-xs sm:text-sm text-slate-600 max-w-sm leading-relaxed">
              {t(
                "Nexora AI হলো অফিসিয়াল Anthropic Claude (Pro ও Max) এবং Google Gemini সাবস্ক্রিপশনের বিশ্বস্ত প্ল্যাটফর্ম — দ্রুত ডেলিভারি ও ফুল ওয়ারেন্টি সহ।",
                "Nexora AI is your trusted partner for official Anthropic Claude (Pro & Max) and Google Gemini AI subscriptions with fast local activation."
              )}
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-emerald-700 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>AI Tools • Digital Products • Smart Solutions • Trusted Partner</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              {t("কুইক লিংকস", "Quick Links")}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 font-medium">
              <li>
                <Link href="/products/claude-ai" className="hover:text-blue-600 transition-colors">
                  {t("Claude Pro ও Max বিস্তারিত", "Claude Pro & Max Details")}
                </Link>
              </li>
              <li>
                <Link href="/products/gemini-ai" className="hover:text-blue-600 transition-colors">
                  {t("Google Gemini 4 বিস্তারিত", "Google Gemini 4 Details")}
                </Link>
              </li>
              <li>
                <a href="/#delivery-flow" className="hover:text-blue-600 transition-colors">
                  {t("WhatsApp ডেলিভারি প্রসেস", "WhatsApp Delivery Process")}
                </a>
              </li>
              <li>
                <a href="/#track-order" className="hover:text-blue-600 transition-colors">
                  {t("অর্ডার ট্র্যাক করুন", "Track Your Order")}
                </a>
              </li>
            </ul>
          </div>

          {/* Support & Payment */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              {t("সাপোর্ট ও পেমেন্ট", "24/7 Support & Payment")}
            </h4>
            <div className="space-y-2 text-xs sm:text-sm text-slate-600 font-medium">
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:text-emerald-700 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>WhatsApp Live Support</span>
              </a>
              <a
                href="mailto:support@nexora.ai"
                className="flex items-center gap-2 hover:text-blue-600 transition-colors"
              >
                <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                <span>support@nexora.ai</span>
              </a>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {(["bkash", "nagad"] as const).map((pm) => (
                <span
                  key={pm}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 inline-flex items-center"
                >
                  <PaymentBrandLogo method={pm} size="sm" />
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Admin Link */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Nexora AI. All rights reserved.</p>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-blue-600 font-semibold transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Admin Login</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
