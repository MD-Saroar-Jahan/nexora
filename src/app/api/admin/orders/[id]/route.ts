import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { deleteOrderByAdmin, updateOrderByAdmin } from "@/lib/orderRepository";
import type { OrderStatus } from "@/data/catalog";

const VALID_STATUSES: OrderStatus[] = [
  "pending",
  "processing",
  "completed",
  "cancelled",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const updates: { status?: OrderStatus; adminNote?: string } = {};
    if (body.status !== undefined) {
      const nextStatus = String(body.status) as OrderStatus;
      if (!VALID_STATUSES.includes(nextStatus)) {
        return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
      }
      updates.status = nextStatus;
    }

    if (body.adminNote !== undefined) {
      updates.adminNote = String(body.adminNote);
    }

    const updated = await updateOrderByAdmin(id, updates);
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ message: "Order updated", order: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const deleted = await deleteOrderByAdmin(id);
    if (!deleted) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ message: "Order deleted successfully." });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
