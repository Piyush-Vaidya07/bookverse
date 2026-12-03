import { NextResponse } from "next/server";
import { createAdminClient, createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/utils";
import { z } from "zod";

const validateSchema = z.object({
  code: z.string().trim().min(1),
  subtotal: z.number().min(0),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`coupon:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many coupon attempts." }, { status: 429 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  const body = await request.json();
  const parsed = validateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid coupon request." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admin = createAdminClient();
  const { data: coupon } = await admin
    .from("coupons")
    .select("*")
    .ilike("code", parsed.data.code.trim())
    .maybeSingle();

  if (!coupon || !coupon.is_active) {
    return NextResponse.json({ error: "Invalid or inactive coupon code." }, { status: 400 });
  }

  const now = new Date();
  if (new Date(coupon.start_date) > now) {
    return NextResponse.json({ error: "This coupon is not active yet." }, { status: 400 });
  }
  if (coupon.expiry_date && new Date(coupon.expiry_date) < now) {
    return NextResponse.json({ error: "This coupon has expired." }, { status: 400 });
  }
  if (parsed.data.subtotal < Number(coupon.minimum_purchase)) {
    return NextResponse.json(
      { error: `Minimum purchase of ₹${coupon.minimum_purchase} required.` },
      { status: 400 }
    );
  }

  if (coupon.usage_limit) {
    const { count } = await admin
      .from("coupon_usages")
      .select("id", { count: "exact", head: true })
      .eq("coupon_id", coupon.id);
    if ((count ?? 0) >= coupon.usage_limit) {
      return NextResponse.json({ error: "Coupon usage limit reached." }, { status: 400 });
    }
  }

  if (coupon.per_user_limit && user) {
    const { count } = await admin
      .from("coupon_usages")
      .select("id", { count: "exact", head: true })
      .eq("coupon_id", coupon.id)
      .eq("user_id", user.id);
    if ((count ?? 0) >= coupon.per_user_limit) {
      return NextResponse.json(
        { error: "You have already reached the usage limit for this coupon." },
        { status: 400 }
      );
    }
  }

  let discount = 0;
  if (coupon.discount_type === "percentage") {
    discount = Math.round((parsed.data.subtotal * Number(coupon.discount_value)) / 100);
    if (coupon.maximum_discount !== null) {
      discount = Math.min(discount, Number(coupon.maximum_discount));
    }
  } else {
    discount = Math.min(Number(coupon.discount_value), parsed.data.subtotal);
  }

  return NextResponse.json({
    valid: true,
    code: coupon.code,
    discount,
    description: coupon.description,
  });
}
