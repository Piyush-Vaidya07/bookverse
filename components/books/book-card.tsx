"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { calculateDiscountPercent, formatPrice } from "@/lib/utils";
import type { Book } from "@/types/database";

export function BookCard({
  book,
  view = "grid",
}: {
  book: Book;
  view?: "grid" | "list";
}) {
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const discount = calculateDiscountPercent(
    Number(book.original_price),
    Number(book.selling_price)
  );
  const isWishlisted = wishlistIds.includes(book.id);
  const inStock = book.stock_quantity > 0;

  if (view === "list") {
    return (
      <div className="group flex flex-col sm:flex-row gap-5 rounded-2xl border border-[#EDE5DC] bg-white p-4 shadow-soft hover:shadow-book transition-all duration-300">
        <Link
          href={`/books/${book.slug}`}
          className="relative w-full sm:w-36 aspect-[2/3] shrink-0 overflow-hidden rounded-xl bg-[#FAF8F5]"
        >
          <img
            src={book.cover_image || "/images/books/book-1.svg"}
            alt={book.title}
            loading="lazy"
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {discount > 0 && (
            <span className="absolute left-2 top-2 rounded-full bg-[#E9A23B] px-2 py-0.5 text-[11px] font-bold text-[#252525]">
              -{discount}%
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-3">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#5B4636]/80 uppercase tracking-wider">
                  {book.category?.name || "Book"}
                </p>
                <Link href={`/books/${book.slug}`}>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-[#252525] group-hover:text-[#5B4636] transition-colors">
                    {book.title}
                  </h3>
                </Link>
                <p className="text-sm text-muted-foreground">
                  by {book.author?.name || "Unknown Author"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleWishlist(book.id)}
                className="rounded-full p-2 border border-[#EDE5DC] hover:bg-[#FAF8F5] transition-colors"
                aria-label="Toggle wishlist"
              >
                <Heart
                  className={`h-4 w-4 ${
                    isWishlisted ? "fill-red-500 text-red-500" : "text-[#5B4636]"
                  }`}
                />
              </button>
            </div>

            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
              {book.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EDE5DC]/70">
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-[#5B4636]">
                {formatPrice(book.selling_price)}
              </span>
              {discount > 0 && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(book.original_price)}
                </span>
              )}
              <div className="flex items-center gap-1 text-xs font-medium text-[#252525]">
                <Star className="h-3.5 w-3.5 fill-[#E9A23B] text-[#E9A23B]" />
                <span>{Number(book.average_rating || 0).toFixed(1)}</span>
                <span className="text-muted-foreground">({book.total_reviews})</span>
              </div>
              <Badge variant={inStock ? "success" : "destructive"}>
                {inStock ? "In Stock" : "Out of Stock"}
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href={`/books/${book.slug}`}>View Details</Link>
              </Button>
              <Button
                size="sm"
                disabled={!inStock}
                onClick={() => addToCart(book, 1)}
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Cart
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex flex-col rounded-2xl border border-[#EDE5DC] bg-white p-3.5 shadow-soft hover:-translate-y-1 hover:shadow-book transition-all duration-300">
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-[#FAF8F5]">
        <Link href={`/books/${book.slug}`} className="block h-full w-full">
          <img
            src={book.cover_image || "/images/books/book-1.svg"}
            alt={book.title}
            loading="lazy"
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {discount > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-[#E9A23B] px-2.5 py-0.5 text-xs font-bold text-[#252525] shadow-sm">
            -{discount}%
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(book.id)}
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 backdrop-blur-sm shadow-sm hover:scale-110 transition-transform"
          aria-label="Save to wishlist"
        >
          <Heart
            className={`h-4 w-4 ${
              isWishlisted ? "fill-red-500 text-red-500" : "text-[#5B4636]"
            }`}
          />
        </button>

        {!inStock && (
          <div className="absolute inset-x-0 bottom-0 bg-black/70 py-1.5 text-center text-xs font-semibold text-white">
            Out of Stock
          </div>
        )}
      </div>

      <div className="mt-3.5 flex flex-1 flex-col justify-between gap-2">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#5B4636]/75 truncate">
              {book.category?.name || "Curated"}
            </span>
            <div className="flex items-center gap-1 text-xs font-medium text-[#252525] shrink-0">
              <Star className="h-3.5 w-3.5 fill-[#E9A23B] text-[#E9A23B]" />
              <span>{Number(book.average_rating || 0).toFixed(1)}</span>
            </div>
          </div>

          <Link href={`/books/${book.slug}`}>
            <h3 className="mt-1 font-serif text-base font-semibold text-[#252525] line-clamp-2 group-hover:text-[#5B4636] transition-colors">
              {book.title}
            </h3>
          </Link>
          <p className="mt-0.5 text-xs text-muted-foreground truncate">
            {book.author?.name || "Unknown Author"}
          </p>
        </div>

        <div className="pt-2 space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[#5B4636]">
                {formatPrice(book.selling_price)}
              </span>
              {discount > 0 && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatPrice(book.original_price)}
                </span>
              )}
            </div>
            <span
              className={`text-[11px] font-medium ${
                inStock ? "text-emerald-700" : "text-red-600"
              }`}
            >
              {inStock
                ? book.stock_quantity <= 5
                  ? `Only ${book.stock_quantity} left`
                  : "In Stock"
                : "Unavailable"}
            </span>
          </div>

          <div className="flex gap-2">
            <Button
              size="sm"
              className="flex-1 h-9 text-xs"
              disabled={!inStock}
              onClick={() => addToCart(book, 1)}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Add to Cart
            </Button>
            <Button asChild variant="outline" size="sm" className="h-9 px-2.5 text-xs">
              <Link href={`/books/${book.slug}`}>Details</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
