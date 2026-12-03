"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Book, CartItemWithBook } from "@/types/database";

interface GuestCartEntry {
  book_id: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItemWithBook[];
  loading: boolean;
  totalItems: number;
  subtotal: number;
  isAuthenticated: boolean;
  userId: string | null;
  wishlistIds: string[];
  addToCart: (book: Book, quantity?: number) => Promise<void>;
  updateQuantity: (bookId: string, quantity: number) => Promise<void>;
  removeFromCart: (bookId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  toggleWishlist: (bookId: string) => Promise<void>;
}

const GUEST_CART_KEY = "bookverse_guest_cart_v1";

const CartContext = createContext<CartContextValue | undefined>(undefined);

function readGuestCart(): GuestCartEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(entries: GuestCartEntry[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(entries));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItemWithBook[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  const loadGuestCart = useCallback(async () => {
    const entries = readGuestCart();
    if (entries.length === 0) {
      setItems([]);
      return;
    }
    try {
      const ids = entries.map((e) => e.book_id).join(",");
      const res = await fetch(`/api/books/by-ids?ids=${encodeURIComponent(ids)}`);
      if (!res.ok) return;
      const data = await res.json();
      const booksMap = new Map<string, Book>();
      for (const b of data.books ?? []) {
        booksMap.set(b.id, b);
      }
      const hydrated: CartItemWithBook[] = [];
      for (const entry of entries) {
        const book = booksMap.get(entry.book_id);
        if (book && book.is_active && book.stock_quantity > 0) {
          hydrated.push({
            id: `guest-${entry.book_id}`,
            book_id: entry.book_id,
            quantity: Math.min(entry.quantity, book.stock_quantity),
            book,
          });
        }
      }
      setItems(hydrated);
    } catch {
      // ignore hydration errors
    }
  }, []);

  const loadSupabaseCart = useCallback(async (uid: string) => {
    const supabase = createClient();
    const [{ data: cart }, { data: wishlist }] = await Promise.all([
      supabase
        .from("carts")
        .select(
          "id, cart_items(id, book_id, quantity, book:books(*, author:authors(*), category:categories(*)))"
        )
        .eq("user_id", uid)
        .maybeSingle(),
      supabase.from("wishlists").select("book_id").eq("user_id", uid),
    ]);

    const rawItems = (cart as { cart_items?: unknown[] } | null)?.cart_items ?? [];
    const normalized: CartItemWithBook[] = [];
    for (const row of rawItems as Array<{
      id: string;
      book_id: string;
      quantity: number;
      book: Book | null;
    }>) {
      if (row.book) {
        normalized.push({
          id: row.id,
          book_id: row.book_id,
          quantity: row.quantity,
          book: row.book,
        });
      }
    }
    setItems(normalized);
    setWishlistIds((wishlist ?? []).map((w) => w.book_id));
  }, []);

  const mergeGuestCartIfAny = useCallback(async () => {
    const entries = readGuestCart();
    if (entries.length === 0) return;
    try {
      const res = await fetch("/api/cart/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: entries }),
      });
      if (res.ok) {
        writeGuestCart([]);
      }
    } catch {
      // retry next session
    }
  }, []);

  const refreshCart = useCallback(async () => {
    setLoading(true);
    try {
      if (!isSupabaseConfigured()) {
        setUserId(null);
        await loadGuestCart();
        return;
      }
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        await mergeGuestCartIfAny();
        await loadSupabaseCart(user.id);
      } else {
        setUserId(null);
        setWishlistIds([]);
        await loadGuestCart();
      }
    } finally {
      setLoading(false);
    }
  }, [loadGuestCart, loadSupabaseCart, mergeGuestCartIfAny]);

