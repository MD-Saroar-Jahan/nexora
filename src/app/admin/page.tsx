import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { listOrdersForAdmin } from "@/lib/orderRepository";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const initialData = await listOrdersForAdmin();

  return <AdminDashboardClient admin={admin} initialData={initialData} />;
}
