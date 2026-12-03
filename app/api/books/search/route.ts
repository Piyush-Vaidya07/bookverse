import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  const limit = Math.min(20, Math.max(1, Number(searchParams.get("limit") ?? "6")));

  if (!q || !isSupabaseConfigured()) {
    return NextResponse.json({ suggestions: [] });
  }

  const supabase = await createClient();

  const { data: matchedAuthors } = await supabase
    .from("authors")
    .select("id")
    .ilike("name", `%${q}%`);

  const authorIds = (matchedAuthors ?? []).map((a) => a.id);
  const orFilters = [
    `title.ilike.%${q}%`,
    `isbn.ilike.%${q}%`,
    `publisher.ilike.%${q}%`,
  ];
  if (authorIds.length > 0) {
    orFilters.push(`author_id.in.(${authorIds.join(",")})`);
  }

  const { data } = await supabase
    .from("books")
    .select("id, title, slug, selling_price, cover_image, author:authors(name)")
    .eq("is_active", true)
    .or(orFilters.join(","))
    .limit(limit);

  return NextResponse.json({ suggestions: data ?? [] });
}
