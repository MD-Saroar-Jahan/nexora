"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ShoppingBag, ArrowRight } from "lucide-react";
import {
  FLAGSHIP_PRODUCTS,
  resolveCatalogUnitPrice,
} from "@/data/catalog";
import { Navbar } from "@/components/storefront/Navbar";
import { HeroSection } from "@/components/storefront/HeroSection";
import { ToolsCatalogSection } from "@/components/storefront/ToolsCatalogSection";
import { BundlesSection } from "@/components/storefront/BundlesSection";
import { DeliveryPipelineSection } from "@/components/storefront/DeliveryPipelineSection";
import {
  OrderCheckoutSection,
  type CartSelectionItem,
} from "@/components/storefront/OrderCheckoutSection";
import { ProcessAndTrustSection } from "@/components/storefront/ProcessAndTrustSection";
import { Footer } from "@/components/storefront/Footer";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";

const CART_STORAGE_KEY = "nexora_cart_v4";

function createDefaultStarterItem(): CartSelectionItem {
  const gemini = FLAGSHIP_PRODUCTS[1];
  const defaultPlan = gemini.plans.find((p) => p.popular) ?? gemini.plans[0];
  return {
    key: `${gemini.id}__${defaultPlan.id}`,
    productId: gemini.id,
    name: gemini.nameEn,
    durationId: defaultPlan.id,
    durationLabel: defaultPlan.labelEn,
    unitPrice: defaultPlan.price,
    quantity: 1,
  };
}

export function StorefrontClient() {
  const [cart, setCart] = useState<CartSelectionItem[]>(() => [
    createDefaultStarterItem(),
  ]);
  const [hydrated, setHydrated] = useState(false);
  const { formatNumber } = useCurrency();
  const { t } = useLanguage();

  useEffect(() => {
    try {
      // Check if navigated from Product Details page with ?product=...&plan=...
      const params = new URLSearchParams(window.location.search);
      const qProduct = params.get("product");
      const qPlan = params.get("plan");

      if (qProduct && qPlan) {
        const resolved = resolveCatalogUnitPrice(qProduct, qPlan);
        if (resolved) {
          setCart([
            {
              key: `${qProduct}__${qPlan}`,
              productId: qProduct,
              name: resolved.name,
              durationId: qPlan,
              durationLabel: resolved.durationLabel,
              unitPrice: resolved.unitPrice,
              quantity: 1,
            },
          ]);
          setHydrated(true);
          setTimeout(() => {
            document
              .getElementById("order-section")
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 120);
          return;
        }
      }

      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCart(parsed);
        }
      }
    } catch {
      // Ignore storage / query error
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage error
    }
  }, [cart, hydrated]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleAddItem = useCallback(
    (productId: string, durationId: string, scrollToOrder: boolean) => {
      const resolved = resolveCatalogUnitPrice(productId, durationId);
      if (!resolved) return;

      const itemKey = `${productId}__${durationId}`;
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.key === itemKey);
        if (idx >= 0) {
          if (scrollToOrder) return prev;
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: Math.min(20, updated[idx].quantity + 1),
          };
          return updated;
        }
        return [
          ...prev,
          {
            key: itemKey,
            productId,
            name: resolved.name,
            durationId,
            durationLabel: resolved.durationLabel,
            unitPrice: resolved.unitPrice,
            quantity: 1,
          },
        ];
      });

      if (scrollToOrder) {
        setTimeout(() => scrollToSection("order-section"), 60);
      }
    },
    [scrollToSection]
  );

  const handleSelectDualCombo = useCallback(() => {
    const claudeResolved = resolveCatalogUnitPrice("claude-ai", "claude-pro-1m");
    const geminiResolved = resolveCatalogUnitPrice("gemini-ai", "gemini-12m-owner");
    if (!claudeResolved || !geminiResolved) return;

    setCart([
      {
        key: "claude-ai__claude-pro-1m",
        productId: "claude-ai",
        name: claudeResolved.name,
        durationId: "claude-pro-1m",
        durationLabel: claudeResolved.durationLabel,
        unitPrice: claudeResolved.unitPrice,
        quantity: 1,
      },
      {
        key: "gemini-ai__gemini-12m-owner",
        productId: "gemini-ai",
        name: geminiResolved.name,
        durationId: "gemini-12m-owner",
        durationLabel: geminiResolved.durationLabel,
        unitPrice: geminiResolved.unitPrice,
        quantity: 1,
      },
    ]);
    setTimeout(() => scrollToSection("order-section"), 60);
  }, [scrollToSection]);

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((it) => {
          if (it.key !== key) return it;
          const nextQty = it.quantity + delta;
          if (nextQty <= 0) return null;
          return { ...it, quantity: Math.min(20, nextQty) };
        })
        .filter((it): it is CartSelectionItem => it !== null)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((it) => it.key !== key));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const totalCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFDFF] text-slate-900">
      <Navbar
        onJumpToOrder={() => scrollToSection("order-section")}
      />

      <main className="flex-1 overflow-x-clip">
        <HeroSection
          onExploreTools={() => scrollToSection("tools")}
          onHowDeliveryWorks={() => scrollToSection("delivery-flow")}
        />

        <ToolsCatalogSection onAddItem={handleAddItem} />

        <BundlesSection onSelectDualCombo={handleSelectDualCombo} />

        <DeliveryPipelineSection
          onStartOrder={() => scrollToSection("order-section")}
        />

        <OrderCheckoutSection
          items={cart}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onAddQuickTool={(productId, durationId) =>
            handleAddItem(productId, durationId, false)
          }
          onClearCart={handleClearCart}
        />

        <ProcessAndTrustSection />
      </main>

      <Footer />

      {/* Stable Bottom-Right Floating WhatsApp Button */}
      <FloatingWhatsApp hasMobileBar={totalCount > 0} />

      {/* Mobile Sticky Quick-Checkout Bar */}
      {totalCount > 0 && (
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 p-3 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-8px_24px_-10px_rgba(15,23,42,0.1)]">
          <button
            type="button"
            onClick={() => scrollToSection("order-section")}
            className="w-full h-11 px-4 rounded-xl nexora-btn-primary text-white flex items-center justify-between text-xs font-bold"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">
                {totalCount} {t("টি প্ল্যান", "Selected")}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums text-sm">
              <span className="inline-flex items-baseline gap-0.5">
                <CurrencyIcon size={12} />
                {formatNumber(totalAmount)}
              </span>
              <span>• {t("অর্ডার করুন", "Checkout")}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
