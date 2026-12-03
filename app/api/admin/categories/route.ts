import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/server";
import { categorySchema } from "@/lib/validations/schemas";

export async function GET() {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createAdminClient();
  const [{ data: categories }, { data: books }] = await Promise.all([
    admin.from("categories").select("*").order("display_order", { ascending: true }),
    admin.from("books").select("category_id"),
  ]);

  const counts = new Map<string, number>();
  for (const b of books ?? []) {
    if (b.category_id) counts.set(b.category_id, (counts.get(b.category_id) ?? 0) + 1);
  }

  const enriched = (categories ?? []).map((c) => ({
    ...c,
    book_count: counts.get(c.id) ?? 0,
  }));

  return NextResponse.json({ categories: enriched });
}

export async function POST(request: Request) {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category data" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data: category, error } = await admin
    .from("categories")
    .insert(parsed.data)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ category }, { status: 201 });
}

export async function PUT(request: Request) {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "Category ID required" }, { status: 400 });

  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category data" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data: category, error } = await admin
    .from("categories")
    .update(parsed.data)
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ category });
}

export async function DELETE(request: Request) {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const reassignTo = searchParams.get("reassignTo");

  if (!id) return NextResponse.json({ error: "Category ID required" }, { status: 400 });

  const admin = createAdminClient();
  const { count } = await admin
    .from("books")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id);

  if ((count ?? 0) > 0) {
    if (!reassignTo || reassignTo === id) {
      return NextResponse.json(
        {
          error: `Category has ${count} assigned books. Reassign them to another category before deleting.`,
          inUseCount: count,
        },
        { status: 409 }
      );
    }
    await admin.from("books").update({ category_id: reassignTo }).eq("category_id", id);
  }

  const { error } = await admin.from("categories").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ deleted: true });
}
