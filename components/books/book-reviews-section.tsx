"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Edit2, Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/providers/cart-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type { Review } from "@/types/database";

interface EligiblePurchaseItem {
  order_item_id: string;
  order_number: string;
}

export function BookReviewsSection({
  bookId,
  initialReviews,
  averageRating,
  totalReviews,
}: {
  bookId: string;
  initialReviews: Review[];
  averageRating: number;
  totalReviews: number;
}) {
  const { userId } = useCart();
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [eligibleItems, setEligibleItems] = useState<EligiblePurchaseItem[]>([]);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [selectedOrderItemId, setSelectedOrderItemId] = useState<string>("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadReviewContext = async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();

    const { data: latestReviews } = await supabase
      .from("reviews")
      .select("*, profile:profiles(full_name, avatar_url)")
      .eq("book_id", bookId)
      .order("created_at", { ascending: false });

    const list = (latestReviews as Review[]) ?? [];
    setReviews(list);

    if (!userId) {
      setEligibleItems([]);
      return;
    }

    // Find delivered order items for this book that haven't been reviewed yet by this user
    const { data: deliveredItems } = await supabase
      .from("order_items")
      .select("id, order:orders!inner(order_number, user_id, order_status)")
      .eq("book_id", bookId)
      .eq("order.user_id", userId)
      .eq("order.order_status", "Delivered");

    const reviewedOrderItemIds = new Set(
      list.filter((r) => r.user_id === userId).map((r) => r.order_item_id)
    );

    const eligible: EligiblePurchaseItem[] = [];
    for (const item of (deliveredItems ?? []) as Array<{
      id: string;
      order: { order_number: string } | Array<{ order_number: string }>;
    }>) {
      if (!reviewedOrderItemIds.has(item.id)) {
        const orderObj = Array.isArray(item.order) ? item.order[0] : item.order;
        eligible.push({
          order_item_id: item.id,
          order_number: orderObj?.order_number ?? "Order",
        });
      }
    }
    setEligibleItems(eligible);
    if (eligible.length > 0 && !selectedOrderItemId) {
      setSelectedOrderItemId(eligible[0].order_item_id);
    }
  };

  useEffect(() => {
    loadReviewContext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, bookId]);

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));
  const countTotal = reviews.length || totalReviews;
  const computedAvg =
    reviews.length > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
      : Number(averageRating || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      toast.info("Please sign in to submit a review.");
      return;
    }
    if (reviewText.trim().length < 10) {
      toast.error("Please write at least 10 characters for your review.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      if (editingId) {
        const { error } = await supabase
          .from("reviews")
          .update({ rating, review_text: reviewText.trim() })
          .eq("id", editingId)
          .eq("user_id", userId);
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success("Review updated!");
        setEditingId(null);
      } else {
        if (!selectedOrderItemId) {
          toast.error("Only verified purchasers of delivered orders can submit a review.");
          return;
        }
        const { error } = await supabase.from("reviews").insert({
          user_id: userId,
          book_id: bookId,
          order_item_id: selectedOrderItemId,
          rating,
          review_text: reviewText.trim(),
          is_verified_purchase: true,
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success("Thank you for your verified review!");
      }
      setReviewText("");
      setRating(5);
      await loadReviewContext();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Review deleted");
    await loadReviewContext();
  };

  return (
    <section className="pt-14 border-t border-[#EDE5DC]">
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#252525] mb-8">
        Customer Reviews & Ratings
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Rating Summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-4">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="font-serif text-4xl font-bold text-[#5B4636]">
                  {computedAvg.toFixed(1)}
                </p>
                <div className="flex items-center justify-center gap-0.5 mt-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 ${
                        s <= Math.round(computedAvg)
                          ? "fill-[#E9A23B] text-[#E9A23B]"
                          : "text-[#D9C3A5]"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {countTotal} {countTotal === 1 ? "review" : "reviews"}
                </p>
              </div>

              <div className="flex-1 space-y-1.5">
                {ratingCounts.map((row) => {
                  const pct =
                    reviews.length > 0 ? Math.round((row.count / reviews.length) * 100) : 0;
                  return (
                    <div key={row.star} className="flex items-center gap-2 text-xs">
                      <span className="w-6 text-right font-medium">{row.star}★</span>
                      <div className="flex-1 h-2 rounded-full bg-[#EDE5DC] overflow-hidden">
                        <div
                          className="h-full bg-[#E9A23B] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-7 text-muted-foreground">{row.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Write / Edit Review Form */}
          {(eligibleItems.length > 0 || editingId) && (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-4"
            >
              <h3 className="font-serif text-lg font-semibold text-[#5B4636]">
                {editingId ? "Edit Your Review" : "Write a Verified Review"}
              </h3>

              {!editingId && eligibleItems.length > 1 && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Order</label>
                  <select
                    value={selectedOrderItemId}
                    onChange={(e) => setSelectedOrderItemId(e.target.value)}
                    className="h-9 w-full rounded-lg border border-[#D9C3A5] px-3 text-sm"
                  >
                    {eligibleItems.map((item) => (
                      <option key={item.order_item_id} value={item.order_item_id}>
                        {item.order_number}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Your Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      className="p-1 hover:scale-110 transition-transform"
                      aria-label={`Rate ${s} stars`}
                    >
                      <Star
                        className={`h-6 w-6 ${
                          s <= rating ? "fill-[#E9A23B] text-[#E9A23B]" : "text-[#D9C3A5]"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Review</label>
                <Textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share what you loved about this book..."
                  rows={4}
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={submitting} className="flex-1">
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingId ? "Update Review" : "Submit Review"}
                </Button>
                {editingId && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setEditingId(null);
                      setReviewText("");
                      setRating(5);
                    }}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          )}

          {!editingId && eligibleItems.length === 0 && (
            <div className="rounded-2xl border border-[#EDE5DC] bg-[#FAF8F5] p-4 text-xs text-muted-foreground">
              Verified reviews are open to customers who have purchased and received this book.
            </div>
          )}
        </div>

        {/* Review List */}
        <div className="lg:col-span-8 space-y-4">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D9C3A5] bg-white p-10 text-center text-sm text-muted-foreground">
              No written reviews yet. Be the first verified reader to share your thoughts!
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#252525]">
                        {rev.profile?.full_name || "BOOKVERSE Reader"}
                      </span>
                      {rev.is_verified_purchase && (
                        <Badge variant="success" className="text-[10px]">
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                          Verified Purchase
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= rev.rating
                                ? "fill-[#E9A23B] text-[#E9A23B]"
                                : "text-[#D9C3A5]"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(rev.created_at)}
                      </span>
                    </div>
                  </div>

                  {userId === rev.user_id && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(rev.id);
                          setRating(rev.rating);
                          setReviewText(rev.review_text);
                        }}
                        className="p-1.5 rounded-lg text-muted-foreground hover:bg-[#FAF8F5] hover:text-[#5B4636]"
                        aria-label="Edit review"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(rev.id)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete review"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-sm text-[#252525] leading-relaxed">{rev.review_text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
