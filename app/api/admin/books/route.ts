import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/server";
import { bookSchema } from "@/lib/validations/schemas";

export async function GET() {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createAdminClient();
  const [{ data: books }, { data: categories }, { data: authors }] = await Promise.all([
    admin
      .from("books")
      .select("*, author:authors(*), category:categories(*)")
      .order("created_at", { ascending: false }),
    admin.from("categories").select("*").order("display_order", { ascending: true }),
    admin.from("authors").select("*").order("name", { ascending: true }),
  ]);

  return NextResponse.json({
    books: books ?? [],
    categories: categories ?? [],
    authors: authors ?? [],
  });
}

export async function POST(request: Request) {
  let adminId: string;
  try {
    const res = await requireAdminUser();
    adminId = res.userId;
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const admin = createAdminClient();

  // Optional inline author creation
  if (body.new_author_name && typeof body.new_author_name === "string" && body.new_author_name.trim()) {
    const { data: createdAuthor, error: authErr } = await admin
      .from("authors")
      .insert({
        name: body.new_author_name.trim(),
        biography: body.new_author_bio || "",
        image_url: "/images/authors/author-1.svg",
      })
      .select("id")
      .single();

    if (authErr || !createdAuthor) {
      return NextResponse.json({ error: "Failed to create author" }, { status: 400 });
    }
    body.author_id = createdAuthor.id;
  }

  const parsed = bookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid book fields" },
      { status: 400 }
    );
  }

  const { data: book, error } = await admin
    .from("books")
    .insert(parsed.data)
    .select("*, author:authors(*), category:categories(*)")
    .single();

  if (error || !book) {
    return NextResponse.json({ error: error?.message || "Failed to create book" }, { status: 400 });
  }

  if (parsed.data.stock_quantity > 0) {
    await admin.from("inventory_logs").insert({
      book_id: book.id,
      admin_id: adminId,
      previous_stock: 0,
      changed_quantity: parsed.data.stock_quantity,
      new_stock: parsed.data.stock_quantity,
      reason: "Initial book stock",
    });
  }

  return NextResponse.json({ book }, { status: 201 });
}

export async function PUT(request: Request) {
  let adminId: string;
  try {
    const res = await requireAdminUser();
    adminId = res.userId;
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const id = body.id as string;
  if (!id) return NextResponse.json({ error: "Book ID required" }, { status: 400 });

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("books")
    .select("stock_quantity")
    .eq("id", id)
    .maybeSingle();

  if (!existing) return NextResponse.json({ error: "Book not found" }, { status: 404 });

  const parsed = bookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid book fields" },
      { status: 400 }
    );
  }

  const { data: book, error } = await admin
    .from("books")
    .update(parsed.data)
    .eq("id", id)
    .select("*, author:authors(*), category:categories(*)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (existing.stock_quantity !== parsed.data.stock_quantity) {
    await admin.from("inventory_logs").insert({
      book_id: id,
      admin_id: adminId,
      previous_stock: existing.stock_quantity,
      changed_quantity: parsed.data.stock_quantity - existing.stock_quantity,
      new_stock: parsed.data.stock_quantity,
      reason: "Admin book edit",
    });
  }

  return NextResponse.json({ book });
}

export async function DELETE(request: Request) {
  try {
    await requireAdminUser();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Book ID required" }, { status: 400 });

  const admin = createAdminClient();
  const { error } = await admin.from("books").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ deleted: true });
}
