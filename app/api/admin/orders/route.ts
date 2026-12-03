import { NextResponse } from "next/server";
import { sendOrderStatusEmail } from "@/lib/email/resend";
import { requireAdminUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createAdminClient();
  const { data: orders } = await admin
    .from("orders")
    .select("*, order_items(*), payments(*), profile:profiles(full_name, email, phone)")
    .order("created_at", { ascending: false });

  return NextResponse.json({ orders: orders ?? [] });
}

export async function PATCH(request: Request) {
  let adminId: string;
  try {
    const res = await requireAdminUser();
    adminId = res.userId;
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { id, order_status, payment_status, tracking_number, shipping_carrier } = body;
  if (!id) return NextResponse.json({ error: "Order ID required" }, { status: 400 });

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!existing) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  if (order_status === "Cancelled" && existing.order_status !== "Cancelled") {
    const { error: cancelErr } = await admin.rpc("cancel_order_atomic", {
      p_order_id: id,
      p_actor_id: adminId,
      p_is_admin: true,
      p_reason: "Cancelled by administrator",
    });
    if (cancelErr) return NextResponse.json({ error: cancelErr.message }, { status: 400 });
  } else {
    const updates: Record<string, unknown> = {};
    if (order_status) updates.order_status = order_status;
    if (payment_status) updates.payment_status = payment_status;
    if (tracking_number !== undefined) updates.tracking_number = tracking_number;
    if (shipping_carrier !== undefined) updates.shipping_carrier = shipping_carrier;

    const { error } = await admin.from("orders").update(updates).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    if (payment_status) {
      await admin.from("payments").update({ payment_status }).eq("order_id", id);
    }
  }

  const addr = existing.shipping_address as { email?: string; full_name?: string };
  if (addr?.email && order_status && order_status !== existing.order_status) {
    await sendOrderStatusEmail({
      to: addr.email,
      customerName: addr.full_name || "Reader",
      orderNumber: existing.order_number,
      orderStatus: order_status,
      totalAmount: Number(existing.total_amount),
      trackingNumber: tracking_number ?? existing.tracking_number,
      userId: existing.user_id,
    });
  }

  return NextResponse.json({ updated: true });
}
