import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, Building2, Calendar, Globe, Hash, Layers, ShieldCheck, Star, Truck } from "lucide-react";
import { BookCard } from "@/components/books/book-card";
import { BookDetailActions } from "@/components/books/book-detail-client";
import { BookReviewsSection } from "@/components/books/book-reviews-section";
import { RecentlyViewedSection } from "@/components/books/recently-viewed-tracker";
import { Badge } from "@/components/ui/badge";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { calculateDiscountPercent, formatDate, formatPrice } from "@/lib/utils";
import type { Book, Review } from "@/types/database";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isSupabaseConfigured()) return { title: "Book Details" };
  const supabase = await createClient();
  const { data: book } = await supabase
    .from("books")
    .select("title, description, cover_image")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!book) return { title: "Book Not Found" };
  return {
    title: book.title,
    description: book.description ?? undefined,
    openGraph: {
      title: book.title,
      description: book.description ?? undefined,
      images: book.cover_image ? [book.cover_image] : undefined,
    },
  };
}

export default async function BookDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    notFound();
  }

  const supabase = await createClient();
  const { data: bookData } = await supabase
    .from("books")
    .select("*, author:authors(*), category:categories(*)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!bookData) {
    notFound();
  }

  const book = bookData as Book;
  const discount = calculateDiscountPercent(
    Number(book.original_price),
    Number(book.selling_price)
  );

  const [{ data: reviews }, { data: relatedBooks }] = await Promise.all([
    supabase
      .from("reviews")
      .select("*, profile:profiles(full_name, avatar_url)")
      .eq("book_id", book.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("books")
      .select("*, author:authors(*), category:categories(*)")
      .eq("is_active", true)
      .eq("category_id", book.category_id)
      .neq("id", book.id)
      .limit(4),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Breadcrumb */}
      <nav className="text-xs text-muted-foreground flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-[#5B4636]">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#5B4636]">
          Shop
        </Link>
        {book.category && (
          <>
            <span>/</span>
            <Link href={`/categories/${book.category.slug}`} className="hover:text-[#5B4636]">
              {book.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#252525] font-medium truncate">{book.title}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Cover */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 relative aspect-[2/3] max-w-md mx-auto overflow-hidden rounded-3xl border border-[#EDE5DC] bg-white shadow-book">
            <img
              src={book.cover_image || "/images/books/book-1.svg"}
              alt={book.title}
              className="h-full w-full object-cover"
            />
            {discount > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-[#E9A23B] px-3 py-1 text-sm font-bold text-[#252525] shadow-sm">
                Save {discount}%
              </span>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {book.category && (
                <Link href={`/categories/${book.category.slug}`}>
                  <Badge variant="secondary">{book.category.name}</Badge>
                </Link>
              )}
              {book.is_bestseller && <Badge variant="accent">Bestseller</Badge>}
              <Badge variant={book.stock_quantity > 0 ? "success" : "destructive"}>
                {book.stock_quantity > 0 ? "In Stock" : "Out of Stock"}
              </Badge>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">
              {book.title}
            </h1>
            <p className="text-base text-[#5B4636]">
              by <span className="font-semibold">{book.author?.name || "Unknown Author"}</span>
            </p>

            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= Math.round(Number(book.average_rating || 0))
                        ? "fill-[#E9A23B] text-[#E9A23B]"
                        : "text-[#D9C3A5]"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-[#252525]">
                {Number(book.average_rating || 0).toFixed(1)}
              </span>
              <span className="text-sm text-muted-foreground">
                ({book.total_reviews} reviews)
              </span>
            </div>
          </div>

          {/* Pricing */}
          <div className="rounded-2xl border border-[#EDE5DC] bg-white p-5 shadow-soft flex flex-wrap items-baseline gap-4">
            <span className="font-serif text-3xl sm:text-4xl font-bold text-[#5B4636]">
              {formatPrice(book.selling_price)}
            </span>
            {discount > 0 && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  {formatPrice(book.original_price)}
                </span>
                <Badge variant="accent">{discount}% OFF</Badge>
              </>
            )}
            <span className="text-xs text-muted-foreground ml-auto">
              Inclusive of all taxes
            </span>
          </div>

          {/* Actions */}
          <BookDetailActions book={book} />

          {/* Delivery & Trust Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="flex items-center gap-3 rounded-xl border border-[#EDE5DC] bg-white p-3.5 text-sm">
              <Truck className="h-5 w-5 text-[#5B4636] shrink-0" />
              <div>
                <p className="font-semibold text-[#252525]">Free Standard Delivery</p>
                <p className="text-xs text-muted-foreground">On orders above ₹499 across India</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-[#EDE5DC] bg-white p-3.5 text-sm">
              <ShieldCheck className="h-5 w-5 text-[#5B4636] shrink-0" />
              <div>
                <p className="font-semibold text-[#252525]">7-Day Easy Returns</p>
                <p className="text-xs text-muted-foreground">100% original publisher editions</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2 pt-2">
            <h2 className="font-serif text-xl font-semibold text-[#252525]">About This Book</h2>
            <p className="text-sm sm:text-base text-[#252525]/90 leading-relaxed whitespace-pre-line">
              {book.description}
            </p>
          </div>

          {/* Metadata Table */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 rounded-2xl border border-[#EDE5DC] bg-white p-5">
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5" /> Publisher
              </span>
              <p className="text-sm font-medium">{book.publisher || "—"}</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Hash className="h-3.5 w-3.5" /> ISBN
              </span>
              <p className="text-sm font-medium">{book.isbn || "—"}</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" /> Language
              </span>
              <p className="text-sm font-medium">{book.language}</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" /> Pages
              </span>
              <p className="text-sm font-medium">{book.pages ?? "—"}</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5" /> Edition
              </span>
              <p className="text-sm font-medium">{book.edition || "Standard"}</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" /> Published
              </span>
              <p className="text-sm font-medium">{formatDate(book.publication_date)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <BookReviewsSection
        bookId={book.id}
        initialReviews={(reviews as Review[]) ?? []}
        averageRating={book.average_rating}
        totalReviews={book.total_reviews}
      />

      {/* Related Books */}
      {relatedBooks && relatedBooks.length > 0 && (
        <section className="pt-10 border-t border-[#EDE5DC]">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E9A23B]">
              Similar Reads
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#252525]">
              Related Books
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {(relatedBooks as Book[]).map((rb) => (
              <BookCard key={rb.id} book={rb} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      <RecentlyViewedSection currentBookId={book.id} />
    </div>
  );
}
