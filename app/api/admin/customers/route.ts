import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createAdminClient();
  const [{ data: profiles }, { data: orders }] = await Promise.all([
    admin
      .from("profiles")
      .select("id, full_name, email, phone, avatar_url, role, is_suspended, created_at")
      .order("created_at", { ascending: false }),
    admin
      .from("orders")
      .select("id, user_id, order_number, total_amount, order_status, payment_status, created_at"),
  ]);

  const ordersByUser = new Map<string, typeof orders>();
  for (const o of orders ?? []) {
    const list = ordersByUser.get(o.user_id) ?? [];
    list.push(o);
    ordersByUser.set(o.user_id, list);
  }

  const customers = (profiles ?? []).map((p) => {
    const userOrders = ordersByUser.get(p.id) ?? [];
    const totalSpent = userOrders
      .filter((o) => o.order_status !== "Cancelled")
      .reduce((sum, o) => sum + Number(o.total_amount), 0);
    return {
      ...p,
      order_count: userOrders.length,
      total_spent: totalSpent,
      recent_orders: userOrders.slice(0, 5),
    };
  });

  return NextResponse.json({ customers });
}

export async function PATCH(request: Request) {
  let adminId: string;
  try {
    const res = await requireAdminUser();
    adminId = res.userId;
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id, is_suspended } = await request.json();
  if (!id || typeof is_suspended !== "boolean") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (id === adminId) {
    return NextResponse.json({ error: "Cannot suspend your own admin account" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin.from("profiles").update({ is_suspended }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ updated: true });
}
