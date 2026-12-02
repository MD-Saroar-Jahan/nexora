import fs from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectToDatabase, isMongoConfigured } from "@/lib/mongodb";
import { OrderModel, type IOrderDocument } from "@/models/Order";
import { AdminModel } from "@/models/Admin";
import { generateOrderCode } from "@/lib/utils";
import type {
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  PaymentMethodId,
} from "@/data/catalog";
import {
  computeSmartAnalytics,
  type DailyRevenuePoint,
} from "@/lib/orderAnalytics";

export type { DailyRevenuePoint };

export type StorageDriver = "mongodb" | "local-fallback";

export interface CreateOrderInput {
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
}

export interface DailyRevenuePoint {
  isoDate: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface AdminOrdersDashboardData {
  storageDriver: StorageDriver;
  orders: OrderRecord[];
  stats: {
    totalOrders: number;
    pendingOrders: number;
    processingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalRevenue: number;
  };
  revenueSeries: DailyRevenuePoint[];
}

const LOCAL_STORE_PATH = path.join(process.cwd(), ".data", "orders.local.json");

function serializeMongoOrder(doc: IOrderDocument | Record<string, unknown>): OrderRecord {
  const raw = "toObject" in doc && typeof doc.toObject === "function" ? doc.toObject() : doc;
  const r = raw as Record<string, unknown>;
  return {
    _id: String(r._id ?? ""),
    orderCode: String(r.orderCode ?? ""),
    customerName: String(r.customerName ?? ""),
    phone: String(r.phone ?? ""),
    email: String(r.email ?? ""),
    items: (Array.isArray(r.items) ? r.items : []) as OrderItemRecord[],
    subtotal: Number(r.subtotal ?? 0),
    discountAmount: Number(r.discountAmount ?? 0),
    couponCode: r.couponCode ? String(r.couponCode) : "",
    totalAmount: Number(r.totalAmount ?? 0),
    paymentMethod: (r.paymentMethod as PaymentMethodId) ?? "bkash",
    senderNumber: String(r.senderNumber ?? ""),
    transactionId: String(r.transactionId ?? ""),
    customerNote: r.customerNote ? String(r.customerNote) : "",
    status: (r.status as OrderStatus) ?? "pending",
    adminNote: r.adminNote ? String(r.adminNote) : "",
    createdAt: r.createdAt ? new Date(String(r.createdAt)).toISOString() : new Date().toISOString(),
    updatedAt: r.updatedAt ? new Date(String(r.updatedAt)).toISOString() : new Date().toISOString(),
  };
}

async function readLocalOrders(): Promise<OrderRecord[]> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalOrders(orders: OrderRecord[]): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(orders, null, 2), "utf-8");
}

function normalizeDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

function buildDashboardAnalytics(allOrders: OrderRecord[]): {
  stats: AdminOrdersDashboardData["stats"];
  revenueSeries: DailyRevenuePoint[];
} {
  const analytics = computeSmartAnalytics(allOrders);
  return {
    stats: {
      totalOrders: analytics.stats.totalOrders,
      pendingOrders: analytics.stats.pendingOrders,
      processingOrders: analytics.stats.processingOrders,
      completedOrders: analytics.stats.completedOrders,
      cancelledOrders: analytics.stats.cancelledOrders,
      totalRevenue: analytics.stats.totalRevenue,
    },
    revenueSeries: analytics.revenueSeries,
  };
}

export async function createOrderRecord(
  input: CreateOrderInput
): Promise<{ order: OrderRecord; storageDriver: StorageDriver }> {
  const normalizedTrx = input.transactionId.trim().toUpperCase();

  if (isMongoConfigured()) {
    await connectToDatabase();

    const duplicate = await OrderModel.findOne({ transactionId: normalizedTrx }).lean();
    if (duplicate) {
      throw new Error(
        "This Transaction ID (TrxID) has already been submitted. Please verify your TrxID."
      );
    }

    let orderCode = generateOrderCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await OrderModel.exists({ orderCode });
      if (!exists) break;
      orderCode = generateOrderCode();
    }

    const created = await OrderModel.create({
      ...input,
      orderCode,
      transactionId: normalizedTrx,
      status: "pending",
    });

    return {
      order: serializeMongoOrder(created),
      storageDriver: "mongodb",
    };
  }

  // Temporary local JSON store until MONGODB_URI is populated in .env.local
  const existing = await readLocalOrders();
  if (existing.some((o) => o.transactionId.toUpperCase() === normalizedTrx)) {
    throw new Error(
      "This Transaction ID (TrxID) has already been submitted. Please verify your TrxID."
    );
  }

  const now = new Date().toISOString();
  const newOrder: OrderRecord = {
    _id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    orderCode: generateOrderCode(),
    customerName: input.customerName.trim(),
    phone: input.phone.trim(),
    email: input.email.trim().toLowerCase(),
    items: input.items,
    subtotal: input.subtotal,
    discountAmount: input.discountAmount,
    couponCode: input.couponCode || "",
    totalAmount: input.totalAmount,
    paymentMethod: input.paymentMethod,
    senderNumber: input.senderNumber.trim(),
    transactionId: normalizedTrx,
    customerNote: input.customerNote?.trim() || "",
    status: "pending",
    adminNote: "",
    createdAt: now,
    updatedAt: now,
  };

  existing.unshift(newOrder);
  await writeLocalOrders(existing);

  return {
    order: newOrder,
    storageDriver: "local-fallback",
  };
}

