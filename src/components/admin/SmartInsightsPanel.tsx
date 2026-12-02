"use client";

import React from "react";
import { CreditCard, Layers, X } from "lucide-react";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { PaymentBrandLogo } from "@/components/ui/PaymentBrandLogo";
import { useCurrency } from "@/context/CurrencyContext";
import type { GatewayStat, PlanBreakdownStat } from "@/lib/orderAnalytics";
import { cn } from "@/lib/utils";

interface SmartInsightsPanelProps {
  gatewaySplit: GatewayStat[];
  topPlans: PlanBreakdownStat[];
  activePaymentFilter: string;
  activePlanFilter: string;
  onSelectPayment: (method: string) => void;
  onSelectPlan: (durationId: string) => void;
}

export function SmartInsightsPanel({
  gatewaySplit,
  topPlans,
  activePaymentFilter,
  activePlanFilter,
  onSelectPayment,
  onSelectPlan,
}: SmartInsightsPanelProps) {
  const { formatNumber } = useCurrency();

  return (
    <div className="rounded-xl bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-4 sm:p-5 h-full flex flex-col justify-between gap-4">
      {/* Payment Gateways Breakdown */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <CreditCard className="w-3.5 h-3.5 text-slate-400" />
            <span>Payment Channels</span>
          </div>
          {activePaymentFilter !== "all" && (
            <button
              type="button"
              onClick={() => onSelectPayment("all")}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800"
            >
              <X className="w-3 h-3" /> Reset
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {gatewaySplit.map((gw) => {
            const selected = activePaymentFilter === gw.method;
            const isNagad = gw.method === "nagad";
            return (
              <button
                key={gw.method}
                type="button"
                onClick={() => onSelectPayment(selected ? "all" : gw.method)}
                className={cn(
                  "text-left rounded-xl border p-3 transition-all",
                  selected
                    ? "bg-blue-50/50 border-blue-400 ring-1 ring-blue-500/15"
                    : "bg-slate-50/50 border-slate-200/80 hover:bg-slate-50 hover:border-slate-300"
                )}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <PaymentBrandLogo method={gw.method} size="sm" />
                  <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                    {gw.sharePct}%
                  </span>
                </div>
                <div className="mt-2.5 flex items-baseline justify-between gap-1">
                  <span className="text-sm font-bold text-slate-950 tabular-nums inline-flex items-baseline gap-0.5">
                    <CurrencyIcon size={9} className="text-slate-600" />
                    {formatNumber(gw.revenue)}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                    {gw.orders} ord
                  </span>
                </div>
                <div className="mt-2 h-1 w-full rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    style={{ width: `${gw.sharePct}%` }}
                    className={cn(
                      "h-full rounded-full transition-all duration-300",
                      isNagad ? "bg-orange-500" : "bg-pink-600"
                    )}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Top Selling AI Plans */}
      <div className="pt-3.5 border-t border-slate-100">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <span>Plan Revenue Mix</span>
          </div>
          {activePlanFilter !== "all" && (
            <button
              type="button"
              onClick={() => onSelectPlan("all")}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800"
            >
              <X className="w-3 h-3" /> Reset
            </button>
          )}
        </div>

        {topPlans.length === 0 ? (
          <p className="text-xs text-slate-400 py-3">
            No active subscription sales recorded yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {topPlans.slice(0, 4).map((plan) => {
              const selected = activePlanFilter === plan.durationId;
              return (
                <button
                  key={plan.durationId}
                  type="button"
                  onClick={() =>
                    onSelectPlan(selected ? "all" : plan.durationId)
                  }
                  className={cn(
                    "w-full text-left rounded-lg px-2.5 py-2 border transition-all",
                    selected
                      ? "bg-blue-50/50 border-blue-400"
                      : "bg-white border-slate-200/75 hover:border-slate-300 hover:bg-slate-50/50"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-800 truncate">
                      {plan.label}
                    </span>
                    <div className="shrink-0 flex items-center gap-2 tabular-nums">
                      <span className="text-[11px] font-medium text-slate-500">
                        {plan.units} sold
                      </span>
                      <span className="font-bold text-slate-950 inline-flex items-baseline gap-0.5">
                        <CurrencyIcon size={8.5} className="text-slate-600" />
                        {formatNumber(plan.revenue)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${Math.max(4, plan.sharePct)}%` }}
                      className="h-full rounded-full bg-blue-600 transition-all duration-300"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
