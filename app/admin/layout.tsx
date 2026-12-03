import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { getCurrentUserAndProfile } from "@/lib/auth/session";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] p-6 text-center">
        <div className="max-w-md rounded-2xl border border-[#EDE5DC] bg-white p-8 shadow-soft space-y-2">
          <h1 className="font-serif text-2xl font-bold text-[#5B4636]">Supabase Not Configured</h1>
          <p className="text-sm text-muted-foreground">
            Set Supabase environment variables in <code>.env.local</code> to access the Admin
            Dashboard.
          </p>
        </div>
      </div>
    );
  }

  const { userId, profile } = await getCurrentUserAndProfile();
  if (!userId || !profile) {
    redirect("/login?redirect=/admin/dashboard");
  }
  if (profile.role !== "admin" || profile.is_suspended) {
    redirect("/?error=unauthorized");
  }

  const admin = createAdminClient();
  const [{ count: lowStockCount }, { count: pendingOrdersCount }] = await Promise.all([
    admin.from("books").select("id", { count: "exact", head: true }).lte("stock_quantity", 5),
    admin
      .from("orders")
      .select("id", { count: "exact", head: true })
      .in("order_status", ["Pending", "Confirmed"]),
  ]);

  return (
    <AdminShell
      profile={profile}
      lowStockCount={lowStockCount ?? 0}
      pendingOrdersCount={pendingOrdersCount ?? 0}
    >
      {children}
    </AdminShell>
  );
}
