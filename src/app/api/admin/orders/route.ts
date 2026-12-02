import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { listOrdersForAdmin } from "@/lib/orderRepository";

export async function GET(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? "";
    const status = searchParams.get("status") ?? "all";
    const paymentMethod = searchParams.get("paymentMethod") ?? "all";

    const data = await listOrdersForAdmin({ q, status, paymentMethod });
    return NextResponse.json(data);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch orders from database.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
