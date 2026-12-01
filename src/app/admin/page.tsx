import { redirect } from "next/navigation";
import { getCurrentAdminSession } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getCurrentAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  return <AdminDashboardClient initialAdmin={admin} />;
}
