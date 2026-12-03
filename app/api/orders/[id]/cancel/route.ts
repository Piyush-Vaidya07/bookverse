import { NextResponse } from "next/server";
import { sendOrderStatusEmail } from "@/lib/email/resend";
import { createAdminClient, createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const eligible = ["Pending", "Confirmed", "Processing"].includes(order.order_status);
  if (!eligible) {
    return NextResponse.json(
      { error: `Orders in "${order.order_status}" status cannot be cancelled.` },
      { status: 400 }
    );
  }

  const { error } = await admin.rpc("cancel_order_atomic", {
    p_order_id: id,
    p_actor_id: user.id,
    p_is_admin: false,
    p_reason: "Cancelled by customer",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const addr = order.shipping_address as { email?: string; full_name?: string };
  if (addr?.email) {
    await sendOrderStatusEmail({
      to: addr.email,
      customerName: addr.full_name || "Reader",
      orderNumber: order.order_number,
      orderStatus: "Cancelled",
      totalAmount: Number(order.total_amount),
      userId: user.id,
    });
  }

  return NextResponse.json({ cancelled: true });
}
