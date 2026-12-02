import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { isMongoConfigured } from "@/lib/mongodb";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    admin,
    mongoConfigured: isMongoConfigured(),
  });
}
