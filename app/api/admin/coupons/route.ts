import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/server";
import { couponSchema } from "@/lib/validations/schemas";

export async function GET() {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createAdminClient();
  const [{ data: coupons }, { data: usages }] = await Promise.all([
    admin.from("coupons").select("*").order("created_at", { ascending: false }),
    admin.from("coupon_usages").select("coupon_id"),
  ]);

  const counts = new Map<string, number>();
  for (const u of usages ?? []) {
    counts.set(u.coupon_id, (counts.get(u.coupon_id) ?? 0) + 1);
  }

  return NextResponse.json({
    coupons: (coupons ?? []).map((c) => ({ ...c, usage_count: counts.get(c.id) ?? 0 })),
  });
}

export async function POST(request: Request) {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid coupon fields" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data: coupon, error } = await admin
    .from("coupons")
    .insert({
      ...parsed.data,
      expiry_date: parsed.data.expiry_date || null,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ coupon }, { status: 201 });
}

export async function PATCH(request: Request) {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id, is_active } = await request.json();
  if (!id) return NextResponse.json({ error: "Coupon ID required" }, { status: 400 });

  const admin = createAdminClient();
  const { error } = await admin.from("coupons").update({ is_active }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ updated: true });
}

export async function DELETE(request: Request) {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Coupon ID required" }, { status: 400 });

  const admin = createAdminClient();
  const { error } = await admin.from("coupons").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ deleted: true });
}
