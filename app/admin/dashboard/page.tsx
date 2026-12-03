import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  Clock,
  IndianRupee,
  ShoppingCart,
  Users,
} from "lucide-react";
import { BarTrendChart, HorizontalBreakdownChart } from "@/components/admin/analytics-charts";
import { Badge } from "@/components/ui/badge";
import { createAdminClient } from "@/lib/supabase/server";
import { formatDate, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = createAdminClient();

  const [
    { data: orders },
    { count: totalCustomers },
    { count: totalBooks },
    { data: lowStockBooks },
    { data: bestsellers },
    { data: orderItemsWithCategory },
  ] = await Promise.all([
    admin
      .from("orders")
      .select("id, order_number, total_amount, payment_status, order_status, created_at, shipping_address")
      .order("created_at", { ascending: false }),
    admin.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
    admin.from("books").select("id", { count: "exact", head: true }),
    admin
      .from("books")
      .select("id, title, stock_quantity, selling_price")
      .lte("stock_quantity", 5)
      .order("stock_quantity", { ascending: true })
      .limit(6),
    admin
      .from("books")
      .select("id, title, sales_count, selling_price, stock_quantity")
      .order("sales_count", { ascending: false })
      .limit(5),
    admin
      .from("order_items")
      .select("total_price, book:books(category:categories(name)), order:orders!inner(order_status)")
      .neq("order.order_status", "Cancelled"),
  ]);

  const allOrders = orders ?? [];
  const validOrders = allOrders.filter((o) => o.order_status !== "Cancelled");
  const totalRevenue = validOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
  const pendingOrders = allOrders.filter((o) =>
    ["Pending", "Confirmed", "Processing"].includes(o.order_status)
  ).length;

  // Monthly sales (last 6 months)
  const monthBuckets = new Map<string, number>();
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleString("en-US", { month: "short" });
    monthBuckets.set(label, 0);
  }
  for (const o of validOrders) {
    const d = new Date(o.created_at);
    const label = d.toLocaleString("en-US", { month: "short" });
    if (monthBuckets.has(label)) {
      monthBuckets.set(label, (monthBuckets.get(label) ?? 0) + Number(o.total_amount));
    }
  }
  const monthlyRevenueData = Array.from(monthBuckets.entries()).map(([label, value]) => ({
    label,
    value,
  }));

  // Weekly orders (last 7 days)
  const dayBuckets = new Map<string, number>();
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    dayBuckets.set(label, 0);
  }
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  for (const o of allOrders) {
    const d = new Date(o.created_at);
    if (d >= sevenDaysAgo) {
      const label = d.toLocaleDateString("en-US", { weekday: "short" });
      if (dayBuckets.has(label)) {
        dayBuckets.set(label, (dayBuckets.get(label) ?? 0) + 1);
      }
    }
  }
  const weeklyOrdersData = Array.from(dayBuckets.entries()).map(([label, value]) => ({
    label,
    value,
  }));

  // Category-wise sales
  const catMap = new Map<string, number>();
  for (const row of (orderItemsWithCategory ?? []) as unknown as Array<{
    total_price: number;
    book: { category: { name: string } | Array<{ name: string }> | null } | Array<{ category: { name: string } | Array<{ name: string }> | null }> | null;
  }>) {
    const bookObj = Array.isArray(row.book) ? row.book[0] : row.book;
    const catObj = bookObj?.category
      ? Array.isArray(bookObj.category)
        ? bookObj.category[0]
        : bookObj.category
      : null;
    const catName = catObj?.name || "Other";
    catMap.set(catName, (catMap.get(catName) ?? 0) + Number(row.total_price));
  }
  const categorySalesData = Array.from(catMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, value]) => ({ label, value }));

  const statCards = [
    {
      label: "Total Revenue",
      value: formatPrice(totalRevenue),
      icon: IndianRupee,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Total Orders",
      value: String(allOrders.length),
      icon: ShoppingCart,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Total Customers",
      value: String(totalCustomers ?? 0),
      icon: Users,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Total Books",
      value: String(totalBooks ?? 0),
      icon: BookOpen,
      color: "bg-[#EDE5DC] text-[#5B4636]",
    },
    {
      label: "Pending Orders",
      value: String(pendingOrders),
      icon: Clock,
      color: "bg-orange-50 text-orange-700",
    },
    {
      label: "Low-Stock Books",
      value: String(lowStockBooks?.length ?? 0),
      icon: AlertTriangle,
      color: "bg-red-50 text-red-700",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#252525]">Dashboard Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Live store metrics, inventory alerts, and revenue analytics from Supabase.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#EDE5DC] bg-white p-4 shadow-soft space-y-2"
            >
              <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${card.color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-xs text-muted-foreground">{card.label}</p>
              <p className="font-serif text-2xl font-bold text-[#252525]">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <BarTrendChart
          title="Monthly Sales & Revenue"
          subtitle="Last 6 months gross revenue"
          data={monthlyRevenueData}
          isCurrency
          barColor="#5B4636"
        />
        <BarTrendChart
          title="Weekly Orders"
          subtitle="Orders placed over the past 7 days"
          data={weeklyOrdersData}
          barColor="#E9A23B"
        />
        <HorizontalBreakdownChart
          title="Category-wise Sales"
          subtitle="Top performing book genres"
          data={categorySalesData}
        />
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-7 rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-[#5B4636]">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-[#5B4636] hover:underline">
              Manage Orders →
            </Link>
          </div>
          {allOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#EDE5DC] text-left text-xs text-muted-foreground">
                    <th className="pb-2">Order #</th>
                    <th className="pb-2">Customer</th>
                    <th className="pb-2">Total</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE5DC]/60">
                  {allOrders.slice(0, 6).map((o) => {
                    const addr = o.shipping_address as { full_name?: string };
                    return (
                      <tr key={o.id}>
                        <td className="py-2.5 font-mono text-xs font-semibold">{o.order_number}</td>
                        <td className="py-2.5">{addr?.full_name || "Customer"}</td>
                        <td className="py-2.5 font-semibold">{formatPrice(o.total_amount)}</td>
                        <td className="py-2.5">
                          <Badge variant="secondary">{o.order_status}</Badge>
                        </td>
                        <td className="py-2.5 text-xs text-muted-foreground">
                          {formatDate(o.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock & Best-Selling */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-[#5B4636]">Low-Stock Alerts</h2>
              <Link href="/admin/inventory" className="text-xs font-semibold text-[#5B4636] hover:underline">
                Restock →
              </Link>
            </div>
            {(lowStockBooks ?? []).length === 0 ? (
              <p className="text-xs text-muted-foreground">All books have healthy inventory.</p>
            ) : (
              <div className="space-y-2">
                {(lowStockBooks ?? []).map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs"
                  >
                    <span className="font-medium truncate pr-2">{b.title}</span>
                    <Badge variant={b.stock_quantity === 0 ? "destructive" : "warning"}>
                      {b.stock_quantity} left
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-3">
            <h2 className="font-serif text-lg font-semibold text-[#5B4636]">Best-Selling Books</h2>
            <div className="space-y-2">
              {(bestsellers ?? []).map((b) => (
                <div key={b.id} className="flex items-center justify-between text-xs border-b border-[#EDE5DC]/60 pb-2 last:border-0">
                  <span className="font-medium truncate pr-2">{b.title}</span>
                  <span className="font-semibold text-[#5B4636] shrink-0">
                    {b.sales_count} sold
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
