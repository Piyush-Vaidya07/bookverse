"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Minus, Plus, Share2, ShoppingBag, Zap } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import type { Book } from "@/types/database";

export function BookDetailActions({ book }: { book: Book }) {
  const router = useRouter();
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);

  const maxStock = Math.max(0, book.stock_quantity);
  const inStock = maxStock > 0;
  const isWishlisted = wishlistIds.includes(book.id);

  const handleAddToCart = async () => {
    if (!inStock) return;
    setBusy(true);
    try {
      await addToCart(book, quantity);
    } finally {
      setBusy(false);
    }
  };

  const handleBuyNow = async () => {
    if (!inStock) return;
    setBusy(true);
    try {
      await addToCart(book, quantity);
      router.push("/checkout");
    } finally {
      setBusy(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${book.title} | BOOKVERSE`,
          text: `Check out "${book.title}" on BOOKVERSE`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Product link copied to clipboard!");
      }
    } catch {
      // ignore user-cancelled share
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="inline-flex items-center rounded-xl border border-[#D9C3A5] bg-white">
          <button
            type="button"
            disabled={!inStock || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="h-11 w-10 flex items-center justify-center text-[#5B4636] hover:bg-[#FAF8F5] disabled:opacity-40 rounded-l-xl"
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-12 text-center font-semibold text-sm">{quantity}</span>
          <button
            type="button"
            disabled={!inStock || quantity >= maxStock}
            onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
            className="h-11 w-10 flex items-center justify-center text-[#5B4636] hover:bg-[#FAF8F5] disabled:opacity-40 rounded-r-xl"
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <span className="text-xs text-muted-foreground">
          {inStock ? `${maxStock} available in stock` : "Currently out of stock"}
        </span>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button
          size="lg"
          className="flex-1 min-w-[160px]"
          disabled={!inStock || busy}
          onClick={handleAddToCart}
        >
          <ShoppingBag className="h-4 w-4" />
          Add to Cart
        </Button>

        <Button
          size="lg"
          variant="accent"
          className="flex-1 min-w-[160px]"
          disabled={!inStock || busy}
          onClick={handleBuyNow}
        >
          <Zap className="h-4 w-4" />
          Buy Now
        </Button>

        <Button
          size="lg"
          variant="outline"
          onClick={() => toggleWishlist(book.id)}
          aria-label="Add to wishlist"
        >
          <Heart
            className={`h-5 w-5 ${isWishlisted ? "fill-red-500 text-red-500" : "text-[#5B4636]"}`}
          />
        </Button>

        <Button size="lg" variant="outline" onClick={handleShare} aria-label="Share product">
          <Share2 className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
