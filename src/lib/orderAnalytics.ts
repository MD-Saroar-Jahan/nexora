import type { OrderRecord, PaymentMethodId } from "@/data/catalog";

export interface DailyRevenuePoint {
  isoDate: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface GatewayStat {
  method: PaymentMethodId;
  orders: number;
  revenue: number;
  sharePct: number;
}

export interface PlanBreakdownStat {
  durationId: string;
  label: string;
  units: number;
  orders: number;
  revenue: number;
  sharePct: number;
}

export interface SmartDashboardStats {
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  completedRevenue: number;
  pendingRevenue: number;
  todayOrders: number;
  todayRevenue: number;
  avgOrderValue: number;
  completionRatePct: number;
  repeatCustomers: number;
  oldestPendingIso: string | null;
}

export function buildRevenueSeries(
  allOrders: OrderRecord[],
  days: number
): DailyRevenuePoint[] {
  const today = new Date();
  const seriesMap = new Map<string, DailyRevenuePoint>();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    seriesMap.set(iso, { isoDate: iso, label, revenue: 0, orders: 0 });
  }

  for (const order of allOrders) {
    if (order.status === "cancelled") continue;
    const iso = order.createdAt.slice(0, 10);
    const bucket = seriesMap.get(iso);
    if (bucket) {
      bucket.revenue += order.totalAmount;
      bucket.orders += 1;
    }
  }

  return Array.from(seriesMap.values());
}

export function computeSmartAnalytics(allOrders: OrderRecord[]): {
  stats: SmartDashboardStats;
  revenueSeries: DailyRevenuePoint[];
  revenueSeries14: DailyRevenuePoint[];
  revenueSeries30: DailyRevenuePoint[];
  gatewaySplit: GatewayStat[];
  topPlans: PlanBreakdownStat[];
} {
  let pendingOrders = 0;
  let processingOrders = 0;
  let completedOrders = 0;
  let cancelledOrders = 0;
  let totalRevenue = 0;
  let completedRevenue = 0;
  let pendingRevenue = 0;
  let todayOrders = 0;
  let todayRevenue = 0;
  let oldestPendingIso: string | null = null;

  const todayIso = new Date().toISOString().slice(0, 10);
  const phoneCounts = new Map<string, number>();

  const gatewayMap: Record<PaymentMethodId, { orders: number; revenue: number }> = {
    bkash: { orders: 0, revenue: 0 },
    nagad: { orders: 0, revenue: 0 },
  };

  const planMap = new Map<
    string,
    { durationId: string; label: string; units: number; orderIds: Set<string>; revenue: number }
  >();

  for (const order of allOrders) {
    const cleanPhone = order.phone.replace(/\D/g, "").slice(-10);
    if (cleanPhone) {
      phoneCounts.set(cleanPhone, (phoneCounts.get(cleanPhone) ?? 0) + 1);
    }

    if (order.status === "pending") {
      pendingOrders++;
      pendingRevenue += order.totalAmount;
      if (
        !oldestPendingIso ||
        new Date(order.createdAt).getTime() < new Date(oldestPendingIso).getTime()
      ) {
        oldestPendingIso = order.createdAt;
      }
    } else if (order.status === "processing") {
      processingOrders++;
    } else if (order.status === "completed") {
      completedOrders++;
      completedRevenue += order.totalAmount;
    } else if (order.status === "cancelled") {
      cancelledOrders++;
    }

    if (order.status !== "cancelled") {
      totalRevenue += order.totalAmount;

      if (order.createdAt.slice(0, 10) === todayIso) {
        todayOrders++;
        todayRevenue += order.totalAmount;
      }

      const pm: PaymentMethodId =
        order.paymentMethod === "nagad" ? "nagad" : "bkash";
      gatewayMap[pm].orders += 1;
      gatewayMap[pm].revenue += order.totalAmount;

      for (const item of order.items) {
        const key = item.durationId || item.durationLabel;
        const existing = planMap.get(key) ?? {
          durationId: key,
          label: item.durationLabel || item.name,
          units: 0,
          orderIds: new Set<string>(),
          revenue: 0,
        };
        existing.units += item.quantity;
        existing.orderIds.add(order._id);
        existing.revenue += item.lineTotal;
        planMap.set(key, existing);
      }
    }
  }

  const activeOrdersCount = allOrders.length - cancelledOrders;
  const avgOrderValue =
    activeOrdersCount > 0 ? Math.round(totalRevenue / activeOrdersCount) : 0;
  const completionRatePct =
    activeOrdersCount > 0
      ? Math.round((completedOrders / activeOrdersCount) * 100)
      : 0;

  let repeatCustomers = 0;
  for (const count of phoneCounts.values()) {
    if (count > 1) repeatCustomers++;
  }

  const gatewaySplit: GatewayStat[] = (["bkash", "nagad"] as PaymentMethodId[]).map(
    (method) => {
      const entry = gatewayMap[method];
      const sharePct =
        totalRevenue > 0 ? Math.round((entry.revenue / totalRevenue) * 100) : 0;
      return {
        method,
        orders: entry.orders,
        revenue: entry.revenue,
        sharePct,
      };
    }
  );

  const topPlans: PlanBreakdownStat[] = Array.from(planMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)
    .map((p) => ({
      durationId: p.durationId,
      label: p.label,
      units: p.units,
      orders: p.orderIds.size,
      revenue: p.revenue,
      sharePct:
        totalRevenue > 0 ? Math.round((p.revenue / totalRevenue) * 100) : 0,
    }));

  return {
    stats: {
      totalOrders: allOrders.length,
      pendingOrders,
      processingOrders,
      completedOrders,
      cancelledOrders,
      totalRevenue,
      completedRevenue,
      pendingRevenue,
      todayOrders,
      todayRevenue,
      avgOrderValue,
      completionRatePct,
      repeatCustomers,
      oldestPendingIso,
    },
    revenueSeries: buildRevenueSeries(allOrders, 7),
    revenueSeries14: buildRevenueSeries(allOrders, 14),
    revenueSeries30: buildRevenueSeries(allOrders, 30),
    gatewaySplit,
    topPlans,
  };
}

export function formatRelativeAge(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
