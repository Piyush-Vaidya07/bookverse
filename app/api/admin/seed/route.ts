import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/session";
import { runSampleSeed } from "@/lib/data/seed-runner";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const admin = createAdminClient();
    const result = await runSampleSeed(admin);
    return NextResponse.json({ seeded: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to seed sample catalog" },
      { status: 500 }
    );
  }
}
