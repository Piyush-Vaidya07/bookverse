import { NextResponse } from "next/server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/utils";
import { contactSchema } from "@/lib/validations/schemas";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`contact:${ip}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many messages. Please wait a minute." }, { status: 429 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const body = await request.json();
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid contact fields" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { error } = await admin.from("contact_messages").insert(parsed.data);
  if (error) return NextResponse.json({ error: "Could not send message" }, { status: 500 });

  return NextResponse.json({ sent: true });
}
