import { NextResponse } from "next/server";
import {
  resolveCatalogUnitPrice,
  type OrderItemRecord,
  type PaymentMethodId,
} from "@/data/catalog";
import { createOrderRecord } from "@/lib/orderRepository";

const ALLOWED_PAYMENT_METHODS: PaymentMethodId[] = ["bkash", "nagad"];

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const customerName = String(body.customerName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const paymentMethod = String(body.paymentMethod ?? "").toLowerCase() as PaymentMethodId;
    const senderNumber = String(body.senderNumber ?? "").trim();
    const transactionId = String(body.transactionId ?? "").trim().toUpperCase();
    const customerNote = String(body.customerNote ?? "").trim();
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (customerName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name (আপনার নাম লিখুন)." },
        { status: 400 }
      );
    }

    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      return NextResponse.json(
        { error: "Please enter a valid WhatsApp / mobile number." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Please select a valid payment method." },
        { status: 400 }
      );
    }

    if (senderNumber.replace(/\D/g, "").length < 4) {
      return NextResponse.json(
        { error: "Please enter the sender payment number (যে নাম্বার থেকে পেমেন্ট করেছেন)." },
        { status: 400 }
      );
    }

    if (transactionId.length < 5 || transactionId.length > 32) {
      return NextResponse.json(
        { error: "Please enter a valid Transaction ID (TrxID)." },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one subscription plan before submitting." },
        { status: 400 }
      );
    }

    const verifiedItems: OrderItemRecord[] = [];
    for (const raw of rawItems) {
      const productId = String(raw.productId ?? "");
      const durationId = String(raw.durationId ?? "default");
      const quantity = Math.max(1, Math.min(20, Math.floor(Number(raw.quantity ?? 1))));

      const resolved = resolveCatalogUnitPrice(productId, durationId);
      if (!resolved) {
        return NextResponse.json(
          { error: `Unknown product selected (${productId}). Please refresh and try again.` },
          { status: 400 }
        );
      }

      verifiedItems.push({
        productId,
        name: resolved.name,
        durationId,
        durationLabel: resolved.durationLabel,
        unitPrice: resolved.unitPrice,
        quantity,
        lineTotal: resolved.unitPrice * quantity,
      });
    }

    const subtotal = verifiedItems.reduce((acc, item) => acc + item.lineTotal, 0);

    const { order, storageDriver } = await createOrderRecord({
      customerName,
      phone,
      email,
      items: verifiedItems,
      subtotal,
      discountAmount: 0,
      couponCode: "",
      totalAmount: subtotal,
      paymentMethod,
      senderNumber,
      transactionId,
      customerNote,
    });

    return NextResponse.json(
      {
        message: "Order submitted successfully!",
        order,
        storageDriver,
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to submit order. Please try again.";
    const isClientError = message.includes("Transaction ID");
    return NextResponse.json(
      { error: message },
      { status: isClientError ? 409 : 500 }
    );
  }
}