  useEffect(() => {
    refreshCart();
    if (!isSupabaseConfigured()) return;

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        setUserId(session.user.id);
        await mergeGuestCartIfAny();
        await loadSupabaseCart(session.user.id);
      } else if (event === "SIGNED_OUT") {
        setUserId(null);
        setWishlistIds([]);
        await loadGuestCart();
      }
    });

    return () => subscription.unsubscribe();
  }, [refreshCart, mergeGuestCartIfAny, loadSupabaseCart, loadGuestCart]);

  const addToCart = useCallback(
    async (book: Book, quantity = 1) => {
      if (book.stock_quantity <= 0) {
        toast.error("This book is currently out of stock.");
        return;
      }
      const existing = items.find((i) => i.book_id === book.id);
      const desiredQty = (existing?.quantity ?? 0) + quantity;
      if (desiredQty > book.stock_quantity) {
        toast.error(`Only ${book.stock_quantity} copies available in stock.`);
        return;
      }

      if (!userId || !isSupabaseConfigured()) {
        const entries = readGuestCart();
        const idx = entries.findIndex((e) => e.book_id === book.id);
        if (idx >= 0) {
          entries[idx].quantity = desiredQty;
        } else {
          entries.push({ book_id: book.id, quantity: desiredQty });
        }
        writeGuestCart(entries);
        await loadGuestCart();
        toast.success(`Added "${book.title}" to cart`);
        return;
      }

      const supabase = createClient();
      let { data: cart } = await supabase
        .from("carts")
        .select("id")
        .eq("user_id", userId)
        .maybeSingle();

      if (!cart) {
        const { data: created, error: createErr } = await supabase
          .from("carts")
          .insert({ user_id: userId })
          .select("id")
          .single();
        if (createErr) {
          toast.error("Could not initialize cart.");
          return;
        }
        cart = created;
      }

      const { error } = await supabase.from("cart_items").upsert(
        {
          cart_id: cart.id,
          book_id: book.id,
          quantity: desiredQty,
        },
        { onConflict: "cart_id,book_id" }
      );

      if (error) {
        toast.error("Failed to add item to cart.");
        return;
      }

      await loadSupabaseCart(userId);
      toast.success(`Added "${book.title}" to cart`);
    },
    [items, userId, loadGuestCart, loadSupabaseCart]
  );

  const removeFromCart = useCallback(
    async (bookId: string) => {
      if (!userId || !isSupabaseConfigured()) {
        const entries = readGuestCart().filter((e) => e.book_id !== bookId);
        writeGuestCart(entries);
        await loadGuestCart();
        toast.success("Removed from cart");
        return;
      }

      const supabase = createClient();
      const { data: cart } = await supabase
        .from("carts")
        .select("id")
        .eq("user_id", userId)
        .maybeSingle();
      if (!cart) return;

      await supabase
        .from("cart_items")
        .delete()
        .eq("cart_id", cart.id)
        .eq("book_id", bookId);

      await loadSupabaseCart(userId);
      toast.success("Removed from cart");
    },
    [userId, loadGuestCart, loadSupabaseCart]
  );

  const updateQuantity = useCallback(
    async (bookId: string, quantity: number) => {
      if (quantity <= 0) {
        return removeFromCart(bookId);
      }
      const target = items.find((i) => i.book_id === bookId);
      if (target && quantity > target.book.stock_quantity) {
        toast.error(`Only ${target.book.stock_quantity} copies available.`);
        return;
      }

      if (!userId || !isSupabaseConfigured()) {
        const entries = readGuestCart().map((e) =>
          e.book_id === bookId ? { ...e, quantity } : e
        );
        writeGuestCart(entries);
        await loadGuestCart();
        return;
      }

      const supabase = createClient();
      const { data: cart } = await supabase
        .from("carts")
        .select("id")
        .eq("user_id", userId)
        .maybeSingle();
      if (!cart) return;

      await supabase
        .from("cart_items")
        .update({ quantity })
        .eq("cart_id", cart.id)
        .eq("book_id", bookId);

      await loadSupabaseCart(userId);
    },
    [items, userId, loadGuestCart, loadSupabaseCart, removeFromCart]
  );

  const clearCart = useCallback(async () => {
    if (!userId || !isSupabaseConfigured()) {
      writeGuestCart([]);
      setItems([]);
      return;
    }
    const supabase = createClient();
    const { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();
    if (cart) {
      await supabase.from("cart_items").delete().eq("cart_id", cart.id);
    }
    setItems([]);
  }, [userId]);

  const toggleWishlist = useCallback(
    async (bookId: string) => {
      if (!userId || !isSupabaseConfigured()) {
        toast.info("Please sign in to save books to your wishlist.");
        return;
      }
      const supabase = createClient();
      const exists = wishlistIds.includes(bookId);
      if (exists) {
        const { error } = await supabase
          .from("wishlists")
          .delete()
          .eq("user_id", userId)
          .eq("book_id", bookId);
        if (!error) {
          setWishlistIds((prev) => prev.filter((id) => id !== bookId));
          toast.success("Removed from wishlist");
        }
      } else {
        const { error } = await supabase
          .from("wishlists")
          .insert({ user_id: userId, book_id: bookId });
        if (!error) {
          setWishlistIds((prev) => [...prev, bookId]);
          toast.success("Saved to wishlist");
        }
      }
    },
    [userId, wishlistIds]
  );

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce(
    (acc, item) => acc + Number(item.book.selling_price) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        totalItems,
        subtotal,
        isAuthenticated: Boolean(userId),
        userId,
        wishlistIds,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCart,
        toggleWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
