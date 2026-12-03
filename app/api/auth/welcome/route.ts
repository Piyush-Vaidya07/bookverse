import { NextResponse } from "next/server";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "Reader";

    if (!email) {
      return NextResponse.json({ error: "Email required" }, { status: 400 });
    }

    let userId: string | null = null;
    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      userId = user?.id ?? null;
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    await sendTransactionalEmail({
      to: email,
      subject: "Welcome to BOOKVERSE!",
      eventType: "welcome",
      userId,
      html: `
        <p style="line-height:1.6;">Hello ${fullName},</p>
        <p style="line-height:1.6;">Welcome to <strong>BOOKVERSE</strong>! Your account has been created. Please verify your email address if prompted so you can enjoy seamless checkout, order tracking, and verified reader reviews.</p>
        <p style="line-height:1.6;">Use code <strong>FIRSTREAD</strong> at checkout for 15% off your first order above ₹399.</p>
        <p style="margin-top:24px;">
          <a href="${siteUrl}/shop" style="display:inline-block; background:#5B4636; color:#FFFFFF; padding:12px 24px; text-decoration:none; border-radius:8px; font-weight:600;">
            Explore Books
          </a>
        </p>
      `,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
