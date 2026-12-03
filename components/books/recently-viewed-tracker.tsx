"use client";

import React, { useEffect, useState } from "react";
import { BookCard } from "@/components/books/book-card";
import { useCart } from "@/components/providers/cart-provider";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Book } from "@/types/database";

const RECENTLY_VIEWED_KEY = "bookverse_recently_viewed_v1";

export function RecentlyViewedSection({ currentBookId }: { currentBookId?: string }) {
  const { userId } = useCart();
  const [books, setBooks] = useState<Book[]>([]);

  useEffect(() => {
    const trackAndLoad = async () => {
      if (typeof window === "undefined") return;

      let ids: string[] = [];
      try {
        const raw = window.localStorage.getItem(RECENTLY_VIEWED_KEY);
        ids = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(ids)) ids = [];
      } catch {
        ids = [];
      }

      if (currentBookId) {
        ids = [currentBookId, ...ids.filter((id) => id !== currentBookId)].slice(0, 10);
        window.localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(ids));

        if (userId && isSupabaseConfigured()) {
          const supabase = createClient();
          await supabase.from("recently_viewed").upsert(
            {
              user_id: userId,
              book_id: currentBookId,
              viewed_at: new Date().toISOString(),
            },
            { onConflict: "user_id,book_id" }
          );
        }
      }

      const displayIds = ids.filter((id) => id !== currentBookId).slice(0, 4);
      if (displayIds.length === 0) return;

      try {
        const res = await fetch(`/api/books/by-ids?ids=${encodeURIComponent(displayIds.join(","))}`);
        if (res.ok) {
          const data = await res.json();
          const map = new Map<string, Book>();
          for (const b of data.books ?? []) map.set(b.id, b);
          setBooks(displayIds.map((id) => map.get(id)).filter(Boolean) as Book[]);
        }
      } catch {
        // ignore
      }
    };

    trackAndLoad();
  }, [currentBookId, userId]);

  if (books.length === 0) return null;

  return (
    <section className="pt-14">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E9A23B]">
          Pick Up Where You Left Off
        </p>
        <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#252525]">
          Recently Viewed Books
        </h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </section>
  );
}
