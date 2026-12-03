"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/utils";
import type { Book, WishlistItem } from "@/types/database";

export default function WishlistPage() {
  const { userId, addToCart, toggleWishlist } = useCart();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = async () => {
    setLoading(true);
    try {
      if (!userId || !isSupabaseConfigured()) {
        setItems([]);
        return;
      }
      const supabase = createClient();
      const { data } = await supabase
        .from("wishlists")
        .select("*, book:books(*, author:authors(*), category:categories(*))")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      setItems(((data ?? []) as WishlistItem[]).filter((w) => Boolean(w.book)));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleMoveToCart = async (book: Book) => {
    await addToCart(book, 1);
    await toggleWishlist(book.id);
    setItems((prev) => prev.filter((item) => item.book_id !== book.id));
  };

  const handleRemove = async (bookId: string) => {
    await toggleWishlist(bookId);
    setItems((prev) => prev.filter((item) => item.book_id !== bookId));
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Skeleton className="h-10 w-52" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-80 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">My Wishlist</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Books you have saved for your future reading list.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D9C3A5] bg-white p-14 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF8F5] text-[#5B4636]">
            <Heart className="h-7 w-7" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#252525]">
            Your wishlist is empty
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Tap the heart icon on any book to keep track of titles you want to read next.
          </p>
          <Button asChild>
            <Link href="/shop">Discover Books</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((w) => (
            <div
              key={w.id}
              className="flex flex-col rounded-2xl border border-[#EDE5DC] bg-white p-4 shadow-soft justify-between gap-3"
            >
              <div>
                <Link href={`/books/${w.book.slug}`} className="block aspect-[2/3] overflow-hidden rounded-xl bg-[#FAF8F5]">
                  <img
                    src={w.book.cover_image || "/images/books/book-1.svg"}
                    alt={w.book.title}
                    className="h-full w-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <Link href={`/books/${w.book.slug}`}>
                  <h3 className="mt-3 font-serif text-base font-semibold text-[#252525] line-clamp-2">
                    {w.book.title}
                  </h3>
                </Link>
                <p className="text-xs text-muted-foreground">
                  {w.book.author?.name || "Unknown Author"}
                </p>
                <p className="mt-2 font-bold text-[#5B4636]">
                  {formatPrice(w.book.selling_price)}
                </p>
              </div>

              <div className="flex gap-2 pt-2 border-t border-[#EDE5DC]">
                <Button
                  size="sm"
                  className="flex-1 text-xs"
                  disabled={w.book.stock_quantity <= 0}
                  onClick={() => handleMoveToCart(w.book)}
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Move to Cart
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRemove(w.book_id)}
                  aria-label="Remove from wishlist"
                >
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
