import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { z } from "zod";

const mergeSchema = z.object({
  items: z.array(
    z.object({
      book_id: z.string().uuid(),
      quantity: z.number().int().min(1).max(99),
    })
  ),
});

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = mergeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart items" }, { status: 400 });
  }

  let { data: cart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!cart) {
    const { data: created, error } = await supabase
      .from("carts")
      .insert({ user_id: user.id })
      .select("id")
      .single();
    if (error || !created) {
      return NextResponse.json({ error: "Failed to initialize cart" }, { status: 500 });
    }
    cart = created;
  }

  for (const item of parsed.data.items) {
    const { data: book } = await supabase
      .from("books")
      .select("stock_quantity, is_active")
      .eq("id", item.book_id)
      .maybeSingle();

    if (!book || !book.is_active || book.stock_quantity <= 0) continue;

    const { data: existing } = await supabase
      .from("cart_items")
      .select("id, quantity")
      .eq("cart_id", cart.id)
      .eq("book_id", item.book_id)
      .maybeSingle();

    const mergedQty = Math.min(
      (existing?.quantity ?? 0) + item.quantity,
      book.stock_quantity
    );

    if (mergedQty > 0) {
      await supabase.from("cart_items").upsert(
        {
          cart_id: cart.id,
          book_id: item.book_id,
          quantity: mergedQty,
        },
        { onConflict: "cart_id,book_id" }
      );
    }
  }

  return NextResponse.json({ merged: true });
}
