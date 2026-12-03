"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { calculateShipping, formatPrice } from "@/lib/utils";

export default function CartPage() {
  const router = useRouter();
  const { items, loading, subtotal, updateQuantity, removeFromCart, isAuthenticated } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
    description?: string;
  } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const originalSubtotal = items.reduce(
    (acc, item) => acc + Number(item.book.original_price) * item.quantity,
    0
  );
  const catalogSavings = Math.max(0, originalSubtotal - subtotal);
  const couponDiscount = appliedCoupon?.discount ?? 0;
  const afterDiscount = Math.max(0, subtotal - couponDiscount);
  const shipping = items.length > 0 ? calculateShipping(afterDiscount, "standard") : 0;
  const finalTotal = afterDiscount + shipping;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setValidatingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode.trim(), subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Invalid coupon code.");
        return;
      }
      setAppliedCoupon({
        code: data.code,
        discount: data.discount,
        description: data.description,
      });
      toast.success(`Coupon ${data.code} applied! You saved ${formatPrice(data.discount)}.`);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleCheckout = () => {
    const query = appliedCoupon ? `?coupon=${encodeURIComponent(appliedCoupon.code)}` : "";
    if (!isAuthenticated) {
      toast.info("Please sign in to proceed to checkout. Your cart will be preserved!");
      router.push(`/login?redirect=${encodeURIComponent(`/checkout${query}`)}`);
      return;
    }
    router.push(`/checkout${query}`);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Skeleton className="lg:col-span-8 h-64 rounded-2xl" />
          <Skeleton className="lg:col-span-4 h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EDE5DC] text-[#5B4636]">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-[#252525]">Your Cart is Empty</h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Looks like you haven&apos;t added any books yet. Explore our curated shelves to discover
          your next favorite read!
        </p>
        <Button asChild size="lg">
          <Link href="/shop">Explore Books</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">Shopping Cart</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review your selected books before proceeding to secure checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border border-[#EDE5DC] bg-white p-4 shadow-soft"
            >
              <Link href={`/books/${item.book.slug}`} className="shrink-0">
                <img
                  src={item.book.cover_image || "/images/books/book-1.svg"}
                  alt={item.book.title}
                  className="h-28 w-20 rounded-xl object-cover border border-[#EDE5DC]"
                />
              </Link>

              <div className="flex-1 min-w-0 space-y-1">
                <Link href={`/books/${item.book.slug}`}>
                  <h2 className="font-serif text-lg font-semibold text-[#252525] hover:text-[#5B4636] truncate">
                    {item.book.title}
                  </h2>
                </Link>
                <p className="text-xs text-muted-foreground">
                  by {item.book.author?.name || "Unknown Author"}
                </p>
                <div className="flex items-baseline gap-2 pt-1">
                  <span className="font-semibold text-[#5B4636]">
                    {formatPrice(item.book.selling_price)}
                  </span>
                  {Number(item.book.original_price) > Number(item.book.selling_price) && (
                    <span className="text-xs text-muted-foreground line-through">
                      {formatPrice(item.book.original_price)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between w-full sm:w-auto gap-4 pt-2 sm:pt-0">
                <div className="inline-flex items-center rounded-lg border border-[#D9C3A5] bg-[#FAF8F5]">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.book_id, item.quantity - 1)}
                    className="h-8 w-8 flex items-center justify-center hover:bg-[#EDE5DC]/60 rounded-l-lg"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    disabled={item.quantity >= item.book.stock_quantity}
                    onClick={() => updateQuantity(item.book_id, item.quantity + 1)}
                    className="h-8 w-8 flex items-center justify-center hover:bg-[#EDE5DC]/60 rounded-r-lg disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="text-right min-w-[80px]">
                  <p className="font-bold text-[#252525]">
                    {formatPrice(Number(item.book.selling_price) * item.quantity)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.book_id)}
                  className="p-2 rounded-lg text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-5">
            <h2 className="font-serif text-xl font-bold text-[#5B4636]">Order Summary</h2>

            {/* Coupon */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-[#E9A23B]" />
                Have a Coupon Code?
              </label>
              <div className="flex gap-2">
                <Input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. BOOKVERSE10"
                  className="h-9 uppercase"
                />
                <Button type="submit" variant="outline" size="sm" disabled={validatingCoupon}>
                  {validatingCoupon ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                </Button>
              </div>
              {appliedCoupon && (
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs text-emerald-800">
                  <span>
                    Applied <strong>{appliedCoupon.code}</strong> (-{formatPrice(appliedCoupon.discount)})
                  </span>
                  <button
                    type="button"
                    onClick={() => setAppliedCoupon(null)}
                    className="font-semibold underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </form>

            <div className="space-y-2.5 border-t border-[#EDE5DC] pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              {catalogSavings > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Book Discounts</span>
                  <span>-{formatPrice(catalogSavings)}</span>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>-{formatPrice(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Estimated Standard Shipping</span>
                <span className="font-medium">
                  {shipping === 0 ? "FREE" : formatPrice(shipping)}
                </span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-[#5B4636]">
                  Add {formatPrice(499 - afterDiscount)} more for FREE standard shipping!
                </p>
              )}
              <div className="flex justify-between border-t border-[#EDE5DC] pt-3 text-base font-bold text-[#252525]">
                <span>Total</span>
                <span className="text-[#5B4636]">{formatPrice(finalTotal)}</span>
              </div>
            </div>

            <Button onClick={handleCheckout} size="lg" className="w-full">
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
