"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  RefreshCw,
  LogOut,
  ExternalLink,
  Search,
  Copy,
  Check,
  Trash2,
  Download,
  MessageCircle,
  X,
  Save,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  Send,
  RotateCcw,
  Users,
  StickyNote,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
  ListOrdered,
  BarChart3,
  Clock,
  Eye,
} from "lucide-react";
import { NexoraBrand } from "@/components/ui/NexoraBrand";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { PaymentBrandLogo } from "@/components/ui/PaymentBrandLogo";
import { useCurrency } from "@/context/CurrencyContext";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { SmartInsightsPanel } from "@/components/admin/SmartInsightsPanel";
import type { OrderRecord, OrderStatus } from "@/data/catalog";
import type {
  AdminOrdersDashboardData,
  StorageDriver,
} from "@/lib/orderRepository";
import {
  computeSmartAnalytics,
  formatRelativeAge,
} from "@/lib/orderAnalytics";
import { cn } from "@/lib/utils";

interface AdminDashboardClientProps {
  admin: {
    email: string;
    name: string;
    role: string;
  };
  initialData?: AdminOrdersDashboardData;
}

type WorkspaceView = "overview" | "orders" | "analytics";
type DateRangeKey = "all" | "today" | "7d" | "30d";
type SortOrderKey = "newest" | "oldest" | "highest" | "lowest";

const STATUS_TABS: { id: "all" | OrderStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "processing", label: "Processing" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

const STATUS_STYLE_MAP: Record<
  OrderStatus,
  { pill: string; dot: string; label: string }
> = {
  pending: {
    pill: "bg-amber-50 text-amber-800 border-amber-200/90",
    dot: "bg-amber-500",
    label: "Pending",
  },
  processing: {
    pill: "bg-blue-50 text-blue-700 border-blue-200/90",
    dot: "bg-blue-500",
    label: "Processing",
  },
  completed: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/90",
    dot: "bg-emerald-500",
    label: "Completed",
  },
  cancelled: {
    pill: "bg-rose-50 text-rose-700 border-rose-200/90",
    dot: "bg-rose-500",
    label: "Cancelled",
  },
};

function formatWhatsAppPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return `88${digits}`;
  if (digits.length === 10 && digits.startsWith("1")) return `880${digits}`;
  return digits;
}

function isOrderOverdue12h(order: OrderRecord): boolean {
  if (order.status !== "pending") return false;
  return Date.now() - new Date(order.createdAt).getTime() > 12 * 60 * 60 * 1000;
}

