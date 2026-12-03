import { NextResponse } from "next/server";
import { sendOrderStatusEmail } from "@/lib/email/resend";
import { getRazorpayClient, isRazorpayConfigured } from "@/lib/payments/razorpay";
import { getStripeClient, isStripeConfigured } from "@/lib/payments/stripe";
import { createAdminClient, createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/utils";
import { checkoutSchema } from "@/lib/validations/schemas";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in to place an order." }, { status: 401 });
  }

  if (!checkRateLimit(`order:${user.id}`, 10, 60_000)) {
    return NextResponse.json({ error: "Too many checkout requests. Please wait." }, { status: 429 });
  }

  const body = await request.json();
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid checkout information" },
      { status: 400 }
    );
  }

  const v = parsed.data;

  if (v.payment_method === "razorpay" && !isRazorpayConfigured()) {
    return NextResponse.json(
      { error: "Razorpay keys are not configured on the server. Choose Cash on Delivery or configure RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET." },
      { status: 400 }
    );
  }

  if (v.payment_method === "stripe" && !isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe is not enabled on this server." },
      { status: 400 }
    );
  }

  // Load items from user's server-side Supabase cart
  const { data: cart } = await supabase
    .from("carts")
    .select("id, cart_items(book_id, quantity)")
    .eq("user_id", user.id)
    .maybeSingle();

  const cartItems =
    (cart as { cart_items?: Array<{ book_id: string; quantity: number }> } | null)
      ?.cart_items ?? [];

  if (cartItems.length === 0) {
    return NextResponse.json({ error: "Your shopping cart is empty." }, { status: 400 });
  }

  const admin = createAdminClient();
  const shippingAddress = {
    full_name: v.full_name,
    email: v.email,
    phone: v.phone,
    address_line_1: v.address_line_1,
    address_line_2: v.address_line_2 || "",
    city: v.city,
    state: v.state,
    postal_code: v.postal_code,
    country: v.country,
  };

  // Call atomic PostgreSQL order creation RPC (calculates totals & deducts stock inside transaction)
  const { data: orderResult, error: rpcError } = await admin.rpc("create_order_atomic", {
    p_user_id: user.id,
    p_items: cartItems,
    p_shipping_address: shippingAddress,
    p_delivery_method: v.delivery_method,
    p_payment_method: v.payment_method,
    p_coupon_code: v.coupon_code || null,
    p_idempotency_key: v.idempotency_key || null,
  });

  if (rpcError || !orderResult) {
    return NextResponse.json(
      { error: rpcError?.message || "Could not create order." },
      { status: 400 }
    );
  }

  const orderId = orderResult.order_id as string;
  const orderNumber = orderResult.order_number as string;
  const totalAmount = Number(orderResult.total_amount);

  if (v.payment_method === "cod") {
    await sendOrderStatusEmail({
      to: v.email,
      customerName: v.full_name,
      orderNumber,
      orderStatus: "Confirmed",
      totalAmount,
      userId: user.id,
    });

    return NextResponse.json({
      orderId,
      orderNumber,
      totalAmount,
      paymentMethod: "cod",
    });
  }

  if (v.payment_method === "razorpay") {
    try {
      const razorpay = getRazorpayClient();
      const amountPaise = Math.round(totalAmount * 100);
      const rzpOrder = await razorpay.orders.create({
        amount: amountPaise,
        currency: "INR",
        receipt: orderNumber,
        notes: {
          order_id: orderId,
          order_number: orderNumber,
          user_id: user.id,
        },
      });

      await admin
        .from("payments")
        .update({
          provider_order_id: rzpOrder.id,
          payment_status: "Processing",
        })
        .eq("order_id", orderId);

      await admin
        .from("orders")
        .update({ payment_status: "Processing" })
        .eq("id", orderId);

      return NextResponse.json({
        orderId,
        orderNumber,
        totalAmount,
        paymentMethod: "razorpay",
        razorpay: {
          keyId: process.env.RAZORPAY_KEY_ID,
          razorpayOrderId: rzpOrder.id,
          amount: amountPaise,
          currency: "INR",
        },
      });
    } catch (err) {
      // Roll back order & restore stock if payment gateway order creation failed
      await admin.rpc("cancel_order_atomic", {
        p_order_id: orderId,
        p_actor_id: user.id,
        p_is_admin: true,
        p_reason: "Razorpay initialization failed",
      });
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? err.message
              : "Failed to initialize Razorpay payment.",
        },
        { status: 500 }
      );
    }
  }

  // Optional Stripe Checkout Session
  try {
    const stripe = getStripeClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: v.email,
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: `BOOKVERSE Order ${orderNumber}`,
            },
            unit_amount: Math.round(totalAmount * 100),
          },
          quantity: 1,
        },
      ],
      metadata: { order_id: orderId, order_number: orderNumber },
      success_url: `${siteUrl}/orders/${orderId}?payment=success`,
      cancel_url: `${siteUrl}/orders/${orderId}?payment=cancelled`,
    });

    await admin
      .from("payments")
      .update({ provider_order_id: session.id, payment_status: "Processing" })
      .eq("order_id", orderId);

    return NextResponse.json({
      orderId,
      orderNumber,
      totalAmount,
      paymentMethod: "stripe",
      stripeUrl: session.url,
    });
  } catch (err) {
    await admin.rpc("cancel_order_atomic", {
      p_order_id: orderId,
      p_actor_id: user.id,
      p_is_admin: true,
      p_reason: "Stripe initialization failed",
    });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Stripe initialization failed" },
      { status: 500 }
    );
  }
}
