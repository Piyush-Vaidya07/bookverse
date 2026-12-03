import { NextResponse } from "next/server";
import { createAdminClient, createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { orderId, reason } = await request.json();
  if (!orderId) return NextResponse.json({ error: "Order ID required" }, { status: 400 });

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, user_id, payment_status")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order || order.payment_status === "Paid") {
    return NextResponse.json({ ok: false });
  }

  await admin
    .from("payments")
    .update({ payment_status: "Failed", metadata: { reason: reason || "Cancelled by customer" } })
    .eq("order_id", orderId);

  await admin.from("orders").update({ payment_status: "Failed" }).eq("id", orderId);

  return NextResponse.json({ ok: true });
}
