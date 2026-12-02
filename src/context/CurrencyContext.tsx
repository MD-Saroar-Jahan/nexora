"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export type CurrencyKey = "local" | "usd";

export interface CurrencyConfig {
  key: CurrencyKey;
  label: string;
  rateFromBase: number;
  decimals: number;
}

const CURRENCY_CONFIGS: Record<CurrencyKey, CurrencyConfig> = {
  local: {
    key: "local",
    label: "Taka",
    rateFromBase: 1,
    decimals: 0,
  },
  usd: {
    key: "usd",
    label: "USD",
    rateFromBase: 0.0084,
    decimals: 2,
  },
};

interface CurrencyContextValue {
  currency: CurrencyConfig;
  currencyKey: CurrencyKey;
  setCurrencyKey: (key: CurrencyKey) => void;
  toggleCurrency: () => void;
  convertAmount: (baseAmount: number) => number;
  formatNumber: (baseAmount: number) => string;
  formatAxisTick: (baseAmount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

const STORAGE_KEY = "nexora_currency_pref";

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currencyKey, setCurrencyKeyState] = useState<CurrencyKey>("local");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as CurrencyKey | null;
      if (saved && (saved === "local" || saved === "usd")) {
        setCurrencyKeyState(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setCurrencyKey = useCallback((key: CurrencyKey) => {
    setCurrencyKeyState(key);
    try {
      window.localStorage.setItem(STORAGE_KEY, key);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrencyKey(currencyKey === "local" ? "usd" : "local");
  }, [currencyKey, setCurrencyKey]);

  const currency = CURRENCY_CONFIGS[currencyKey];

  const convertAmount = useCallback(
    (baseAmount: number) => {
      const converted = baseAmount * currency.rateFromBase;
      return currency.decimals === 0
        ? Math.round(converted)
        : Number(converted.toFixed(currency.decimals));
    },
    [currency]
  );

  const formatNumber = useCallback(
    (baseAmount: number) => {
      const val = convertAmount(baseAmount);
      return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: currency.decimals,
        maximumFractionDigits: currency.decimals,
      }).format(val);
    },
    [convertAmount, currency.decimals]
  );

  const formatAxisTick = useCallback(
    (baseAmount: number) => {
      const val = convertAmount(baseAmount);
      if (val === 0) return "0";
      if (Math.abs(val) >= 1_000_000) {
        const m = val / 1_000_000;
        return `${Number.isInteger(m) ? m : m.toFixed(1)}M`;
      }
      if (Math.abs(val) >= 1_000) {
        const k = val / 1_000;
        return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
      }
      return currency.decimals === 0 ? String(Math.round(val)) : val.toFixed(1);
    },
    [convertAmount, currency.decimals]
  );

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        currencyKey,
        setCurrencyKey,
        toggleCurrency,
        convertAmount,
        formatNumber,
        formatAxisTick,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return ctx;
}
