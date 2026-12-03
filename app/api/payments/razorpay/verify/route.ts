import { NextResponse } from "next/server";
import { sendOrderStatusEmail, sendTransactionalEmail } from "@/lib/email/resend";
import { verifyRazorpayPaymentSignature } from "@/lib/payments/razorpay";
import { createAdminClient, createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { z } from "zod";

const verifySchema = z.object({
  orderId: z.string().uuid(),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(request: Request) {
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
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment verification payload" }, { status: 400 });
  }

  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

  const isValid = verifyRazorpayPaymentSignature({
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
  });

  const admin = createAdminClient();

  const { data: order } = await admin
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (!isValid) {
    await admin
      .from("payments")
      .update({ payment_status: "Failed", metadata: { reason: "Invalid HMAC signature" } })
      .eq("order_id", orderId);

    await admin.from("orders").update({ payment_status: "Failed" }).eq("id", orderId);

    return NextResponse.json({ error: "Payment signature verification failed" }, { status: 400 });
  }

  // Idempotency: prevent duplicate confirmation if already paid
  if (order.payment_status === "Paid") {
    return NextResponse.json({ verified: true, alreadyPaid: true, orderId });
  }

  await admin
    .from("payments")
    .update({
      transaction_id: razorpay_payment_id,
      provider_order_id: razorpay_order_id,
      payment_status: "Paid",
      metadata: {
        razorpay_order_id,
        razorpay_payment_id,
        verified_at: new Date().toISOString(),
      },
    })
    .eq("order_id", orderId);

  await admin
    .from("orders")
    .update({
      payment_status: "Paid",
      order_status: "Confirmed",
    })
    .eq("id", orderId);

  const addr = order.shipping_address as { email?: string; full_name?: string };
  if (addr?.email) {
    await sendTransactionalEmail({
      to: addr.email,
      subject: `Payment Receipt — ${order.order_number}`,
      eventType: "payment_confirmation",
      userId: user.id,
      html: `
        <p>Hello ${addr.full_name || "Reader"},</p>
        <p>We received your payment of <strong>₹${Number(order.total_amount).toFixed(2)}</strong> via Razorpay.</p>
        <p>Transaction Reference: <strong>${razorpay_payment_id}</strong></p>
      `,
    });
    await sendOrderStatusEmail({
      to: addr.email,
      customerName: addr.full_name || "Reader",
      orderNumber: order.order_number,
      orderStatus: "Confirmed",
      totalAmount: Number(order.total_amount),
      userId: user.id,
    });
  }

  return NextResponse.json({ verified: true, orderId, transactionId: razorpay_payment_id });
}
