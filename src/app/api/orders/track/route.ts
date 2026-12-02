import { NextResponse } from "next/server";
import { trackOrderByCodeAndPhone } from "@/lib/orderRepository";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderCode = searchParams.get("orderCode") ?? "";
    const phone = searchParams.get("phone") ?? "";

    if (!orderCode.trim() || !phone.trim()) {
      return NextResponse.json(
        { error: "Please provide both Order ID (e.g. NX-123456) and Phone Number." },
        { status: 400 }
      );
    }

    const order = await trackOrderByCodeAndPhone(orderCode, phone);
    if (!order) {
      return NextResponse.json(
        { error: "No matching order found. Please check your Order ID and Phone Number." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      order: {
        orderCode: order.orderCode,
        customerName: order.customerName,
        items: order.items,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        status: order.status,
        adminNote: order.adminNote || "",
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to check order status right now." },
      { status: 500 }
    );
  }
}
