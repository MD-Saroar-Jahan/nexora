"use client";

import React, { useState } from "react";
import {
  Minus,
  Plus,
  Trash2,
  Copy,
  Check,
  ShieldCheck,
  Send,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  PlusCircle,
} from "lucide-react";
import {
  FLAGSHIP_PRODUCTS,
  type OrderRecord,
  type PaymentMethodId,
} from "@/data/catalog";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { PaymentBrandLogo } from "@/components/ui/PaymentBrandLogo";
import { RevealSection } from "@/components/ui/RevealSection";
import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

export interface CartSelectionItem {
  key: string;
  productId: string;
  name: string;
  durationId: string;
  durationLabel: string;
  unitPrice: number;
  quantity: number;
}

interface OrderCheckoutSectionProps {
  items: CartSelectionItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onAddQuickTool: (productId: string, durationId: string) => void;
  onClearCart: () => void;
}

const PAYMENT_METHODS: {
  id: PaymentMethodId;
  label: string;
  activeStyle: string;
  dotColor: string;
  envNumber: string;
  instructionBn: string;
  instructionEn: string;
}[] = [
    {
      id: "bkash",
      label: "bKash",
      activeStyle: "border-pink-500 bg-pink-50/70 text-pink-800 ring-1 ring-pink-500/20",
      dotColor: "bg-pink-600",
      envNumber: process.env.NEXT_PUBLIC_BKASH_NUMBER || "01700-000000",
      instructionBn: "বিকাশ অ্যাপ থেকে উপরের নাম্বারে 'Send Money' করে নিচে TrxID দিন।",
      instructionEn: "Use 'Send Money' from your bKash app to the number above and enter the TrxID below.",
    },
    {
      id: "nagad",
      label: "Nagad",
      activeStyle: "border-orange-500 bg-orange-50/70 text-orange-800 ring-1 ring-orange-500/20",
      dotColor: "bg-orange-600",
      envNumber: process.env.NEXT_PUBLIC_NAGAD_NUMBER || "01800-000000",
      instructionBn: "নগদ অ্যাপ থেকে উপরের নাম্বারে 'Send Money' করে নিচে TrxID দিন।",
      instructionEn: "Use 'Send Money' from your Nagad app to the number above and enter the TrxID below.",
    },
  ];

const QUICK_PLAN_OPTIONS = FLAGSHIP_PRODUCTS.flatMap((prod) =>
  prod.plans.map((pl) => ({
    value: `${prod.id}__${pl.id}`,
    productId: prod.id,
    durationId: pl.id,
    labelEn: pl.labelEn,
    labelBn: pl.labelBn,
  }))
);

