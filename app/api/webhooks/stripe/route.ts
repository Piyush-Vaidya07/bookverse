import { NextResponse } from "next/server";
import { getStripeClient, isStripeConfigured } from "@/lib/payments/stripe";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isStripeConfigured() || !isSupabaseConfigured()) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = request.headers.get("stripe-signature");
  if (!webhookSecret || !sig) {
    return NextResponse.json({ error: "Missing webhook signature" }, { status: 400 });
  }

  const rawBody = await request.text();
  const stripe = getStripeClient();

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid Stripe signature" }, { status: 400 });
  }

  const admin = createAdminClient();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const orderId = session.metadata?.order_id;
    if (orderId) {
      await admin
        .from("payments")
        .update({
          payment_status: "Paid",
          transaction_id: (session.payment_intent as string) || session.id,
        })
        .eq("order_id", orderId);
      await admin
        .from("orders")
        .update({ payment_status: "Paid", order_status: "Confirmed" })
        .eq("id", orderId);
    }
  }

  return NextResponse.json({ received: true });
}
