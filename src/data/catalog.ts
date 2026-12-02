export type PaymentMethodId = "bkash" | "nagad";

export type OrderStatus = "pending" | "processing" | "completed" | "cancelled";

export type AccountMode = "official-pro" | "owner" | "shared" | "readymade";

export interface ModelPlan {
  id: string;
  accountMode: AccountMode;
  modeTagEn: string;
  modeTagBn: string;
  tierBadgeEn: string;
  tierBadgeBn: string;
  labelEn: string;
  labelBn: string;
  durationEn: string;
  durationBn: string;
  price: number;
  regularPrice: number;
  popular?: boolean;
  deliveryNoteEn: string;
  deliveryNoteBn: string;
  highlightsEn: string[];
  highlightsBn: string[];
}

export interface ProductSpecItem {
  labelEn: string;
  labelBn: string;
  valueEn: string;
  valueBn: string;
}

export interface FlagshipProduct {
  id: "claude-ai" | "gemini-ai";
  brand: "Anthropic" | "Google";
  nameEn: string;
  nameBn: string;
  subtitleEn: string;
  subtitleBn: string;
  longDescEn: string;
  longDescBn: string;
  deliveryEn: string;
  deliveryBn: string;
  warrantyEn: string;
  warrantyBn: string;
  themeKey: "claude" | "gemini";
  modelsIncluded: string[];
  specs: ProductSpecItem[];
  plans: ModelPlan[];
}

