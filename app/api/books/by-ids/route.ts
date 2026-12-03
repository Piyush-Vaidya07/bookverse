import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const idsParam = searchParams.get("ids") ?? "";
  const ids = idsParam
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^[0-9a-f-]{36}$/i.test(s));

  if (ids.length === 0 || !isSupabaseConfigured()) {
    return NextResponse.json({ books: [] });
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("books")
    .select("*, author:authors(*), category:categories(*)")
    .in("id", ids)
    .eq("is_active", true);

  return NextResponse.json({ books: data ?? [] });
}