export function OrderCheckoutSection({
  items,
  onUpdateQty,
  onRemoveItem,
  onAddQuickTool,
  onClearCart,
}: OrderCheckoutSectionProps) {
  const { formatNumber } = useCurrency();
  const { lang, t } = useLanguage();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("bkash");
  const [senderNumber, setSenderNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [customerNote, setCustomerNote] = useState("");

  const [copiedNumber, setCopiedNumber] = useState(false);
  const [copiedOrderCode, setCopiedOrderCode] = useState(false);
  const [quickPickValue, setQuickPickValue] = useState<string>(
    QUICK_PLAN_OPTIONS[0].value
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<OrderRecord | null>(null);

  const activePayment =
    PAYMENT_METHODS.find((m) => m.id === paymentMethod) ?? PAYMENT_METHODS[0];

  const hasOwnerPlan = items.some((it) => it.durationId === "gemini-12m-owner");
  const payableTotal = items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);

  const handleCopyMerchantNumber = async () => {
    try {
      await navigator.clipboard.writeText(activePayment.envNumber);
      setCopiedNumber(true);
      setTimeout(() => setCopiedNumber(false), 1800);
    } catch {
      // Ignore
    }
  };

  const handleQuickSelectorAdd = () => {
    const picked = QUICK_PLAN_OPTIONS.find((opt) => opt.value === quickPickValue);
    if (picked) {
      onAddQuickTool(picked.productId, picked.durationId);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (items.length === 0) {
      setErrorMsg(
        t(
          "অনুগ্রহ করে অন্তত একটি Claude বা Gemini প্ল্যান সিলেক্ট করুন।",
          "Please select at least one Claude or Gemini plan before submitting."
        )
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          paymentMethod,
          senderNumber,
          transactionId: transactionId.trim().toUpperCase(),
          customerNote,
          items: items.map((it) => ({
            productId: it.productId,
            durationId: it.durationId,
            quantity: it.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error ||
          t(
            "অর্ডার সাবমিট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
            "Could not submit order. Please try again."
          )
        );
        return;
      }

      setSubmittedOrder(data.order);
      onClearCart();
      setCustomerName("");
      setPhone("");
      setEmail("");
      setSenderNumber("");
      setTransactionId("");
      setCustomerNote("");
    } catch {
      setErrorMsg(
        t(
          "নেটওয়ার্ক সমস্যা হয়েছে। ইন্টারনেট সংযোগ চেক করুন।",
          "Network error. Please check your internet connection."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappNumber =
    (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "8801700000000").replace(/\D/g, "");

  return (
    <section id="order-section" className="py-9 sm:py-16 lg:py-20 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6">
        <RevealSection direction="up" className="max-w-2xl mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-xs font-bold uppercase tracking-wider text-blue-700">
            <Sparkles className="w-3.5 h-3.5" />
            {t("সরাসরি অর্ডার সাবমিট", "Direct Order Form")}
          </span>
          <h2 className="mt-2.5 text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900">
            {t("আপনার অর্ডার ", "Submit Your ")}{" "}
            <span className="nexora-gradient-text">
              {t("সাবমিট করুন", "Subscription Order")}
            </span>
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            {t(
              "অর্ডার সাবমিট করার পর আমরা আপনার অর্ডার রিসিভ করবো এবং ২৪ ঘণ্টার মধ্যে সরাসরি আপনার WhatsApp নাম্বারে সাবস্ক্রিপশন ডিটেইলস পাঠিয়ে দেবো।",
              "Once you submit below, we receive your order immediately and send your full subscription details straight to your WhatsApp within 24 hours."
            )}
          </p>
        </RevealSection>

        {/* Order Confirmation Receipt */}
        {submittedOrder ? (
          <div className="max-w-2xl mx-auto rounded-3xl bg-white border border-emerald-200 p-6 sm:p-8 shadow-[0_20px_50px_-18px_rgba(16,185,129,0.18)] animate-fade-in">
            <div className="flex items-center gap-3.5 pb-5 border-b border-slate-200/80">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {t(
                    "ধন্যবাদ! আমরা আপনার অর্ডার রিসিভ করেছি",
                    "Order Received! Preparing WhatsApp Delivery"
                  )}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  {t(
                    `TrxID ভেরিফাই করে ২৪ ঘণ্টার মধ্যে আপনার WhatsApp (${submittedOrder.phone})-এ সাবস্ক্রিপশন তথ্য পাঠিয়ে দেওয়া হবে।`,
                    `After verifying your TrxID, we will send your subscription details straight to your WhatsApp (${submittedOrder.phone}) within 24 hours.`
                  )}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">
                    Order Tracking ID
                  </div>
                  <div className="font-mono font-extrabold text-base text-blue-700 mt-0.5">
                    {submittedOrder.orderCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(submittedOrder.orderCode);
                    setCopiedOrderCode(true);
                    setTimeout(() => setCopiedOrderCode(false), 1800);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1"
                >
                  {copiedOrderCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </>
                  )}
                </button>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-3.5">
                <div className="text-[11px] font-semibold text-slate-500">
                  Payment & TrxID
                </div>
                <div className="font-bold text-slate-900 uppercase mt-0.5 flex items-center justify-between">
                  <span>{submittedOrder.paymentMethod}</span>
                  <span className="font-mono text-xs text-slate-600">
                    {submittedOrder.transactionId}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-slate-50/80 border border-slate-200/90 p-4 space-y-2">
              {submittedOrder.items.map((it, idx) => (
                <div
                  key={`${it.productId}_${idx}`}
                  className="flex items-center justify-between text-xs sm:text-sm"
                >
                  <span className="text-slate-700">
                    <strong className="text-slate-900">{it.durationLabel}</strong>{" "}
                    <span className="text-blue-600 font-bold tabular-nums">
                      ×{it.quantity}
                    </span>
                  </span>
                  <span className="ml-auto shrink-0 text-right font-bold text-slate-900 tabular-nums inline-flex items-baseline gap-0.5">
                    <CurrencyIcon size={11} className="text-blue-600" />
                    {formatNumber(it.lineTotal)}
                  </span>
                </div>
              ))}
              <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between font-extrabold text-slate-900">
                <span>{t("সর্বমোট পরিশোধিত", "Total Paid")}</span>
                <span className="tabular-nums text-blue-700 inline-flex items-baseline gap-0.5 text-base">
                  <CurrencyIcon size={13} />
                  {formatNumber(submittedOrder.totalAmount)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                  `Hello Nexora AI! My Order ID is ${submittedOrder.orderCode} (TrxID: ${submittedOrder.transactionId}). Please verify & send my subscription to this WhatsApp.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 min-w-[200px] h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {t("WhatsApp-এ দ্রুত জানান", "Ping Us on WhatsApp")}
                </span>
              </a>
              <button
                type="button"
                onClick={() => setSubmittedOrder(null)}
                className="h-11 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-bold text-slate-700 transition-colors"
              >
                {t("নতুন অর্ডার করুন", "Place Another Order")}
              </button>
            </div>
          </div>
        ) : (
          <RevealSection direction="up">
          <div className="flex flex-col-reverse lg:flex-row gap-5 lg:gap-7 items-start">
            {/* Left Column (Below Summary on Mobile): Customer & Payment Form */}
            <form
              onSubmit={handleSubmit}
              className="w-full flex-1 rounded-2xl sm:rounded-3xl nexora-surface p-4 sm:p-7 space-y-5 sm:space-y-6"
            >
              {/* Step 1: Customer Info & WhatsApp */}
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2.5 mb-4">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold inline-flex items-center justify-center tabular-nums">
                    1
                  </span>
                  <span>
                    {t("কাস্টমার ও WhatsApp তথ্য", "Customer & WhatsApp Details")}
                  </span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t("আপনার নাম", "Full Name")}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t("যেমন: তানভীর আহমেদ", "e.g. Tanvir Ahmed")}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50/80 border border-slate-200 focus:bg-white focus:border-blue-600 focus:outline-none text-sm text-slate-900 placeholder:text-slate-400 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t(
                        "WhatsApp নাম্বার (এখানে ডেলিভারি পাঠানো হবে)",
                        "WhatsApp Number (Delivery Sent Here)"
                      )}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50/80 border border-slate-200 focus:bg-white focus:border-blue-600 focus:outline-none text-sm text-slate-900 tabular-nums placeholder:text-slate-400 transition-colors"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {hasOwnerPlan
                        ? t(
                          "আপনার নিজস্ব Gmail এড্রেস (১২ মাস Owner Account অ্যাক্টিভেশনের জন্য)",
                          "Your Personal Gmail Address (For 12M Owner Account Activation)"
                        )
                        : t(
                          "ইমেইল এড্রেস (রিসিট ও Owner অ্যাক্টিভেশনের জন্য)",
                          "Email Address (For Receipt & Account Setup)"
                        )}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="yourname@gmail.com"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50/80 border border-slate-200 focus:bg-white focus:border-blue-600 focus:outline-none text-sm text-slate-900 placeholder:text-slate-400 transition-colors"
                    />
                    <p className="mt-1.5 text-[11.5px] font-medium text-emerald-700 flex items-center gap-1.5">
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        {t(
                          "অর্ডার ভেরিফাই হলেই আপনার উপরের WhatsApp নাম্বারে সাবস্ক্রিপশন তথ্য পাঠিয়ে দেওয়া হবে।",
                          "Once verified, your complete subscription details will be sent directly to your WhatsApp number above."
                        )}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Step 2: Payment Method & TrxID */}
              <div className="pt-5 border-t border-slate-200/80">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2.5 mb-4">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold inline-flex items-center justify-center tabular-nums">
                    2
                  </span>
                  <span>
                    {t("পেমেন্ট মাধ্যম ও ভেরিফিকেশন", "Payment Method & TrxID")}
                  </span>
                </h3>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  {PAYMENT_METHODS.map((pm) => {
                    const selected = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={cn(
                          "h-14 px-3.5 rounded-2xl border transition-all flex items-center justify-between gap-2 bg-white",
                          selected
                            ? pm.activeStyle
                            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                        )}
                      >
                        <PaymentBrandLogo method={pm.id} size="lg" />
                        <span
                          className={cn(
                            "w-2.5 h-2.5 rounded-full shrink-0",
                            selected ? pm.dotColor : "bg-slate-300"
                          )}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-2xl bg-blue-50/60 border border-blue-200/90 p-4 mb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white border border-slate-200/90">
                          <PaymentBrandLogo method={activePayment.id} size="sm" />
                        </span>
                        <span>
                          {t("Personal (Send Money) নাম্বার:", "Personal (Send Money) Number:")}
                        </span>
                      </div>
                      <div className="text-lg sm:text-xl font-mono font-extrabold text-blue-700 tracking-wide tabular-nums">
                        {activePayment.envNumber}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyMerchantNumber}
                      className="h-9 px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 shadow-sm text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 transition-colors"
                    >
                      {copiedNumber ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{t("কপি হয়েছে", "Copied")}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-blue-600" />
                          <span>{t("নাম্বার কপি করুন", "Copy Number")}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    {lang === "bn"
                      ? activePayment.instructionBn
                      : activePayment.instructionEn}{" "}
                    {t("পরিশোধযোগ্য মোট পরিমাণ:", "Total Payable:")}{" "}
                    <strong className="text-slate-900 tabular-nums inline-flex items-baseline gap-0.5">
                      <CurrencyIcon size={11} className="text-blue-600" />
                      {formatNumber(payableTotal)}
                    </strong>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t("যে নাম্বার থেকে পাঠিয়েছেন (Sender)", "Sender Mobile Number")}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={senderNumber}
                      onChange={(e) => setSenderNumber(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50/80 border border-slate-200 focus:bg-white focus:border-blue-600 focus:outline-none text-sm text-slate-900 tabular-nums placeholder:text-slate-400 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Transaction ID (TrxID) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value.toUpperCase())}
                      placeholder={t("যেমন: BKC84X92QL", "e.g. BKC84X92QL")}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50/80 border border-slate-200 focus:bg-white focus:border-blue-600 focus:outline-none text-sm font-mono uppercase font-bold text-blue-800 placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:text-slate-400 transition-colors"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t("অতিরিক্ত নোট (ঐচ্ছিক)", "Order Note (Optional)")}
                    </label>
                    <textarea
                      rows={2}
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                      placeholder={t(
                        "আলাদা কোনো নির্দেশনা থাকলে লিখুন...",
                        "Any optional note regarding your order..."
                      )}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200 focus:bg-white focus:border-blue-600 focus:outline-none text-sm text-slate-900 placeholder:text-slate-400 resize-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-700 font-medium flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-xl nexora-btn-primary disabled:opacity-60 text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>
                  {submitting
                    ? t("অর্ডার সাবমিট হচ্ছে...", "Submitting Order...")
                    : t("অর্ডার সাবমিট করুন ", "Submit Order & Receive on WhatsApp")}
                </span>
              </button>

              <div className="flex items-center justify-center gap-2 text-xs text-slate-500 font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {t(
                    "১০০% নিরাপদ ভেরিফিকেশন • ২৪ ঘণ্টার মধ্যে WhatsApp-এ ডেলিভারি",
                    "100% Verified Fulfillment • Delivered on WhatsApp Within 24 Hours"
                  )}
                </span>
              </div>
            </form>

            {/* Right Column (Top on Mobile): Product Select + Order Summary */}
            <aside className="w-full lg:w-[380px] xl:w-[420px] 2xl:w-[460px] shrink-0 rounded-2xl sm:rounded-3xl nexora-surface p-4 sm:p-6 lg:sticky lg:top-24">
              <div className="pb-3.5 border-b border-slate-200/80">
                <label className="block text-xs font-extrabold text-slate-900 mb-2">
                  {t("প্রোডাক্ট / প্ল্যান সিলেক্ট করুন", "Select Product & Plan")}
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={quickPickValue}
                    onChange={(e) => setQuickPickValue(e.target.value)}
                    className="flex-1 min-w-0 h-9 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
                  >
                    {QUICK_PLAN_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {lang === "bn" ? opt.labelBn : opt.labelEn}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleQuickSelectorAdd}
                    className="h-9 px-3 rounded-xl bg-blue-600 hover:bg-amber-600 text-white text-xs font-bold shrink-0 inline-flex items-center gap-1 transition-colors"
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-between pb-3 border-b border-slate-200/80">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  {t("অর্ডার সামারি", "Order Summary")}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold tabular-nums">
                  {items.reduce((s, i) => s + i.quantity, 0)}{" "}
                  {t("টি প্ল্যান", "Selected")}
                </span>
              </div>

              {/* Cart Items List — Strict Anti-Layout-Shift Pinned Alignment */}
              <div className="mt-4 space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                {items.length === 0 ? (
                  <div className="py-7 text-center text-xs text-slate-500">
                    {t(
                      "কোনো প্ল্যান সিলেক্ট করা হয়নি। উপরে 'Add' বাটনে ক্লিক করে যুক্ত করুন।",
                      "No plan selected yet. Click 'Add' above or choose a plan from the cards."
                    )}
                  </div>
                ) : (
                  items.map((item) => {
                    const lineTotal = item.unitPrice * item.quantity;
                    return (
                      <div
                        key={item.key}
                        className="rounded-2xl bg-slate-50/90 border border-slate-200/90 p-3 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] font-medium text-slate-500 truncate">
                              {item.durationLabel}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label="Remove item"
                            className="w-6 h-6 rounded-md text-slate-400 hover:bg-rose-600 hover:text-white inline-flex items-center justify-center shrink-0 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Pinned Left Quantity + Unit Price | Pinned Right Line Total */}
                        <div className="flex items-center gap-2 pt-1">
                          <div className="inline-flex items-center gap-1 shrink-0 bg-white border border-slate-200 rounded-lg p-0.5 h-7 sm:h-7.5">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              aria-label="Decrease quantity"
                              className="w-6 h-6 sm:w-6.5 sm:h-6.5 rounded-md bg-slate-100 hover:bg-amber-600 hover:text-white text-slate-700 inline-flex items-center justify-center shrink-0 transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-extrabold text-slate-900 tabular-nums shrink-0">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              aria-label="Increase quantity"
                              className="w-6 h-6 sm:w-6.5 sm:h-6.5 rounded-md bg-slate-100 hover:bg-amber-600 hover:text-white text-slate-700 inline-flex items-center justify-center shrink-0 transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-[11px] font-medium text-slate-500 tabular-nums shrink-0 inline-flex items-baseline gap-0.5">
                            <span>×</span>
                            <CurrencyIcon size={9.5} />
                            <span>{formatNumber(item.unitPrice)}</span>
                          </div>

                          <div className="ml-auto shrink-0 text-right font-extrabold text-sm text-blue-700 tabular-nums inline-flex items-baseline gap-0.5">
                            <CurrencyIcon size={11.5} className="text-blue-600" />
                            <span>{formatNumber(lineTotal)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Clean Payable Total */}
              <div className="mt-5 pt-4 border-t border-slate-200/80 space-y-2 text-xs sm:text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>{t("ডেলিভারি মাধ্যম", "Delivery Channel")}</span>
                  <span className="font-bold text-emerald-700">WhatsApp (Free)</span>
                </div>

                <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between text-base font-extrabold text-slate-900">
                  <span>{t("সর্বমোট পরিশোধযোগ্য", "Payable Total")}</span>
                  <span className="ml-auto shrink-0 text-right text-xl text-blue-700 tabular-nums inline-flex items-baseline gap-0.5">
                    <CurrencyIcon size={15} className="text-blue-600" />
                    {formatNumber(payableTotal)}
                  </span>
                </div>
              </div>
            </aside>
          </div>
          </RevealSection>
        )}
      </div>
    </section>
  );
}