export function AdminDashboardClient({
  admin,
  initialData,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const { formatNumber, setCurrencyKey } = useCurrency();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [activeView, setActiveView] = useState<WorkspaceView>("overview");
  const [orders, setOrders] = useState<OrderRecord[]>(
    () => initialData?.orders ?? []
  );
  const [storageDriver, setStorageDriver] = useState<StorageDriver>(
    () => initialData?.storageDriver ?? "mongodb"
  );
  const [loading, setLoading] = useState(!initialData);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Instant Client Filters (0ms reaction)
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [dateRange, setDateRange] = useState<DateRangeKey>("all");
  const [sortBy, setSortBy] = useState<SortOrderKey>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    id: number;
    message: string;
    type: "success" | "error";
  } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (message: string, type: "success" | "error" = "success") => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast({ id: Date.now(), message, type });
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, 3200);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Slide-over Inspector Drawer State
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [modalStatus, setModalStatus] = useState<OrderStatus>("pending");
  const [modalNote, setModalNote] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);
  const [confirmingDrawerDelete, setConfirmingDrawerDelete] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<OrderRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Direct WhatsApp Delivery Composer Modal State
  const [deliverOrder, setDeliverOrder] = useState<OrderRecord | null>(null);
  const [deliverEmail, setDeliverEmail] = useState("");
  const [deliverPasswordOrLink, setDeliverPasswordOrLink] = useState("");
  const [deliverExtraGuide, setDeliverExtraGuide] = useState("");
  const [deliverSending, setDeliverSending] = useState(false);

  const ordersCountRef = useRef(orders.length);
  ordersCountRef.current = orders.length;

  const fetchOrders = useCallback(
    async (silent = false) => {
      if (!silent && ordersCountRef.current === 0) setLoading(true);
      setRefreshing(true);
      setError(null);
      try {
        const res = await fetch("/api/admin/orders", { cache: "no-store" });
        if (res.status === 401) {
          router.push("/admin/login");
          return;
        }
        const json = (await res.json()) as AdminOrdersDashboardData & {
          error?: string;
        };
        if (!res.ok) {
          setError(json.error || "Failed to load orders.");
          return;
        }
        setOrders(json.orders ?? []);
        setStorageDriver(json.storageDriver ?? "mongodb");
      } catch {
        setError("Unable to reach server. Check your connection.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router]
  );

  useEffect(() => {
    setCurrencyKey("local");
    if (!initialData) {
      fetchOrders();
    }
  }, [initialData, fetchOrders, setCurrencyKey]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchOrders(true);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape") {
        setDeliverOrder(null);
        setSelectedOrder(null);
        setConfirmingDrawerDelete(false);
        setDeleteTarget(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const analytics = useMemo(() => computeSmartAnalytics(orders), [orders]);
  const { stats } = analytics;

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const nowMs = Date.now();
    const todayIso = new Date().toISOString().slice(0, 10);

    const list = orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (paymentFilter !== "all" && order.paymentMethod !== paymentFilter)
        return false;
      if (
        planFilter !== "all" &&
        !order.items.some((it) => it.durationId === planFilter)
      ) {
        return false;
      }

      if (dateRange === "today") {
        if (order.createdAt.slice(0, 10) !== todayIso) return false;
      } else if (dateRange === "7d") {
        if (nowMs - new Date(order.createdAt).getTime() > 7 * 86400000)
          return false;
      } else if (dateRange === "30d") {
        if (nowMs - new Date(order.createdAt).getTime() > 30 * 86400000)
          return false;
      }

      if (q) {
        const haystack = [
          order.orderCode,
          order.customerName,
          order.phone,
          order.email,
          order.transactionId,
          order.senderNumber,
          order.customerNote ?? "",
          order.adminNote ?? "",
          ...order.items.map((it) => `${it.name} ${it.durationLabel}`),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "newest") {
      return [...list].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    if (sortBy === "oldest") {
      return [...list].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    }
    if (sortBy === "highest") {
      return [...list].sort((a, b) => b.totalAmount - a.totalAmount);
    }
    return [...list].sort((a, b) => a.totalAmount - b.totalAmount);
  }, [
    orders,
    statusFilter,
    paymentFilter,
    planFilter,
    dateRange,
    searchQuery,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;

  const paginatedOrders = useMemo(
    () => filteredOrders.slice(startIndex, startIndex + pageSize),
    [filteredOrders, startIndex, pageSize]
  );

  const pageNumbers = useMemo(() => {
    const pages: (number | "ellipsis")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (safePage > 3) pages.push("ellipsis");
    const winStart = Math.max(2, safePage - 1);
    const winEnd = Math.min(totalPages - 1, safePage + 1);
    for (let i = winStart; i <= winEnd; i++) pages.push(i);
    if (safePage < totalPages - 2) pages.push("ellipsis");
    pages.push(totalPages);
    return pages;
  }, [totalPages, safePage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    statusFilter,
    paymentFilter,
    planFilter,
    dateRange,
    sortBy,
    pageSize,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "all" ||
    paymentFilter !== "all" ||
    planFilter !== "all" ||
    dateRange !== "all" ||
    sortBy !== "newest";

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setPaymentFilter("all");
    setPlanFilter("all");
    setDateRange("all");
    setSortBy("newest");
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleCopyText = async (
    text: string,
    key: string,
    e?: React.MouseEvent
  ) => {
    e?.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId((c) => (c === key ? null : c)), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const applyLocalOrderUpdate = useCallback((updated: OrderRecord) => {
    setOrders((prev) =>
      prev.map((o) => (o._id === updated._id ? updated : o))
    );
    setSelectedOrder((prev) => {
      if (prev && prev._id === updated._id) {
        setModalStatus(updated.status);
        setModalNote(updated.adminNote || "");
        return updated;
      }
      return prev;
    });
  }, []);

  const handleQuickStatusChange = async (
    orderId: string,
    nextStatus: OrderStatus
  ) => {
    const previous = orders;
    setOrders((prev) =>
      prev.map((o) =>
        o._id === orderId
          ? { ...o, status: nextStatus, updatedAt: new Date().toISOString() }
          : o
      )
    );
    setUpdatingOrderId(orderId);

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.order) applyLocalOrderUpdate(json.order);
        const label = STATUS_STYLE_MAP[nextStatus]?.label ?? nextStatus;
        showToast(
          `Order ${json.order?.orderCode ?? ""} status updated to ${label}`
        );
      } else {
        setOrders(previous);
        showToast("Failed to update order status.", "error");
      }
    } catch {
      setOrders(previous);
      showToast("Network error while updating status.", "error");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const openOrderDrawer = (order: OrderRecord) => {
    setSelectedOrder(order);
    setModalStatus(order.status);
    setModalNote(order.adminNote || "");
    setConfirmingDrawerDelete(false);
  };

  const openWhatsAppDeliveryModal = (
    order: OrderRecord,
    e?: React.MouseEvent
  ) => {
    e?.stopPropagation();
    const isOwnerPlan = order.items.some(
      (i) => i.durationId === "gemini-12m-owner"
    );
    setDeliverOrder(order);
    setDeliverEmail(order.email || "");
    setDeliverPasswordOrLink(
      isOwnerPlan
        ? "Official invite sent & activated on your personal Gmail"
        : ""
    );
    setDeliverExtraGuide(
      isOwnerPlan
        ? "Please refresh your Gemini app / Gmail to see your active Google AI Pro & 5 TB storage."
        : "Please log in smoothly and do not change account security settings. Full-term warranty active!"
    );
  };

  const composedWhatsAppMessage = useMemo(() => {
    if (!deliverOrder) return "";
    const planLines = deliverOrder.items
      .map((it) => `• ${it.durationLabel} (×${it.quantity})`)
      .join("\n");

    return [
      `*Nexora AI — Subscription Delivered!* ✅`,
      ``,
      `Hello *${deliverOrder.customerName}*,`,
      `Your order *${deliverOrder.orderCode}* has been verified and activated!`,
      ``,
      `*Ordered Plan:*`,
      planLines,
      ``,
      `*Subscription / Access Info:*`,
      deliverEmail.trim() ? `• Account / Email: ${deliverEmail.trim()}` : null,
      deliverPasswordOrLink.trim()
        ? `• Password / Access: ${deliverPasswordOrLink.trim()}`
        : null,
      deliverExtraGuide.trim() ? `• Note: ${deliverExtraGuide.trim()}` : null,
      ``,
      `Thank you for choosing *Nexora AI*! Reply here anytime if you need assistance.`,
    ]
      .filter((line) => line !== null)
      .join("\n");
  }, [deliverOrder, deliverEmail, deliverPasswordOrLink, deliverExtraGuide]);

  const handleSaveAndDeliverWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliverOrder) return;
    setDeliverSending(true);

    try {
      const summaryNote = [
        deliverEmail.trim() ? `Account: ${deliverEmail.trim()}` : "",
        deliverPasswordOrLink.trim()
          ? `Access: ${deliverPasswordOrLink.trim()}`
          : "",
        deliverExtraGuide.trim() ? `Note: ${deliverExtraGuide.trim()}` : "",
      ]
        .filter(Boolean)
        .join(" | ");

      const res = await fetch(`/api/admin/orders/${deliverOrder._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "completed",
          adminNote: summaryNote || "Delivered via WhatsApp",
        }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.order) applyLocalOrderUpdate(json.order);
        showToast(
          `Order ${deliverOrder.orderCode} completed & opened WhatsApp`
        );
      } else {
        showToast("Failed to mark order as delivered.", "error");
      }

      const targetPhone = formatWhatsAppPhone(deliverOrder.phone);
      const waUrl = `https://wa.me/${targetPhone}?text=${encodeURIComponent(
        composedWhatsAppMessage
      )}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
      setDeliverOrder(null);
      setSelectedOrder(null);
    } catch {
      showToast("Error completing delivery.", "error");
    } finally {
      setDeliverSending(false);
    }
  };

  const handleSaveDrawerChanges = async () => {
    if (!selectedOrder) return;
    setSavingOrder(true);
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: modalStatus,
          adminNote: modalNote,
        }),
      });
      const json = await res.json();
      if (res.ok && json.order) {
        applyLocalOrderUpdate(json.order);
        setSelectedOrder(null);
        setConfirmingDrawerDelete(false);
        showToast(`Order ${json.order.orderCode} updated successfully!`);
      } else {
        showToast(json.error || "Failed to save order updates.", "error");
      }
    } catch {
      showToast("Network error while saving order changes.", "error");
    } finally {
      setSavingOrder(false);
    }
  };

  const handleDeleteOrder = async (target: OrderRecord | null) => {
    if (!target) return;
    setDeleting(true);
    const id = target._id;
    const code = target.orderCode;
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o._id !== id));
        if (selectedOrder?._id === id) setSelectedOrder(null);
        setConfirmingDrawerDelete(false);
        setDeleteTarget(null);
        showToast(`Order ${code} deleted permanently`);
      } else {
        showToast("Failed to delete order.", "error");
      }
    } catch {
      showToast("Network error while deleting order.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    if (filteredOrders.length === 0) return;
    const headers = [
      "OrderCode",
      "CreatedAt",
      "CustomerName",
      "Phone",
      "Email",
      "Items",
      "TotalAmount",
      "PaymentMethod",
      "SenderNumber",
      "TransactionID",
      "Status",
      "CustomerNote",
      "AdminNote",
    ];
    const rows = filteredOrders.map((o) => [
      o.orderCode,
      o.createdAt,
      `"${o.customerName.replace(/"/g, '""')}"`,
      o.phone,
      o.email,
      `"${o.items
        .map((i) => `${i.durationLabel} x${i.quantity}`)
        .join("; ")
        .replace(/"/g, '""')}"`,
      o.totalAmount,
      o.paymentMethod,
      o.senderNumber,
      o.transactionId,
      o.status,
      `"${(o.customerNote ?? "").replace(/"/g, '""')}"`,
      `"${(o.adminNote ?? "").replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexora-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getTabCount = (tabId: "all" | OrderStatus) => {
    switch (tabId) {
      case "pending":
        return stats.pendingOrders;
      case "processing":
        return stats.processingOrders;
      case "completed":
        return stats.completedOrders;
      case "cancelled":
        return stats.cancelledOrders;
      default:
        return stats.totalOrders;
    }
  };

  const renderInteractiveStatusPill = (order: OrderRecord) => {
    const style = STATUS_STYLE_MAP[order.status];
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "relative inline-flex items-center gap-1.5 pl-2.5 pr-6 py-1 rounded-full border text-[11px] font-semibold transition-colors",
          style.pill,
          updatingOrderId === order._id && "opacity-60"
        )}
      >
        <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", style.dot)} />
        <span>{style.label}</span>
        <ChevronDown className="w-3 h-3 opacity-60 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        <select
          aria-label={`Change status for ${order.orderCode}`}
          value={order.status}
          disabled={updatingOrderId === order._id}
          onChange={(e) =>
            handleQuickStatusChange(order._id, e.target.value as OrderStatus)
          }
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        >
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
    );
  };

  const viewTitle =
    activeView === "orders"
      ? "Order Operations"
      : activeView === "analytics"
      ? "Revenue & Plan Analytics"
      : "Executive Overview";

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-slate-900 flex">
      {/* Sleek Enterprise Left Sidebar (Desktop >= lg) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 shrink-0 bg-white border-r border-slate-200/80 sticky top-0 h-screen">
        <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200/80">
          <NexoraBrand size="sm" showTagline={false} />
          <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
            Admin
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
          <div>
            <div className="px-2.5 mb-2 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
              Workspace
            </div>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setActiveView("overview");
                  setStatusFilter("all");
                }}
                className={cn(
                  "w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors",
                  activeView === "overview" && statusFilter === "all"
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950"
                )}
              >
                <span className="inline-flex items-center gap-2.5">
                  <LayoutDashboard className="w-4 h-4" />
                  Overview
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveView("orders");
                  setStatusFilter("all");
                }}
                className={cn(
                  "w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors",
                  activeView === "orders" && statusFilter === "all"
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950"
                )}
              >
                <span className="inline-flex items-center gap-2.5">
                  <ListOrdered className="w-4 h-4" />
                  All Orders
                </span>
                <span
                  className={cn(
                    "text-[10.5px] font-bold tabular-nums px-1.5 py-0.5 rounded-md",
                    activeView === "orders" && statusFilter === "all"
                      ? "bg-white/15 text-white"
                      : "bg-slate-100 text-slate-600"
                  )}
                >
                  {stats.totalOrders}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveView("analytics")}
                className={cn(
                  "w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors",
                  activeView === "analytics"
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950"
                )}
              >
                <span className="inline-flex items-center gap-2.5">
                  <BarChart3 className="w-4 h-4" />
                  Analytics
                </span>
              </button>
            </div>
          </div>
        </nav>

        <div className="p-3 border-t border-slate-200/80 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="w-full h-9 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-between transition-colors"
          >
            <span>Open Storefront</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>

          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">
                {admin.name}
              </div>
              <div className="text-[10.5px] text-slate-500 truncate">
                {admin.email}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="w-8 h-8 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 inline-flex items-center justify-center shrink-0 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Top Utility Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="lg:hidden">
                <NexoraBrand size="sm" showTagline={false} />
              </div>
              <h1 className="hidden lg:block text-sm font-bold text-slate-900 tracking-tight">
                {viewTitle}
              </h1>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => fetchOrders()}
                title="Sync orders"
                className="h-8 w-8 rounded-lg bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-600 inline-flex items-center justify-center shadow-sm"
              >
                <RefreshCw
                  className={cn("w-3.5 h-3.5", refreshing && "animate-spin")}
                />
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                disabled={filteredOrders.length === 0}
                className="hidden sm:inline-flex h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-semibold items-center gap-1.5 shadow-sm transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export ({filteredOrders.length})</span>
              </button>

              <Link
                href="/"
                target="_blank"
                className="lg:hidden h-8 w-8 rounded-lg bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-600 inline-flex items-center justify-center"
                title="Storefront"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className="lg:hidden h-8 w-8 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white border border-rose-200 text-rose-700 inline-flex items-center justify-center transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Mobile View Switcher (< lg) */}
          <div className="lg:hidden px-3 py-2 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50/60">
            <div className="inline-flex rounded-lg bg-slate-200/60 p-0.5 flex-1">
              {(
                [
                  { id: "overview", label: "Overview" },
                  { id: "orders", label: `Orders (${stats.totalOrders})` },
                  { id: "analytics", label: "Analytics" },
                ] as { id: WorkspaceView; label: string }[]
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setActiveView(v.id)}
                  className={cn(
                    "flex-1 py-1.5 rounded-md text-xs font-semibold transition-all",
                    activeView === v.id
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-600"
                  )}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredOrders.length === 0}
              title="Export filtered CSV"
              className="h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 shrink-0 disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              <span>CSV</span>
            </button>
          </div>
        </header>

        <main className="max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
          {storageDriver === "local-fallback" && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Local JSON Mode:</strong> Set{" "}
                <code className="px-1 py-0.5 rounded bg-white border border-amber-200 font-mono">
                  MONGODB_URI
                </code>{" "}
                for live MongoDB sync.
              </span>
            </div>
          )}

          {/* Executive KPI Strip (Visible in Overview & Analytics) */}
          {activeView !== "orders" && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="rounded-xl bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-4 sm:p-5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>Gross Revenue</span>
                  <TrendingUp className="w-4 h-4 text-slate-400" />
                </div>
                <div className="mt-2 text-2xl sm:text-[26px] font-bold tracking-tight text-slate-950 tabular-nums inline-flex items-baseline gap-1">
                  <CurrencyIcon size={10} className="text-slate-700" />
                  <span>{formatNumber(stats.totalRevenue)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500 tabular-nums">
                  <span>
                    Today:{" "}
                    <strong className="text-slate-700 inline-flex items-baseline gap-0.5">
                      <CurrencyIcon size={8.5} />
                      {formatNumber(stats.todayRevenue)}
                    </strong>
                  </span>
                  <span>
                    AOV:{" "}
                    <strong className="text-slate-700 inline-flex items-baseline gap-0.5">
                      <CurrencyIcon size={8.5} />
                      {formatNumber(stats.avgOrderValue)}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-4 sm:p-5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>Total Orders</span>
                  <ShoppingBag className="w-4 h-4 text-slate-400" />
                </div>
                <div className="mt-2 text-2xl sm:text-[26px] font-bold tracking-tight text-slate-950 tabular-nums flex items-baseline gap-2">
                  <span>{stats.totalOrders}</span>
                  {stats.todayOrders > 0 && (
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-1.5 py-0.5 rounded-full">
                      +{stats.todayOrders} today
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500 tabular-nums">
                  <span>{stats.processingOrders} processing</span>
                  <span className="font-semibold text-slate-700">
                    {stats.completionRatePct}% fulfilled
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStatusFilter(
                    statusFilter === "pending" ? "all" : "pending"
                  );
                  if (activeView === "analytics") setActiveView("overview");
                }}
                className={cn(
                  "text-left rounded-xl bg-white border shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-4 sm:p-5 transition-all hover:border-slate-300",
                  statusFilter === "pending"
                    ? "border-amber-400 ring-2 ring-amber-500/15"
                    : "border-slate-200/80"
                )}
              >
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>Pending Queue</span>
                  <Clock
                    className={cn(
                      "w-4 h-4",
                      stats.pendingOrders > 0
                        ? "text-amber-500"
                        : "text-slate-400"
                    )}
                  />
                </div>
                <div className="mt-2 text-2xl sm:text-[26px] font-bold tracking-tight text-slate-950 tabular-nums">
                  {stats.pendingOrders}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500 tabular-nums">
                  <span className="inline-flex items-baseline gap-0.5 font-medium text-slate-700">
                    <CurrencyIcon size={8.5} />
                    {formatNumber(stats.pendingRevenue)}
                  </span>
                  <span suppressHydrationWarning>
                    {stats.oldestPendingIso
                      ? `Oldest ${formatRelativeAge(stats.oldestPendingIso)}`
                      : "All verified"}
                  </span>
                </div>
              </button>

              <div className="rounded-xl bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-4 sm:p-5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>Delivered & Repeat</span>
                  <Users className="w-4 h-4 text-slate-400" />
                </div>
                <div className="mt-2 text-2xl sm:text-[26px] font-bold tracking-tight text-slate-950 tabular-nums">
                  {stats.completedOrders}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500 tabular-nums">
                  <span className="inline-flex items-baseline gap-0.5 font-medium text-slate-700">
                    <CurrencyIcon size={8.5} />
                    {formatNumber(stats.completedRevenue)}
                  </span>
                  <span>{stats.repeatCustomers} repeat buyers</span>
                </div>
              </div>
            </div>
          )}

          {/* Executive Charts & Intelligence Mix (Overview & Analytics) */}
          {activeView !== "orders" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-7">
                <RevenueChart
                  series={analytics.revenueSeries}
                  series14={analytics.revenueSeries14}
                  series30={analytics.revenueSeries30}
                />
              </div>
              <div className="lg:col-span-5">
                <SmartInsightsPanel
                  gatewaySplit={analytics.gatewaySplit}
                  topPlans={analytics.topPlans}
                  activePaymentFilter={paymentFilter}
                  activePlanFilter={planFilter}
                  onSelectPayment={(pm) => {
                    setPaymentFilter(pm);
                    if (activeView === "analytics") setActiveView("orders");
                  }}
                  onSelectPlan={(pl) => {
                    setPlanFilter(pl);
                    if (activeView === "analytics") setActiveView("orders");
                  }}
                />
              </div>
            </div>
          )}

          {/* Orders Operations Section (Overview & Orders View) */}
          {activeView !== "analytics" && (
            <section className="rounded-xl bg-white border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
              {/* Calm Toolbar Header */}
              <div className="p-3.5 sm:p-4 border-b border-slate-200/80 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  {/* Clean Status Segmented Tabs */}
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                    {STATUS_TABS.map((tab) => {
                      const active = statusFilter === tab.id;
                      const count = getTabCount(tab.id);
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setStatusFilter(tab.id)}
                          className={cn(
                            "shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors",
                            active
                              ? "bg-slate-900 text-white"
                              : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                          )}
                        >
                          <span>{tab.label}</span>
                          <span
                            className={cn(
                              "text-[10.5px] font-bold tabular-nums",
                              active ? "text-slate-300" : "text-slate-400"
                            )}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Unified Search + Compact Filters */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <div className="relative sm:w-64 lg:w-72">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search order, TrxID, phone..."
                        className="w-full h-8 pl-8 pr-10 rounded-lg bg-slate-50 border border-slate-200/90 focus:bg-white focus:border-blue-600 focus:outline-none text-xs text-slate-900 placeholder:text-slate-400"
                      />
                      {searchQuery ? (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-white border border-slate-200 rounded absolute right-2 top-1/2 -translate-y-1/2">
                          /
                        </kbd>
                      )}
                    </div>

                    <div className="grid grid-cols-3 sm:flex items-center gap-1.5">
                      <select
                        value={dateRange}
                        onChange={(e) =>
                          setDateRange(e.target.value as DateRangeKey)
                        }
                        className="h-8 px-2 rounded-lg bg-slate-50 border border-slate-200/90 text-[11.5px] font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
                      >
                        <option value="all">All Time</option>
                        <option value="today">Today</option>
                        <option value="7d">7 Days</option>
                        <option value="30d">30 Days</option>
                      </select>

                      <select
                        value={paymentFilter}
                        onChange={(e) => setPaymentFilter(e.target.value)}
                        className="h-8 px-2 rounded-lg bg-slate-50 border border-slate-200/90 text-[11.5px] font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
                      >
                        <option value="all">All Gateways</option>
                        <option value="bkash">bKash</option>
                        <option value="nagad">Nagad</option>
                      </select>

                      <select
                        value={sortBy}
                        onChange={(e) =>
                          setSortBy(e.target.value as SortOrderKey)
                        }
                        className="h-8 px-2 rounded-lg bg-slate-50 border border-slate-200/90 text-[11.5px] font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
                      >
                        <option value="newest">Newest</option>
                        <option value="oldest">Oldest</option>
                        <option value="highest">Highest Total</option>
                        <option value="lowest">Lowest Total</option>
                      </select>

                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={resetFilters}
                          title="Reset all filters"
                          className="hidden sm:inline-flex h-8 px-2.5 rounded-lg border border-slate-200 text-[11.5px] font-semibold text-slate-600 hover:bg-slate-50 items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                    {error}
                  </div>
                )}
              </div>

              {/* Orders Content */}
              {loading && orders.length === 0 ? (
                <div className="p-12 text-center text-xs text-slate-500">
                  Loading orders...
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <p className="text-sm font-semibold text-slate-800">
                    No matching orders found
                  </p>
                  <p className="text-xs text-slate-500">
                    Adjust your filters or wait for new customer orders.
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-1 h-8 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Clear filters
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Clean Mobile List View (< md) */}
                  <div className="md:hidden divide-y divide-slate-200/80">
                    {paginatedOrders.map((order, idx) => {
                      const overdue = isOrderOverdue12h(order);
                      const primaryPlan = order.items[0]?.durationLabel ?? "Plan";
                      const extraCount = order.items.length - 1;
                      const serialNo = startIndex + idx + 1;
                      return (
                        <div
                          key={order._id}
                          onClick={() => openOrderDrawer(order)}
                          className="p-3.5 space-y-2.5 active:bg-slate-50 cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono text-[11px] font-bold text-slate-400 tabular-nums">
                                #{serialNo}
                              </span>
                              <span className="font-mono text-xs font-bold text-slate-900">
                                {order.orderCode}
                              </span>
                              {renderInteractiveStatusPill(order)}
                              {overdue && (
                                <span className="text-[10px] font-bold text-rose-600">
                                  &gt;12h
                                </span>
                              )}
                            </div>

                            <span className="ml-auto shrink-0 text-right font-bold text-sm text-slate-950 tabular-nums inline-flex items-baseline gap-0.5">
                              <CurrencyIcon
                                size={9.5}
                                className="text-slate-600"
                              />
                              {formatNumber(order.totalAmount)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-900">
                                {order.customerName}
                              </span>
                              <span className="text-slate-400 mx-1.5">•</span>
                              <span className="text-slate-600 truncate">
                                {primaryPlan}
                                {extraCount > 0 ? ` +${extraCount}` : ""}
                              </span>
                            </div>
                            <span
                              className="text-[11px] text-slate-400 shrink-0 tabular-nums"
                              suppressHydrationWarning
                            >
                              {formatRelativeAge(order.createdAt)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <div className="flex items-center gap-2 min-w-0">
                              <PaymentBrandLogo
                                method={
                                  order.paymentMethod === "nagad"
                                    ? "nagad"
                                    : "bkash"
                                }
                                size="sm"
                              />
                              <button
                                type="button"
                                onClick={(e) =>
                                  handleCopyText(
                                    order.transactionId,
                                    `trx_${order._id}`,
                                    e
                                  )
                                }
                                className="font-mono text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 px-2 py-0.5 rounded inline-flex items-center gap-1"
                              >
                                <span>{order.transactionId}</span>
                                {copiedId === `trx_${order._id}` ? (
                                  <Check className="w-3 h-3 text-emerald-600" />
                                ) : (
                                  <Copy className="w-2.5 h-2.5 text-slate-400" />
                                )}
                              </button>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={(e) =>
                                  openWhatsAppDeliveryModal(order, e)
                                }
                                className="h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center gap-1"
                              >
                                <MessageCircle className="w-3 h-3" />
                                <span>Deliver</span>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteTarget(order);
                                }}
                                aria-label="Delete order"
                                className="h-7 w-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 inline-flex items-center justify-center transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                              <ChevronRight className="w-4 h-4 text-slate-400" />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Clean Stripe-Style Desktop Table (>= md) */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200/90 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          <th className="py-2.5 pl-4 pr-2 w-12">SL</th>
                          <th className="py-2.5 px-4">Order</th>
                          <th className="py-2.5 px-4">Customer</th>
                          <th className="py-2.5 px-4">Subscription</th>
                          <th className="py-2.5 px-4">Payment</th>
                          <th className="py-2.5 px-4">Status</th>
                          <th className="py-2.5 px-4 text-right">Amount</th>
                          <th className="py-2.5 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70 text-xs">
                        {paginatedOrders.map((order, idx) => {
                          const overdue = isOrderOverdue12h(order);
                          const isSelected = selectedOrder?._id === order._id;
                          const serialNo = startIndex + idx + 1;
                          return (
                            <tr
                              key={order._id}
                              onClick={() => openOrderDrawer(order)}
                              className={cn(
                                "group transition-colors cursor-pointer",
                                isSelected
                                  ? "bg-blue-50/50"
                                  : "hover:bg-slate-50/80"
                              )}
                            >
                              {/* Serial No */}
                              <td className="py-3 pl-4 pr-2 align-middle whitespace-nowrap font-mono font-semibold text-slate-400 tabular-nums">
                                {serialNo}
                              </td>

                              {/* Order Code & Timestamp */}
                              <td className="py-3 px-4 align-middle whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono font-semibold text-slate-900">
                                    {order.orderCode}
                                  </span>
                                  {overdue && (
                                    <span
                                      title="Pending over 12 hours"
                                      className="w-1.5 h-1.5 rounded-full bg-rose-500"
                                    />
                                  )}
                                </div>
                                <div
                                  className="text-[11px] text-slate-400 mt-0.5 tabular-nums"
                                  suppressHydrationWarning
                                >
                                  {formatRelativeAge(order.createdAt)} •{" "}
                                  {new Date(order.createdAt).toLocaleString(
                                    "en-GB",
                                    {
                                      day: "2-digit",
                                      month: "short",
                                    }
                                  )}
                                </div>
                              </td>

                              {/* Customer */}
                              <td className="py-3 px-4 align-middle">
                                <div className="font-semibold text-slate-900 leading-tight">
                                  {order.customerName}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums flex items-center gap-1.5">
                                  <span>{order.phone}</span>
                                  <button
                                    type="button"
                                    onClick={(e) =>
                                      handleCopyText(
                                        order.phone,
                                        `ph_${order._id}`,
                                        e
                                      )
                                    }
                                    title="Copy phone"
                                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-slate-700 transition-opacity"
                                  >
                                    {copiedId === `ph_${order._id}` ? (
                                      <Check className="w-3 h-3 text-emerald-600" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>
                              </td>

                              {/* Subscription Plan */}
                              <td className="py-3 px-4 align-middle max-w-[230px]">
                                <div className="font-medium text-slate-800 truncate">
                                  {order.items[0]?.durationLabel}
                                  {order.items[0] && (
                                    <span className="text-slate-400 font-semibold ml-1 tabular-nums">
                                      ×{order.items[0].quantity}
                                    </span>
                                  )}
                                  {order.items.length > 1 && (
                                    <span className="ml-1 text-[11px] text-blue-600 font-semibold">
                                      +{order.items.length - 1} more
                                    </span>
                                  )}
                                </div>
                                {order.customerNote && (
                                  <div className="text-[11px] text-amber-700 inline-flex items-center gap-1 mt-0.5 max-w-full truncate">
                                    <StickyNote className="w-3 h-3 shrink-0" />
                                    <span className="truncate">
                                      {order.customerNote}
                                    </span>
                                  </div>
                                )}
                              </td>

                              {/* Payment & TrxID */}
                              <td className="py-3 px-4 align-middle whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <PaymentBrandLogo
                                    method={
                                      order.paymentMethod === "nagad"
                                        ? "nagad"
                                        : "bkash"
                                    }
                                    size="sm"
                                  />
                                  <button
                                    type="button"
                                    onClick={(e) =>
                                      handleCopyText(
                                        order.transactionId,
                                        `trx_${order._id}`,
                                        e
                                      )
                                    }
                                    title="Copy TrxID"
                                    className="font-mono text-[11.5px] font-semibold text-slate-700 hover:text-slate-950 bg-slate-100/80 hover:bg-slate-200/70 px-2 py-0.5 rounded inline-flex items-center gap-1.5 transition-colors"
                                  >
                                    <span>{order.transactionId}</span>
                                    {copiedId === `trx_${order._id}` ? (
                                      <Check className="w-3 h-3 text-emerald-600" />
                                    ) : (
                                      <Copy className="w-3 h-3 text-slate-400" />
                                    )}
                                  </button>
                                </div>
                              </td>

                              {/* Single Unified Status Pill Selector */}
                              <td className="py-3 px-4 align-middle whitespace-nowrap">
                                {renderInteractiveStatusPill(order)}
                              </td>

                              {/* Amount */}
                              <td className="py-3 px-4 align-middle text-right whitespace-nowrap">
                                <span className="font-bold text-slate-950 tabular-nums inline-flex items-baseline gap-0.5 text-[13px]">
                                  <CurrencyIcon
                                    size={9.5}
                                    className="text-slate-600"
                                  />
                                  {formatNumber(order.totalAmount)}
                                </span>
                              </td>

                              {/* Clean Actions */}
                              <td className="py-3 px-4 align-middle text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={(e) =>
                                      openWhatsAppDeliveryModal(order, e)
                                    }
                                    className="h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                                  >
                                    <MessageCircle className="w-3 h-3" />
                                    <span>Deliver</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openOrderDrawer(order);
                                    }}
                                    title="View order details"
                                    className="h-7 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-700 hover:text-slate-950 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                                  >
                                    <Eye className="w-3 h-3" />
                                    <span>Details</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setDeleteTarget(order);
                                    }}
                                    title="Delete order"
                                    aria-label="Delete order"
                                    className="h-7 w-7 rounded-lg bg-slate-100 hover:bg-rose-600 text-slate-500 hover:text-white inline-flex items-center justify-center transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Clean Table Pagination Footer */}
                  <div className="px-4 py-3 border-t border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between sm:justify-start gap-3 text-slate-500">
                      <span className="tabular-nums">
                        Showing{" "}
                        <strong className="font-semibold text-slate-800">
                          {startIndex + 1}–
                          {Math.min(startIndex + pageSize, filteredOrders.length)}
                        </strong>{" "}
                        of{" "}
                        <strong className="font-semibold text-slate-800">
                          {filteredOrders.length}
                        </strong>{" "}
                        orders
                      </span>

                      <div className="inline-flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-400">Rows:</span>
                        <select
                          aria-label="Rows per page"
                          value={pageSize}
                          onChange={(e) => setPageSize(Number(e.target.value))}
                          className="h-7 px-2 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 focus:border-blue-600 focus:outline-none"
                        >
                          <option value={10}>10</option>
                          <option value={25}>25</option>
                          <option value={50}>50</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentPage((p) => Math.max(1, p - 1))
                        }
                        disabled={safePage <= 1}
                        className="h-8 px-2.5 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 transition-colors"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Prev</span>
                      </button>

                      <div className="flex items-center gap-1">
                        {pageNumbers.map((item, idx) =>
                          item === "ellipsis" ? (
                            <span
                              key={`el_${idx}`}
                              className="px-1.5 text-slate-400 select-none"
                            >
                              …
                            </span>
                          ) : (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setCurrentPage(item)}
                              className={cn(
                                "h-8 min-w-[32px] px-2 rounded-lg text-xs font-semibold tabular-nums transition-colors",
                                safePage === item
                                  ? "bg-slate-900 text-white shadow-sm"
                                  : "bg-white hover:bg-slate-100 border border-slate-200 text-slate-700"
                              )}
                            >
                              {item}
                            </button>
                          )
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setCurrentPage((p) => Math.min(totalPages, p + 1))
                        }
                        disabled={safePage >= totalPages}
                        className="h-8 px-2.5 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 transition-colors"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </section>
          )}
        </main>
      </div>

      {/* Spacious Centered Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => {
            setSelectedOrder(null);
            setConfirmingDrawerDelete(false);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl lg:max-w-4xl rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden animate-fade-in"
          >
            {/* Modal Header */}
            <div className="px-5 sm:px-7 py-4 sm:py-5 border-b border-slate-200 bg-slate-50/50 flex items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono text-lg sm:text-xl font-bold text-slate-950">
                      {selectedOrder.orderCode}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold",
                        STATUS_STYLE_MAP[modalStatus].pill
                      )}
                    >
                      <span
                        className={cn(
                          "w-2 h-2 rounded-full",
                          STATUS_STYLE_MAP[modalStatus].dot
                        )}
                      />
                      {STATUS_STYLE_MAP[modalStatus].label}
                    </span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-slate-500 mt-1 tabular-nums truncate">
                    Submitted {new Date(selectedOrder.createdAt).toLocaleString()} ({formatRelativeAge(selectedOrder.createdAt)}) • Updated {new Date(selectedOrder.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedOrder(null);
                  setConfirmingDrawerDelete(false);
                }}
                aria-label="Close modal"
                className="w-9 h-9 rounded-lg hover:bg-slate-200/70 text-slate-500 inline-flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal 2-Column Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {/* Left Column: Customer & Payment Verification */}
                <div className="space-y-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Customer Information
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            `${selectedOrder.customerName}\nPhone: ${selectedOrder.phone}\nEmail: ${selectedOrder.email}`,
                            `cust_${selectedOrder._id}`
                          )
                        }
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1"
                      >
                        {copiedId === `cust_${selectedOrder._id}` ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy all
                          </>
                        )}
                      </button>
                    </div>

                    <div className="rounded-xl border border-slate-200/90 p-4 sm:p-5 space-y-3 bg-slate-50/50">
                      <div className="text-base sm:text-lg font-bold text-slate-950">
                        {selectedOrder.customerName}
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70 text-sm">
                        <span className="text-slate-500 font-medium">WhatsApp</span>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={`https://wa.me/${formatWhatsAppPhone(selectedOrder.phone)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-emerald-700 font-semibold tabular-nums inline-flex items-center gap-1.5 hover:underline"
                          >
                            <MessageCircle className="w-4 h-4" />
                            {selectedOrder.phone}
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(
                                selectedOrder.phone,
                                `modal_ph_${selectedOrder._id}`
                              )
                            }
                            className="p-1.5 rounded hover:bg-slate-200/70 text-slate-400 hover:text-slate-700"
                          >
                            {copiedId === `modal_ph_${selectedOrder._id}` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70 text-sm">
                        <span className="text-slate-500 font-medium shrink-0">Email</span>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-slate-800 font-medium truncate">
                            {selectedOrder.email}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(
                                selectedOrder.email,
                                `modal_em_${selectedOrder._id}`
                              )
                            }
                            className="p-1.5 rounded hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 shrink-0"
                          >
                            {copiedId === `modal_em_${selectedOrder._id}` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Payment & Transaction
                    </span>
                    <div className="rounded-xl border border-slate-200/90 p-4 sm:p-5 space-y-3 bg-slate-50/50 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Gateway</span>
                        <PaymentBrandLogo
                          method={
                            selectedOrder.paymentMethod === "nagad"
                              ? "nagad"
                              : "bkash"
                          }
                          size="sm"
                        />
                      </div>
                      <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/70">
                        <span className="text-slate-500 font-medium">Sender Number</span>
                        <span className="font-semibold text-slate-900 tabular-nums">
                          {selectedOrder.senderNumber}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/70">
                        <span className="text-slate-500 font-medium">Transaction ID</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              selectedOrder.transactionId,
                              `drawer_trx_${selectedOrder._id}`
                            )
                          }
                          className="font-mono font-bold text-slate-950 bg-white border border-slate-200 px-3 py-1 rounded-lg inline-flex items-center gap-1.5 hover:border-slate-300"
                        >
                          <span>{selectedOrder.transactionId}</span>
                          {copiedId === `drawer_trx_${selectedOrder._id}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {selectedOrder.customerNote && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200/90 p-4 text-amber-950 text-sm">
                      <div className="font-bold text-amber-700 text-xs uppercase tracking-wider mb-1">
                        Customer Note
                      </div>
                      <p className="leading-relaxed">
                        {selectedOrder.customerNote}
                      </p>
                    </div>
                  )}
                </div>

                {/* Right Column: Order Receipt & Fulfillment Controls */}
                <div className="space-y-5">
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Ordered Plans & Pricing
                    </span>
                    <div className="rounded-xl border border-slate-200/90 p-4 sm:p-5 space-y-3 bg-slate-50/50 text-sm">
                      {selectedOrder.items.map((it, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <div className="min-w-0">
                            <div className="text-slate-950 font-semibold text-sm sm:text-[15px]">
                              {it.durationLabel}
                            </div>
                            <div className="text-xs sm:text-[13px] text-slate-500 tabular-nums inline-flex items-center gap-1 mt-0.5">
                              <CurrencyIcon size={9} />
                              <span>{formatNumber(it.unitPrice)}</span>
                              <span>× {it.quantity}</span>
                            </div>
                          </div>
                          <span className="ml-auto shrink-0 text-right font-bold text-slate-950 tabular-nums inline-flex items-baseline gap-0.5 text-base">
                            <CurrencyIcon size={10} className="text-slate-600" />
                            {formatNumber(it.lineTotal)}
                          </span>
                        </div>
                      ))}

                      <div className="pt-3 border-t border-slate-200 flex items-center justify-between font-bold text-slate-950 text-base sm:text-lg">
                        <span>Total Paid</span>
                        <span className="ml-auto shrink-0 text-right text-blue-700 tabular-nums inline-flex items-baseline gap-1">
                          <CurrencyIcon size={12} />
                          {formatNumber(selectedOrder.totalAmount)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 rounded-xl border border-slate-200/90 p-4 sm:p-5 bg-white">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                        Update Order Status
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            {
                              id: "pending",
                              label: "Pending",
                              activeClass:
                                "bg-amber-50 border-amber-400 text-amber-900 ring-1 ring-amber-400/40",
                            },
                            {
                              id: "processing",
                              label: "Processing",
                              activeClass:
                                "bg-blue-50 border-blue-500 text-blue-800 ring-1 ring-blue-500/30",
                            },
                            {
                              id: "completed",
                              label: "Completed",
                              activeClass:
                                "bg-emerald-50 border-emerald-500 text-emerald-800 ring-1 ring-emerald-500/30",
                            },
                            {
                              id: "cancelled",
                              label: "Cancelled",
                              activeClass:
                                "bg-rose-50 border-rose-400 text-rose-800 ring-1 ring-rose-400/30",
                            },
                          ] as {
                            id: OrderStatus;
                            label: string;
                            activeClass: string;
                          }[]
                        ).map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setModalStatus(st.id)}
                            className={cn(
                              "h-10 px-3 rounded-lg text-xs sm:text-sm font-semibold border inline-flex items-center justify-center gap-2 transition-all",
                              modalStatus === st.id
                                ? st.activeClass
                                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                            )}
                          >
                            <span
                              className={cn(
                                "w-2 h-2 rounded-full",
                                STATUS_STYLE_MAP[st.id].dot
                              )}
                            />
                            <span>{st.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                        Delivery / Admin Note (Visible in Order Tracker)
                      </label>
                      <textarea
                        rows={3}
                        value={modalNote}
                        onChange={(e) => setModalNote(e.target.value)}
                        placeholder="Delivered on WhatsApp! Account credentials or activation confirmed."
                        className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-600 focus:outline-none text-sm text-slate-900 placeholder:text-slate-400 resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 sm:px-7 py-4 border-t border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
              <div>
                {confirmingDrawerDelete ? (
                  <div className="inline-flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3 py-1.5">
                    <span className="text-xs font-semibold text-rose-800">
                      Confirm delete?
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmingDrawerDelete(false)}
                      className="h-7 px-2.5 rounded bg-white border border-slate-200 text-xs font-semibold text-slate-700"
                    >
                      No
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(selectedOrder)}
                      disabled={deleting}
                      className="h-7 px-3 rounded bg-rose-600 text-white text-xs font-semibold"
                    >
                      {deleting ? "..." : "Yes, Delete"}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingDrawerDelete(true)}
                    className="h-10 px-3.5 rounded-lg text-xs sm:text-sm font-semibold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={() => openWhatsAppDeliveryModal(selectedOrder)}
                  className="h-10 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Deliver via WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrder(null);
                    setConfirmingDrawerDelete(false);
                  }}
                  className="h-10 px-4 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSaveDrawerChanges}
                  disabled={savingOrder}
                  className="h-10 px-5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingOrder ? "Saving..." : "Save & Update"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Direct WhatsApp Delivery Composer Modal */}
      {deliverOrder && (
        <div className="fixed inset-0 z-[60] bg-slate-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSaveAndDeliverWhatsApp}
            className="w-full max-w-xl rounded-t-3xl sm:rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 max-h-[92vh] overflow-y-auto space-y-4 shadow-2xl animate-fade-in"
          >
            <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-950">
                    WhatsApp Delivery Composer
                  </h3>
                  <p className="text-xs text-slate-500">
                    Order{" "}
                    <strong className="text-slate-900 font-mono">
                      {deliverOrder.orderCode}
                    </strong>{" "}
                    •{" "}
                    <strong className="text-emerald-700 tabular-nums">
                      +{formatWhatsAppPhone(deliverOrder.phone)}
                    </strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeliverOrder(null)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Account Email / Username
                </label>
                <input
                  type="text"
                  required
                  value={deliverEmail}
                  onChange={(e) => setDeliverEmail(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-600 focus:outline-none text-xs sm:text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password / Invite Link / Activation Info
                </label>
                <input
                  type="text"
                  required
                  value={deliverPasswordOrLink}
                  onChange={(e) => setDeliverPasswordOrLink(e.target.value)}
                  placeholder="Enter password, invite URL, or activation status"
                  className="w-full h-9 px-3 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-600 focus:outline-none text-xs sm:text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Customer Guidance Note
                </label>
                <textarea
                  rows={2}
                  value={deliverExtraGuide}
                  onChange={(e) => setDeliverExtraGuide(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-600 focus:outline-none text-xs sm:text-sm text-slate-900 resize-none"
                />
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-3 space-y-1">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">
                Live WhatsApp Preview
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 leading-relaxed">
                {composedWhatsAppMessage}
              </pre>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeliverOrder(null)}
                className="h-9 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={deliverSending}
                className="flex-1 sm:flex-none h-9 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {deliverSending
                    ? "Completing..."
                    : "Complete & Open WhatsApp"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal (from Table / Mobile List) */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[65] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-2xl animate-fade-in"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-950">
                  Delete Order {deleteTarget.orderCode}?
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Permanently delete{" "}
                  <strong className="text-slate-700">
                    {deleteTarget.customerName}
                  </strong>
                  &apos;s order ({deleteTarget.transactionId})? This cannot be
                  undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="h-9 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteOrder(deleteTarget)}
                disabled={deleting}
                className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deleting ? "Deleting..." : "Delete Permanently"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Success / Error Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-sm z-[70] animate-fade-in"
        >
          <div
            className={cn(
              "flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-xl border text-xs sm:text-[13px] font-semibold",
              toast.type === "error"
                ? "bg-rose-950 text-rose-50 border-rose-800"
                : "bg-slate-900 text-white border-slate-800"
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={cn(
                  "w-5 h-5 rounded-full flex items-center justify-center shrink-0",
                  toast.type === "error"
                    ? "bg-rose-500/20 text-rose-400"
                    : "bg-emerald-500/20 text-emerald-400"
                )}
              >
                {toast.type === "error" ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
              </span>
              <span className="truncate">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white shrink-0 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
