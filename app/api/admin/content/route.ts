import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createAdminClient();
  const [{ data: banners }, { data: testimonials }, { data: settings }, { data: subscribers }, { data: logs }] =
    await Promise.all([
      admin.from("banners").select("*").order("display_order", { ascending: true }),
      admin.from("testimonials").select("*").order("display_order", { ascending: true }),
      admin.from("site_settings").select("*"),
      admin.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }),
      admin.from("notification_logs").select("*").order("created_at", { ascending: false }).limit(50),
    ]);

  return NextResponse.json({
    banners: banners ?? [],
    testimonials: testimonials ?? [],
    settings: settings ?? [],
    subscribers: subscribers ?? [],
    notificationLogs: logs ?? [],
  });
}

export async function POST(request: Request) {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const admin = createAdminClient();

  if (body.type === "banner") {
    const { data, error } = await admin.from("banners").insert(body.payload).select("*").single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ banner: data }, { status: 201 });
  }

  if (body.type === "testimonial") {
    const { data, error } = await admin.from("testimonials").insert(body.payload).select("*").single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ testimonial: data }, { status: 201 });
  }

  if (body.type === "setting") {
    const { error } = await admin
      .from("site_settings")
      .upsert({ key: body.key, value: body.value, updated_at: new Date().toISOString() });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ saved: true });
  }

  return NextResponse.json({ error: "Unknown content action" }, { status: 400 });
}

export async function DELETE(request: Request) {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const id = searchParams.get("id");
  if (!type || !id) return NextResponse.json({ error: "Type and ID required" }, { status: 400 });

  const admin = createAdminClient();
  const table = type === "banner" ? "banners" : type === "testimonial" ? "testimonials" : null;
  if (!table) return NextResponse.json({ error: "Invalid type" }, { status: 400 });

  const { error } = await admin.from(table).delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ deleted: true });
}
