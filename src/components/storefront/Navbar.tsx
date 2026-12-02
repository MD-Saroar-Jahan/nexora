"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ArrowRight,
  Home,
  Globe,
} from "lucide-react";
import { NexoraBrand } from "@/components/ui/NexoraBrand";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

interface NavbarProps {
  onJumpToOrder: () => void;
}

type NavSectionKey =
  | "home"
  | "tools"
  | "compare"
  | "delivery-flow"
  | "track-order"
  | "faq";

const SECTION_IDS: Exclude<NavSectionKey, "home">[] = [
  "tools",
  "compare",
  "delivery-flow",
  "track-order",
  "faq",
];

export function Navbar({ onJumpToOrder }: NavbarProps) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSectionKey>(
    isHomePage ? "home" : "tools"
  );
  const { lang, setLang, t } = useLanguage();

  // Scroll-spy to highlight whichever section is currently in view
  const updateActiveOnScroll = useCallback(() => {
    if (!isHomePage) return;

    if (window.scrollY < 160) {
      setActiveSection("home");
      return;
    }

    const triggerLine = 150;
    let current: NavSectionKey = "home";

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= triggerLine) {
        current = id;
      }
    }

    // Also handle reaching near the very bottom of the page
    if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 80
    ) {
      current = "faq";
    }

    setActiveSection(current);
  }, [isHomePage]);

  useEffect(() => {
    if (!isHomePage) {
      if (pathname.startsWith("/products")) {
        setActiveSection("tools");
      }
      return;
    }

    let rafId: number | null = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        updateActiveOnScroll();
        rafId = null;
      });
    };

    // Sync initial hash or scroll position
    const hash = window.location.hash.replace("#", "") as NavSectionKey;
    if (hash && SECTION_IDS.includes(hash as Exclude<NavSectionKey, "home">)) {
      setActiveSection(hash);
    } else {
      updateActiveOnScroll();
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isHomePage, pathname, updateActiveOnScroll]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    key: NavSectionKey
  ) => {
    setMobileOpen(false);
    setActiveSection(key);

    if (!isHomePage) {
      // Allow Link / anchor navigation back to home or section
      return;
    }

    e.preventDefault();
    if (key === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.history.replaceState(null, "", "/");
      return;
    }

    const target = document.getElementById(key);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `/#${key}`);
    }
  };

  const navItems: {
    key: NavSectionKey;
    href: string;
    label: string;
    isHome?: boolean;
  }[] = [
    { key: "home", href: "/", label: t("হোম", "Home"), isHome: true },
    { key: "tools", href: "/#tools", label: t("প্যাকেজ ও প্রাইস", "Plans & Pricing") },
    { key: "compare", href: "/#compare", label: t("অ্যাকাউন্ট গাইড", "Account Types") },
    {
      key: "delivery-flow",
      href: "/#delivery-flow",
      label: t("ডেলিভারি প্রসেস", "WhatsApp Delivery"),
    },
    { key: "track-order", href: "/#track-order", label: t("অর্ডার ট্র্যাক", "Track Order") },
    { key: "faq", href: "/#faq", label: t("প্রশ্নোত্তর", "FAQ") },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/92 backdrop-blur-md border-b border-slate-200/80 shadow-[0_2px_16px_-8px_rgba(15,23,42,0.06)]">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-14 sm:h-[70px] flex items-center justify-between gap-2">
        <Link
          href="/"
          onClick={(e) => handleNavClick(e, "home")}
          className="focus:outline-none shrink-0"
        >
          <NexoraBrand size="md" />
        </Link>

        {/* Desktop Nav Links with Live Active Section Highlight */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = activeSection === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.key)}
                className={cn(
                  "px-3.5 py-2 rounded-xl text-sm inline-flex items-center gap-1.5 transition-all duration-150",
                  isActive
                    ? "font-bold text-blue-700 bg-blue-50/90 border border-blue-200/80 shadow-[0_1px_6px_-2px_rgba(37,99,235,0.18)]"
                    : "font-semibold text-slate-600 border border-transparent hover:text-slate-950 hover:bg-slate-100/80"
                )}
              >
                {item.isHome && (
                  <Home
                    className={cn(
                      "w-3.5 h-3.5",
                      isActive ? "text-blue-700" : "text-slate-500"
                    )}
                  />
                )}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Segmented Bangla / English Toggle */}
          <div
            role="group"
            aria-label="Language Switcher"
            className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200/90 text-xs font-bold"
          >
            <button
              type="button"
              onClick={() => setLang("bn")}
              className={cn(
                "px-2 sm:px-2.5 py-1 rounded-md transition-all",
                lang === "bn"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              বাং
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={cn(
                "px-2 sm:px-2.5 py-1 rounded-md transition-all",
                lang === "en"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={onJumpToOrder}
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-lg nexora-btn-primary text-xs sm:text-sm font-semibold"
          >
            <span>{t("অর্ডার করুন", "Order Now")}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200/80 bg-white px-4 pt-3 pb-5 space-y-2.5 animate-fade-in">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const isActive = activeSection === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.key)}
                  className={cn(
                    "px-3 py-2.5 rounded-xl border text-sm inline-flex items-center gap-1.5 transition-colors",
                    isActive
                      ? "bg-blue-50 border-blue-200 text-blue-700 font-bold"
                      : "bg-slate-50 hover:bg-blue-50/70 border-slate-200/80 font-semibold text-slate-800"
                  )}
                >
                  {item.isHome && (
                    <Home
                      className={cn(
                        "w-3.5 h-3.5",
                        isActive ? "text-blue-700" : "text-slate-500"
                      )}
                    />
                  )}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
          <div className="flex items-center justify-between pt-1 px-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-blue-600" />
              {t("ভাষা: বাংলা", "Language: English")}
            </span>
            <button
              type="button"
              onClick={() => setLang(lang === "bn" ? "en" : "bn")}
              className="text-blue-600 font-bold"
            >
              {t("Switch to English", "বাংলায় দেখুন")}
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onJumpToOrder();
            }}
            className="w-full h-10 rounded-xl nexora-btn-primary text-sm font-semibold flex items-center justify-center gap-2"
          >
            <span>{t("এখনই অর্ডার করুন", "Proceed to Order")}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </header>
  );
}
