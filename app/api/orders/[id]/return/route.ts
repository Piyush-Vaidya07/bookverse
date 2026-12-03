import { NextResponse } from "next/server";
import { sendOrderStatusEmail } from "@/lib/email/resend";
import { createAdminClient, createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function POST(
  request: Request,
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

  const body = await request.json();
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (reason.length < 5) {
    return NextResponse.json({ error: "Please provide a brief return reason." }, { status: 400 });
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

  if (order.order_status !== "Delivered") {
    return NextResponse.json(
      { error: "Only delivered orders are eligible for return requests." },
      { status: 400 }
    );
  }

  const { error } = await admin
    .from("orders")
    .update({ order_status: "Return Requested", return_reason: reason })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const addr = order.shipping_address as { email?: string; full_name?: string };
  if (addr?.email) {
    await sendOrderStatusEmail({
      to: addr.email,
      customerName: addr.full_name || "Reader",
      orderNumber: order.order_number,
      orderStatus: "Return Requested",
      totalAmount: Number(order.total_amount),
      userId: user.id,
    });
  }

  return NextResponse.json({ requested: true });
}