export interface OrderItemRecord {
  productId: string;
  name: string;
  durationId: string;
  durationLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderRecord {
  _id: string;
  orderCode: string;
  customerName: string;
  phone: string;
  email: string;
  items: OrderItemRecord[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  totalAmount: number;
  paymentMethod: PaymentMethodId;
  senderNumber: string;
  transactionId: string;
  customerNote?: string;
  status: OrderStatus;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export const FLAGSHIP_PRODUCTS: FlagshipProduct[] = [
  {
    id: "claude-ai",
    brand: "Anthropic",
    nameEn: "Claude Pro & Max Subscription",
    nameBn: "Claude Pro ও Max সাবস্ক্রিপশন",
    subtitleEn:
      "Official Anthropic Claude subscriptions — choose between Claude Pro (1×) and Claude Max (5× capacity + API credits), delivered on WhatsApp within 24 hours.",
    subtitleBn:
      "অফিসিয়াল Anthropic Claude সাবস্ক্রিপশন — বেছে নিন Claude Pro (1×) অথবা Claude Max (5× ক্যাপাসিটি + API ক্রেডিট)। ২৪ ঘণ্টার মধ্যে WhatsApp-এ ডেলিভারি।",
    longDescEn:
      "Get reliable access to Anthropic's official Claude Pro or high-capacity Claude Max subscription without an international card. Both include Projects, Artifacts, Web Search, Memory, and Claude Code — verified and delivered directly to your WhatsApp within 24 hours.",
    longDescBn:
      "কোনো ডলার কার্ড ছাড়াই নিন অফিসিয়াল Claude Pro অথবা হেভি ইউজেজের জন্য Claude Max সাবস্ক্রিপশন। উভয় প্ল্যানেই থাকছে Projects, Artifacts, Web Search, Memory এবং Claude Code সুবিধা — অর্ডারের ২৪ ঘণ্টার মধ্যে সরাসরি আপনার WhatsApp-এ ডেলিভারি।",
    deliveryEn: "WhatsApp Delivery Within 24 Hours",
    deliveryBn: "২৪ ঘণ্টার মধ্যে WhatsApp ডেলিভারি",
    warrantyEn: "Full-Term Replacement Warranty",
    warrantyBn: "ফুল মেয়াদ রিপ্লেসমেন্ট ওয়ারেন্টি",
    themeKey: "claude",
    modelsIncluded: [
      "Claude Pro (1× Baseline + Claude Code)",
      "Claude Max (5× Usage + $100 API Credits)",
    ],
    specs: [
      {
        labelEn: "Available Plans",
        labelBn: "উপলব্ধ সার্ভিস",
        valueEn: "Claude Pro (1×) & Claude Max (5×)",
        valueBn: "Claude Pro (1×) এবং Claude Max (5×)",
      },
      {
        labelEn: "Included Tools",
        labelBn: "অন্তর্ভুক্ত সুবিধা",
        valueEn: "Projects, Artifacts, Memory, Web Search & Claude Code",
        valueBn: "Projects, Artifacts, Memory, Web Search ও Claude Code",
      },
      {
        labelEn: "Usage Windows",
        labelBn: "ইউজেজ লিমিট",
        valueEn: "5-Hour Rolling & Weekly Quotas (5× on Max)",
        valueBn: "৫-ঘণ্টা ও সাপ্তাহিক কোটা (Max-এ ৫ গুণ বেশি)",
      },
      {
        labelEn: "Delivery Channel",
        labelBn: "ডেলিভারি মাধ্যম",
        valueEn: "Direct to Your WhatsApp (Within 24 Hours)",
        valueBn: "সরাসরি আপনার WhatsApp-এ (২৪ ঘণ্টার মধ্যে)",
      },
    ],
    plans: [
      {
        id: "claude-pro-1m",
        accountMode: "official-pro",
        modeTagEn: "Claude Pro",
        modeTagBn: "Claude Pro",
        tierBadgeEn: "Claude Pro",
        tierBadgeBn: "Claude Pro",
        labelEn: "Claude Pro Subscription — 1 Month",
        labelBn: "Claude Pro সাবস্ক্রিপশন — ১ মাস",
        durationEn: "1 Month • Official Pro Plan",
        durationBn: "১ মাস • অফিসিয়াল Pro প্ল্যান",
        price: 550,
        regularPrice: 950,
        popular: true,
        deliveryNoteEn:
          "Subscription login & setup details are sent to your WhatsApp within 24 hours.",
        deliveryNoteBn:
          "অর্ডার ভেরিফাই করে ২৪ ঘণ্টার মধ্যে আপনার WhatsApp নাম্বারে সাবস্ক্রিপশন তথ্য পাঠানো হবে।",
        highlightsEn: [
          "Official Claude Pro across Web, Desktop, iOS & Android",
          "Projects, live Artifacts, Web Search & persistent Memory",
          "Claude Code terminal developer agent included out of the box",
          "Baseline 5-hour & weekly quotas + full 30-day warranty",
        ],
        highlightsBn: [
          "Web, Desktop, iOS ও Android-এ অফিসিয়াল Claude Pro অ্যাক্সেস",
          "Projects, লাইভ Artifacts, Web Search এবং Memory সুবিধা",
          "ডেভেলপারদের জন্য Claude Code টার্মিনাল এজেন্ট অন্তর্ভুক্ত",
          "স্ট্যান্ডার্ড সেশন কোটা ও ৩০ দিনের ফুল রিপ্লেসমেন্ট ওয়ারেন্টি",
        ],
      },
      {
        id: "claude-max-1m",
        accountMode: "official-pro",
        modeTagEn: "Claude Max",
        modeTagBn: "Claude Max",
        tierBadgeEn: "Claude Max",
        tierBadgeBn: "Claude Max",
        labelEn: "Claude Max Subscription — 1 Month",
        labelBn: "Claude Max সাবস্ক্রিপশন — ১ মাস",
        durationEn: "1 Month • 5× Pro Capacity + API Credits",
        durationBn: "১ মাস • Pro-এর ৫ গুণ ক্ষমতা + API ক্রেডিট",
        price: 2490,
        regularPrice: 3900,
        deliveryNoteEn:
          "Verified Claude Max subscription details sent to your WhatsApp within 24 hours.",
        deliveryNoteBn:
          "ভেরিফিকেশনের পর ২৪ ঘণ্টার মধ্যে আপনার WhatsApp-এ Claude Max তথ্য পাঠানো হবে।",
        highlightsEn: [
          "5× higher usage multiplier than Claude Pro across all windows",
          "Includes $100/mo in Claude Platform API credits (Agent SDK/Console)",
          "Built for nonstop Claude Code CLI software engineering",
          "Priority traffic handling during peak hours + 30-day warranty",
        ],
        highlightsBn: [
          "Claude Pro-এর চেয়ে ৫ গুণ বেশি মেসেজ ও কোডিং ক্যাপাসিটি",
          "Claude Platform API ক্রেডিট ($100/মাস) ও Agent SDK সাপোর্ট",
          "নন-স্টপ Claude Code CLI ইঞ্জিনিয়ারিংয়ের জন্য সেরা সলিউশন",
          "পিক আওয়ারে প্রায়োরিটি স্পিড ও ৩০ দিনের ফুল ওয়ারেন্টি",
        ],
      },
    ],
  },
  {
    id: "gemini-ai",
    brand: "Google",
    nameEn: "Google Gemini AI Models",
    nameBn: "Google Gemini AI মডেলস",
    subtitleEn:
      "Access Gemini 4 Carbon, Hydrogen, Neon & Argon + 5 TB Google One storage, Google Flow & Gemini Notebook — choose 12M Owner, 18M Shared, or 24M Readymade.",
    subtitleBn:
      "সর্বাধুনিক Gemini 4 Carbon, Hydrogen, Neon ও Argon সাথে 5 TB ক্লাউড স্টোরেজ, Google Flow ও Gemini Notebook — বেছে নিন ১২ মাস (Owner), ১৮ মাস (Shared) বা ২৪ মাস (Readymade)।",
    longDescEn:
      "Unlock Google DeepMind's latest Gemini 4 lineup (Carbon, Hydrogen, Neon, Argon) integrated across Gmail, Docs, Sheets & Google Vids, plus 5 TB Google One cloud storage (with private family sharing), Gemini Notebook, Google Flow AI video creation, and YouTube Premium Lite perks. Select your preferred duration & account mode with WhatsApp delivery within 24 hours.",
    longDescBn:
      "Google DeepMind-এর সর্বশেষ Gemini 4 মডেল (Carbon, Hydrogen, Neon, Argon) এখন Gmail, Docs, Sheets ও Google Vids-এর সাথে ইন্টিগ্রেটেড। সাথে পাচ্ছেন 5 TB Google One স্টোরেজ, Gemini Notebook, Google Flow AI ভিডিও জেনারেশন এবং YouTube Premium Lite সুবিধা। ১২, ১৮ বা ২৪ মাসের প্ল্যান নিন ২৪ ঘণ্টার মধ্যে WhatsApp ডেলিভারিতে।",
    deliveryEn: "WhatsApp Delivery Within 24 Hours",
    deliveryBn: "২৪ ঘণ্টার মধ্যে WhatsApp ডেলিভারি",
    warrantyEn: "Full 12–24 Month Warranty",
    warrantyBn: "সম্পূর্ণ মেয়াদ জুড়ে গ্যারান্টি",
    themeKey: "gemini",
    modelsIncluded: [
      "Gemini 4 Carbon (Premier Reasoning)",
      "Gemini 4 Hydrogen (Agentic Coding)",
      "Gemini 4 Neon & Argon + Google Flow",
      "Gemini Notebook, Workspace AI & 5 TB Storage",
    ],
    specs: [
      {
        labelEn: "Latest Models",
        labelBn: "সর্বশেষ মডেল",
        valueEn: "Gemini 4 Carbon, Hydrogen, Neon & Argon",
        valueBn: "Gemini 4 Carbon, Hydrogen, Neon ও Argon",
      },
      {
        labelEn: "Account Options",
        labelBn: "অ্যাকাউন্ট ভ্যারিয়েন্ট",
        valueEn: "12M Owner (Your Gmail) • 18M Shared • 24M Readymade",
        valueBn: "১২ মাস Owner (নিজের জিমেইল) • ১৮ মাস Shared • ২৪ মাস Readymade",
      },
      {
        labelEn: "Storage & Perks",
        labelBn: "স্টোরেজ ও সুবিধা",
        valueEn: "5 TB Google One, Flow Video, Docs/Gmail/Vids & YT Lite",
        valueBn: "5 TB Google One, Flow ভিডিও, Docs/Gmail/Vids ও YT Lite",
      },
      {
        labelEn: "Delivery Channel",
        labelBn: "ডেলিভারি মাধ্যম",
        valueEn: "Direct to Your WhatsApp (Within 24 Hours)",
        valueBn: "সরাসরি আপনার WhatsApp-এ (২৪ ঘণ্টার মধ্যে)",
      },
    ],
    plans: [
      {
        id: "gemini-12m-owner",
        accountMode: "owner",
        modeTagEn: "Owner Account",
        modeTagBn: "নিজের অ্যাকাউন্ট",
        tierBadgeEn: "12 Months • Owner Account",
        tierBadgeBn: "১২ মাস • Owner Account",
        labelEn: "Gemini AI Models — 12 Months (Owner Account)",
        labelBn: "Gemini AI — ১২ মাস (Owner Account / নিজের জিমেইল)",
        durationEn: "12 Months • Activated on Your Own Gmail",
        durationBn: "১২ মাস • আপনার নিজের জিমেইলে অ্যাক্টিভ হবে",
        price: 1890,
        regularPrice: 4200,
        popular: true,
        deliveryNoteEn:
          "Activated directly on your own Gmail and confirmed on your WhatsApp within 24 hours.",
        deliveryNoteBn:
          "আপনার নিজস্ব Gmail-এ অ্যাক্টিভেশন সম্পন্ন করে ২৪ ঘণ্টার মধ্যে WhatsApp-এ কনফার্মেশন পাঠানো হবে।",
        highlightsEn: [
          "Activated directly on YOUR personal Gmail (Owner Account)",
          "Gemini 4 Carbon, Hydrogen, Neon & Argon + Gemini Notebook",
          "5 TB Google One storage (Drive, Photos, Gmail) + AI in Docs/Vids",
          "Google Flow video AI, YouTube Premium Lite & full privacy",
        ],
        highlightsBn: [
          "সরাসরি আপনার নিজের পার্সোনাল Gmail অ্যাকাউন্টে অ্যাক্টিভ হবে",
          "Gemini 4 Carbon, Hydrogen, Neon ও Argon + Gemini Notebook",
          "পূর্ণ ১২ মাসের জন্য 5 TB Google One স্টোরেজ ও Docs/Vids AI",
          "Google Flow ভিডিও AI, YT Premium Lite ও ব্যক্তিগত ফাইল নিরাপত্তা",
        ],
      },
      {
        id: "gemini-18m-shared",
        accountMode: "shared",
        modeTagEn: "Shared Account",
        modeTagBn: "শেয়ার্ড অ্যাকাউন্ট",
        tierBadgeEn: "18 Months • Shared Account",
        tierBadgeBn: "১৮ মাস • Shared Account",
        labelEn: "Gemini AI Models — 18 Months (Shared Account)",
        labelBn: "Gemini AI — ১৮ মাস (Shared Account / শেয়ার্ড)",
        durationEn: "18 Months • Budget Shared Access",
        durationBn: "১৮ মাস • সাশ্রয়ী শেয়ার্ড অ্যাক্সেস",
        price: 1390,
        regularPrice: 3200,
        deliveryNoteEn:
          "Verified shared account credentials sent directly to your WhatsApp within 24 hours.",
        deliveryNoteBn:
          "অর্ডার কনফার্ম হলে ২৪ ঘণ্টার মধ্যে আপনার WhatsApp নাম্বারে লগইন ডিটেইলস পাঠানো হবে।",
        highlightsEn: [
          "18 continuous months of premium Gemini 4 model access",
          "Most affordable long-term plan via managed Shared Account",
          "Includes Gemini 4 Carbon, Hydrogen, Neon, Argon & Flow",
          "Login details & usage guide sent straight to WhatsApp",
        ],
        highlightsBn: [
          "একটানা ১৮ মাসের প্রিমিয়াম Gemini 4 মডেলস অ্যাক্সেস",
          "সবচেয়ে সাশ্রয়ী মূল্যে ভেরিফায়েড Shared Account সুবিধা",
          "Gemini 4 Carbon, Hydrogen, Neon, Argon ও Google Flow সুবিধা",
          "সরাসরি WhatsApp-এ সম্পূর্ণ লগইন ডিটেইলস ও গাইডলাইন ডেলিভারি",
        ],
      },
      {
        id: "gemini-24m-readymade",
        accountMode: "readymade",
        modeTagEn: "Readymade Account",
        modeTagBn: "রেডিমেড অ্যাকাউন্ট",
        tierBadgeEn: "24 Months • Readymade Account",
        tierBadgeBn: "২৪ মাস • Readymade Account",
        labelEn: "Gemini AI Models — 24 Months (Readymade Account)",
        labelBn: "Gemini AI — ২৪ মাস (Readymade Account / রেডিমেড)",
        durationEn: "24 Months (2 Years) • Pre-Activated Account",
        durationBn: "২৪ মাস (২ বছর) • প্রি-অ্যাক্টিভেটেড রেডিমেড অ্যাকাউন্ট",
        price: 2590,
        regularPrice: 5800,
        deliveryNoteEn:
          "Ready-to-use dedicated account (Email + Password) sent to your WhatsApp within 24 hours.",
        deliveryNoteBn:
          "প্রস্তুতকৃত অ্যাকাউন্ট (ইমেইল ও পাসওয়ার্ড) ২৪ ঘণ্টার মধ্যে সরাসরি WhatsApp-এ পাঠানো হবে।",
        highlightsEn: [
          "Full 24 Months (2 Years) pre-activated Readymade Account",
          "Dedicated ready-to-login Gmail + Password sent on WhatsApp",
          "Zero setup needed — Gemini 4 Carbon, Hydrogen & 5 TB ready",
          "Includes Google Flow, Gemini Notebook & full 2-year warranty",
        ],
        highlightsBn: [
          "পূর্ণ ২৪ মাস (২ বছর) মেয়াদের প্রি-অ্যাক্টিভেটেড Readymade Account",
          "আলাদা সেটআপের ঝামেলা নেই — রেডি ইমেইল ও পাসওয়ার্ড WhatsApp-এ পাবেন",
          "সাথে সাথেই লগইন করে Gemini 4 Carbon ও 5 TB স্টোরেজ ব্যবহার করুন",
          "Google Flow, Gemini Notebook ও ২ বছরের ফুল ওয়ারেন্টি",
        ],
      },
    ],
  },
];

export function resolveCatalogUnitPrice(
  productId: string,
  durationId: string
): { name: string; durationLabel: string; unitPrice: number } | null {
  const product = FLAGSHIP_PRODUCTS.find((p) => p.id === productId);
  if (!product) return null;

  const plan = product.plans.find((pl) => pl.id === durationId) ?? product.plans[0];
  return {
    name: product.nameEn,
    durationLabel: plan.labelEn,
    unitPrice: plan.price,
  };
}
