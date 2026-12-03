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
  const [{ data: books }, { data: logs }] = await Promise.all([
    admin
      .from("books")
      .select("id, title, isbn, stock_quantity, selling_price, is_active, category:categories(name)")
      .order("stock_quantity", { ascending: true }),
    admin
      .from("inventory_logs")
      .select("*, book:books(title, isbn), admin:profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return NextResponse.json({ books: books ?? [], logs: logs ?? [] });
}

export async function POST(request: Request) {
  let adminId: string;
  try {
    const res = await requireAdminUser();
    adminId = res.userId;
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { book_id, new_stock, reason } = await request.json();
  if (!book_id || typeof new_stock !== "number" || new_stock < 0 || !reason?.trim()) {
    return NextResponse.json({ error: "Valid book, stock count, and reason required" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("adjust_book_stock", {
    p_book_id: book_id,
    p_admin_id: adminId,
    p_new_stock: Math.floor(new_stock),
    p_reason: reason.trim(),
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ result: data });
}
