import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/razorpay";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  const payload = JSON.parse(rawBody);
  const event = payload.event as string;
  const paymentEntity = payload.payload?.payment?.entity;

  if (!paymentEntity) {
    return NextResponse.json({ received: true });
  }

  const admin = createAdminClient();
  const rzpOrderId = paymentEntity.order_id as string | undefined;
  const rzpPaymentId = paymentEntity.id as string | undefined;

  if (!rzpOrderId) return NextResponse.json({ received: true });

  const { data: paymentRow } = await admin
    .from("payments")
    .select("id, order_id, payment_status")
    .eq("provider_order_id", rzpOrderId)
    .maybeSingle();

  if (!paymentRow) return NextResponse.json({ received: true });

  if (event === "payment.captured" && paymentRow.payment_status !== "Paid") {
    await admin
      .from("payments")
      .update({
        payment_status: "Paid",
        transaction_id: rzpPaymentId,
        metadata: paymentEntity,
      })
      .eq("id", paymentRow.id);

    await admin
      .from("orders")
      .update({ payment_status: "Paid", order_status: "Confirmed" })
      .eq("id", paymentRow.order_id);
  } else if (event === "payment.failed" && paymentRow.payment_status !== "Paid") {
    await admin
      .from("payments")
      .update({ payment_status: "Failed", metadata: paymentEntity })
      .eq("id", paymentRow.id);

    await admin
      .from("orders")
      .update({ payment_status: "Failed" })
      .eq("id", paymentRow.order_id);
  } else if (event === "refund.created") {
    await admin
      .from("payments")
      .update({ payment_status: "Refunded", metadata: paymentEntity })
      .eq("id", paymentRow.id);

    await admin
      .from("orders")
      .update({ payment_status: "Refunded" })
      .eq("id", paymentRow.order_id);
  }

  return NextResponse.json({ received: true });
}