export async function trackOrderByCodeAndPhone(
  orderCode: string,
  phone: string
): Promise<OrderRecord | null> {
  const cleanCode = orderCode.trim().toUpperCase();
  const inputDigits = normalizeDigits(phone);
  if (!cleanCode || inputDigits.length < 6) {
    return null;
  }
  const suffix = inputDigits.slice(-6);

  if (isMongoConfigured()) {
    await connectToDatabase();
    const doc = await OrderModel.findOne({ orderCode: cleanCode }).lean();
    if (!doc) return null;
    const record = serializeMongoOrder(doc as unknown as Record<string, unknown>);
    const storedDigits = normalizeDigits(record.phone);
    if (!storedDigits.endsWith(suffix)) return null;
    return record;
  }

  const orders = await readLocalOrders();
  const found = orders.find((o) => o.orderCode.toUpperCase() === cleanCode);
  if (!found) return null;
  if (!normalizeDigits(found.phone).endsWith(suffix)) return null;
  return found;
}

export async function listOrdersForAdmin(filters?: {
  q?: string;
  status?: string;
  paymentMethod?: string;
}): Promise<AdminOrdersDashboardData> {
  let allOrders: OrderRecord[] = [];
  let storageDriver: StorageDriver = "local-fallback";

  if (isMongoConfigured()) {
    await connectToDatabase();
    storageDriver = "mongodb";
    const docs = await OrderModel.find({}).sort({ createdAt: -1 }).limit(500).lean();
    allOrders = docs.map((d) => serializeMongoOrder(d as unknown as Record<string, unknown>));
  } else {
    allOrders = await readLocalOrders();
    allOrders.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const { stats, revenueSeries } = buildDashboardAnalytics(allOrders);

  const q = filters?.q?.trim().toLowerCase() ?? "";
  const statusFilter = filters?.status?.trim().toLowerCase() ?? "all";
  const pmFilter = filters?.paymentMethod?.trim().toLowerCase() ?? "all";

  const filtered = allOrders.filter((order) => {
    if (statusFilter && statusFilter !== "all" && order.status !== statusFilter) {
      return false;
    }
    if (pmFilter && pmFilter !== "all" && order.paymentMethod !== pmFilter) {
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
        ...order.items.map((it) => it.name),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return {
    storageDriver,
    orders: filtered,
    stats,
    revenueSeries,
  };
}

export async function updateOrderByAdmin(
  id: string,
  updates: { status?: OrderStatus; adminNote?: string }
): Promise<OrderRecord | null> {
  if (isMongoConfigured()) {
    await connectToDatabase();
    const updateFields: Record<string, unknown> = {};
    if (updates.status) updateFields.status = updates.status;
    if (typeof updates.adminNote === "string") {
      updateFields.adminNote = updates.adminNote.trim();
    }

    const updated =
      (mongoose.Types.ObjectId.isValid(id)
        ? await OrderModel.findByIdAndUpdate(id, updateFields, { new: true }).lean()
        : null) ||
      (await OrderModel.findOneAndUpdate({ orderCode: id }, updateFields, {
        new: true,
      }).lean());

    if (!updated) return null;
    return serializeMongoOrder(updated as unknown as Record<string, unknown>);
  }

  const orders = await readLocalOrders();
  const index = orders.findIndex((o) => o._id === id || o.orderCode === id);
  if (index === -1) return null;

  if (updates.status) orders[index].status = updates.status;
  if (typeof updates.adminNote === "string") {
    orders[index].adminNote = updates.adminNote.trim();
  }
  orders[index].updatedAt = new Date().toISOString();
  await writeLocalOrders(orders);
  return orders[index];
}

export async function deleteOrderByAdmin(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await connectToDatabase();
    const res =
      (mongoose.Types.ObjectId.isValid(id)
        ? await OrderModel.findByIdAndDelete(id)
        : null) ||
      (await OrderModel.findOneAndDelete({ orderCode: id }));
    return Boolean(res);
  }

  const orders = await readLocalOrders();
  const next = orders.filter((o) => o._id !== id && o.orderCode !== id);
  if (next.length === orders.length) return false;
  await writeLocalOrders(next);
  return true;
}

export async function verifyAdminCredentials(
  emailInput: string,
  passwordInput: string
): Promise<{ email: string; name: string; role: string } | null> {
  const email = emailInput.trim().toLowerCase();
  const envEmail = (process.env.ADMIN_EMAIL || "admin@nexora.ai").trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD || "NexoraAdmin@2026";

  if (isMongoConfigured()) {
    await connectToDatabase();

    // Seed initial admin in MongoDB if none exists yet
    const count = await AdminModel.countDocuments();
    if (count === 0) {
      const passwordHash = await bcrypt.hash(envPassword, 10);
      await AdminModel.create({
        email: envEmail,
        passwordHash,
        name: "Nexora AI Admin",
        role: "superadmin",
      });
    }

    const adminDoc = await AdminModel.findOne({ email }).lean();
    if (adminDoc) {
      const valid = await bcrypt.compare(passwordInput, adminDoc.passwordHash);
      if (valid) {
        return {
          email: adminDoc.email,
          name: adminDoc.name || "Nexora AI Admin",
          role: adminDoc.role || "superadmin",
        };
      }
    }
  }

  // Fallback / env credential verification
  if (email === envEmail && passwordInput === envPassword) {
    return {
      email: envEmail,
      name: "Nexora AI Admin",
      role: "superadmin",
    };
  }

  return null;
}
