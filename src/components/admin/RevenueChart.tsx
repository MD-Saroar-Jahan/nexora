"use client";

import React, { useMemo, useState } from "react";
import { BarChart3, TrendingUp } from "lucide-react";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { useCurrency } from "@/context/CurrencyContext";
import type { DailyRevenuePoint } from "@/lib/orderAnalytics";
import { cn } from "@/lib/utils";

interface RevenueChartProps {
  series: DailyRevenuePoint[];
  series14?: DailyRevenuePoint[];
  series30?: DailyRevenuePoint[];
}

interface CoordPoint {
  x: number;
  y: number;
  xPct: number;
  yPct: number;
  data: DailyRevenuePoint;
}

const SVG_W = 600;
const SVG_H = 180;

/**
 * Generates a monotone-safe smooth SVG cubic path that never dips below baseline.
 */
function buildSmoothLinePath(pts: CoordPoint[]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;

  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx.toFixed(2)} ${p0.y.toFixed(2)}, ${cx.toFixed(2)} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

export function RevenueChart({ series, series14, series30 }: RevenueChartProps) {
  const { formatAxisTick, formatNumber, currency } = useCurrency();
  const [range, setRange] = useState<"7d" | "14d" | "30d">("7d");
  const [chartType, setChartType] = useState<"area" | "bars">("area");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);

  const activeSeries = useMemo(() => {
    if (range === "30d" && series30 && series30.length > 0) return series30;
    if (range === "14d" && series14 && series14.length > 0) return series14;
    return series;
  }, [range, series, series14, series30]);

  const { maxRevenue, yTicks, windowRevenue, windowOrders, peakPoint, points } =
    useMemo(() => {
      const rawMax = Math.max(...activeSeries.map((d) => d.revenue), 0);
      // Clean rounded ceiling so Y-axis ticks look crisp
      const ceilMax = rawMax > 0 ? Math.ceil(rawMax * 1.15) : 1000;
      const ticks = [
        ceilMax,
        Math.round(ceilMax * 0.66),
        Math.round(ceilMax * 0.33),
        0,
      ];

      const totalRev = activeSeries.reduce((s, p) => s + p.revenue, 0);
      const totalOrd = activeSeries.reduce((s, p) => s + p.orders, 0);
      const peak = activeSeries.reduce<DailyRevenuePoint | null>(
        (best, pt) => (!best || pt.revenue > best.revenue ? pt : best),
        null
      );

      const n = activeSeries.length;
      const coords: CoordPoint[] = activeSeries.map((pt, i) => {
        const xPct = n > 1 ? (i / (n - 1)) * 100 : 50;
        const ratio = ceilMax > 0 ? pt.revenue / ceilMax : 0;
        const yPct = Math.max(2, Math.min(98, 98 - ratio * 92));
        return {
          x: (xPct / 100) * SVG_W,
          y: (yPct / 100) * SVG_H,
          xPct,
          yPct,
          data: pt,
        };
      });

      return {
        maxRevenue: ceilMax,
        yTicks: ticks,
        windowRevenue: totalRev,
        windowOrders: totalOrd,
        peakPoint: peak,
        points: coords,
      };
    }, [activeSeries]);

  const linePath = useMemo(() => buildSmoothLinePath(points), [points]);
  const areaPath = useMemo(() => {
    if (!linePath || points.length === 0) return "";
    const last = points[points.length - 1];
    const first = points[0];
    return `${linePath} L ${last.x.toFixed(2)} ${SVG_H} L ${first.x.toFixed(2)} ${SVG_H} Z`;
  }, [linePath, points]);

  const activeIdx = pinnedIdx ?? hoveredIdx;
  const activeCoord =
    activeIdx !== null && points[activeIdx] ? points[activeIdx] : null;

  // Compact X-axis label thinning so 14D and 30D stay ultra clean on any width
  const labelStride = range === "30d" ? 5 : range === "14d" ? 2 : 1;

  return (
    <div className="rounded-xl bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-4 sm:p-5 h-full flex flex-col justify-between gap-4">
      {/* Top Executive Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Revenue Performance
            </span>
            {peakPoint && peakPoint.revenue > 0 && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10.5px] font-semibold text-emerald-700 tabular-nums">
                Peak {peakPoint.label}: {formatAxisTick(peakPoint.revenue)}
              </span>
            )}
          </div>

          <div className="mt-1 flex items-baseline gap-2.5 flex-wrap">
            <div className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 tabular-nums inline-flex items-baseline gap-1">
              <CurrencyIcon size={10} className="text-slate-700" />
              <span>{formatNumber(windowRevenue)}</span>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              from {windowOrders} {windowOrders === 1 ? "order" : "orders"} ({range.toUpperCase()})
            </span>
          </div>
        </div>

        {/* Right Controls: Range + Chart Mode */}
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-slate-100/90 p-0.5 border border-slate-200/70">
            {(["7d", "14d", "30d"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRange(r);
                  setPinnedIdx(null);
                  setHoveredIdx(null);
                }}
                className={cn(
                  "px-2 py-1 rounded-md text-[11px] font-semibold uppercase transition-all",
                  range === r
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-900"
                )}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-lg bg-slate-100/90 p-0.5 border border-slate-200/70">
            <button
              type="button"
              onClick={() => setChartType("area")}
              title="Area Trend View"
              className={cn(
                "p-1 rounded-md transition-all",
                chartType === "area"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              )}
            >
              <TrendingUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setChartType("bars")}
              title="Bar Volume View"
              className={cn(
                "p-1 rounded-md transition-all",
                chartType === "bars"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              )}
            >
              <BarChart3 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Chart Canvas Container */}
      <div className="relative rounded-xl border border-slate-200/70 bg-slate-50/40 pt-7 pb-3 px-3 sm:px-4">
        {/* Top-Right Compact Currency Badge */}
        <div className="absolute top-2 right-2.5 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200/90 text-[10px] font-semibold text-slate-700 shadow-sm">
          <CurrencyIcon size={8.5} className="text-blue-600" />
          <span>{currency.label}</span>
        </div>

        {/* Active Hover / Tap Readout Pill (Top-Left inside canvas, never clipped on mobile) */}
        <div className="absolute top-2 left-3 z-10 h-5 flex items-center">
          {activeCoord ? (
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10.5px] font-semibold tabular-nums shadow-sm">
              <span className="text-slate-300">{activeCoord.data.label}</span>
              <span className="text-slate-500">•</span>
              <span className="inline-flex items-baseline gap-0.5 text-white">
                <CurrencyIcon size={8.5} className="text-sky-300" />
                {formatNumber(activeCoord.data.revenue)}
              </span>
              <span className="text-slate-400 font-normal">
                ({activeCoord.data.orders})
              </span>
            </div>
          ) : (
            <span className="text-[10.5px] text-slate-400 font-medium">
              Hover or tap chart to inspect daily metrics
            </span>
          )}
        </div>

        <div className="flex items-stretch gap-2.5 sm:gap-3 h-44 sm:h-48">
          {/* Interactive Plot Area */}
          <div className="relative flex-1 pb-6">
            {/* Horizontal Gridlines synced with 4 Y-Ticks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between"
            >
              {yTicks.map((_, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "w-full border-t",
                    idx === yTicks.length - 1
                      ? "border-slate-200"
                      : "border-dashed border-slate-200/75"
                  )}
                />
              ))}
            </div>

            {chartType === "area" ? (
              <div className="relative w-full h-full">
                {/* Crisp Vector Area & Line */}
                <svg
                  viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                  preserveAspectRatio="none"
                  className="w-full h-full overflow-visible"
                >
                  <defs>
                    <linearGradient
                      id="nexoraRevAreaGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#2563EB" stopOpacity="0.24" />
                      <stop
                        offset="75%"
                        stopColor="#3B82F6"
                        stopOpacity="0.06"
                      />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  <path d={areaPath} fill="url(#nexoraRevAreaGrad)" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>

                {/* Crosshair & Active Crisp Circular Point Overlay */}
                {activeCoord && (
                  <>
                    <div
                      aria-hidden="true"
                      style={{ left: `${activeCoord.xPct}%` }}
                      className="pointer-events-none absolute top-0 bottom-0 w-px bg-blue-500/45 -translate-x-1/2"
                    />
                    <div
                      aria-hidden="true"
                      style={{
                        left: `${activeCoord.xPct}%`,
                        top: `${activeCoord.yPct}%`,
                      }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-blue-600 border-2 border-white shadow-md ring-4 ring-blue-500/20"
                    />
                  </>
                )}

                {/* Exact pointer tracking overlay for 1:1 point snapping */}
                <div
                  className="absolute inset-0 cursor-crosshair touch-pan-y"
                  onMouseMove={(e) => {
                    if (points.length === 0) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = Math.max(
                      0,
                      Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width))
                    );
                    const idx = Math.round(ratio * Math.max(0, points.length - 1));
                    setHoveredIdx(idx);
                  }}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={(e) => {
                    if (points.length === 0) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = Math.max(
                      0,
                      Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width))
                    );
                    const idx = Math.round(ratio * Math.max(0, points.length - 1));
                    setPinnedIdx((p) => (p === idx ? null : idx));
                  }}
                />
              </div>
            ) : (
              <div className="relative w-full h-full flex items-end justify-between gap-1 sm:gap-1.5 pt-1">
                {activeSeries.map((pt, idx) => {
                  const pct =
                    maxRevenue > 0 && pt.revenue > 0
                      ? Math.max(6, Math.round((pt.revenue / maxRevenue) * 100))
                      : 3;
                  const isActive = activeIdx === idx;
                  return (
                    <button
                      key={pt.isoDate}
                      type="button"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onClick={() =>
                        setPinnedIdx((p) => (p === idx ? null : idx))
                      }
                      aria-label={`${pt.label}: ${formatNumber(pt.revenue)}`}
                      className="flex-1 h-full flex items-end justify-center group focus:outline-none cursor-pointer"
                    >
                      <div
                        style={{ height: `${pct}%` }}
                        className={cn(
                          "w-full max-w-[26px] rounded-t-[4px] transition-all duration-150",
                          pt.revenue > 0
                            ? isActive
                              ? "bg-blue-700 ring-2 ring-blue-500/25"
                              : "bg-blue-600/85 group-hover:bg-blue-700"
                            : "bg-slate-200/70"
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Clean X-Axis Date Labels */}
            <div className="absolute inset-x-0 bottom-0 h-5 flex items-center justify-between pointer-events-none">
              {activeSeries.map((pt, idx) => {
                const isLast = idx === activeSeries.length - 1;
                const show = idx % labelStride === 0 || isLast;
                return (
                  <span
                    key={pt.isoDate}
                    className={cn(
                      "text-[10px] font-medium tabular-nums whitespace-nowrap",
                      activeIdx === idx
                        ? "text-blue-700 font-bold"
                        : "text-slate-400",
                      !show && "hidden"
                    )}
                  >
                    {range === "7d"
                      ? pt.label
                      : pt.label.replace(/^[A-Za-z]+\s/, "")}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Right-Side Price Scale (Y-Axis): Clean Unadorned Numerical Values Only */}
          <div className="w-9 sm:w-10 shrink-0 flex flex-col justify-between pb-6 text-right text-[10px] font-mono text-slate-400 tabular-nums select-none">
            {yTicks.map((tickVal, idx) => (
              <span key={idx}>{formatAxisTick(tickVal)}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
