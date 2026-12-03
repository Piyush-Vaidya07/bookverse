import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Flame,
  Quote,
  Sparkles,
  Star,
  Tag,
  TrendingUp,
  Truck,
} from "lucide-react";
import { BookCard } from "@/components/books/book-card";
import { NewsletterForm } from "@/components/books/newsletter-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getStorefrontHomeData } from "@/lib/data/storefront";
import type { Book } from "@/types/database";

export const dynamic = "force-dynamic";

function SectionHeader({
  eyebrow,
  title,
  href,
  cta = "View All",
}: {
  eyebrow: string;
  title: string;
  href?: string;
  cta?: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E9A23B]">
          {eyebrow}
        </p>
        <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#252525]">
          {title}
        </h2>
      </div>
      {href && (
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B4636] hover:text-[#E9A23B] transition-colors"
        >
          {cta}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function BookShelfGrid({ books, emptyLabel }: { books: Book[]; emptyLabel: string }) {
  if (books.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D9C3A5] bg-white/70 p-10 text-center text-sm text-muted-foreground">
        {emptyLabel}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}

export default async function HomePage() {
  const data = await getStorefrontHomeData();
  const heroCovers =
    data.featuredBooks.length > 0
      ? data.featuredBooks.slice(0, 3)
      : data.bestsellerBooks.slice(0, 3);

  const primaryBanner = data.banners[0];

  return (
    <div className="pb-16">
      {!data.configured && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 text-center text-xs sm:text-sm text-amber-900">
          <strong>Setup Notice:</strong> Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>.env.local</code> and run the SQL
          migrations in <code>supabase/</code> to connect live catalog data.
        </div>
      )}
      {data.configured && data.error && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 text-center text-xs sm:text-sm text-amber-900">
          <strong>Database Notice:</strong> {data.error}. Make sure you ran{" "}
          <code>001_schema.sql</code>, <code>002_rls_and_functions.sql</code>,{" "}
          <code>003_storage.sql</code>, and <code>seed.sql</code> in Supabase.
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FAF8F5] via-[#F4ECE1] to-[#EDE1D1] border-b border-[#EDE5DC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <Badge variant="accent" className="px-3 py-1 text-xs">
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                {primaryBanner?.badge_text || "Curated Autumn Collection 2026"}
              </Badge>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] text-[#252525]">
                {primaryBanner?.title || "Discover Your Next Favorite Book"}
              </h1>
              <p className="text-base sm:text-lg text-[#5B4636]/90 max-w-xl leading-relaxed">
                {primaryBanner?.subtitle ||
                  "Explore thousands of books across genres and find your next great read."}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild size="lg" className="px-7">
                  <Link href={primaryBanner?.button_link || "/shop"}>
                    Explore Books
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="px-7 bg-white/90">
                  <Link href="/categories">Browse Categories</Link>
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#D9C3A5]/60 max-w-lg">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-[#5B4636]">
                  <Truck className="h-4 w-4 text-[#E9A23B] shrink-0" />
                  <span>Free Delivery ₹499+</span>
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm text-[#5B4636]">
                  <Award className="h-4 w-4 text-[#E9A23B] shrink-0" />
                  <span>100% Authentic</span>
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm text-[#5B4636]">
                  <BookOpen className="h-4 w-4 text-[#E9A23B] shrink-0" />
                  <span>15+ Genres</span>
                </div>
              </div>
            </div>

            {/* Hero Book Cover Showcase */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-lg flex items-center justify-center gap-4 sm:gap-6 py-4">
                {(heroCovers.length > 0
                  ? heroCovers
                  : [
                      {
                        id: "preview-1",
                        slug: "",
                        title: "The Cartographer of Monsoon",
                        cover_image: "/images/books/book-1.svg",
                        author: { name: "Arundhati Sen" },
                      },
                      {
                        id: "preview-2",
                        slug: "",
                        title: "Designing Resilient Systems",
                        cover_image: "/images/books/book-3.svg",
                        author: { name: "Elena Vance" },
                      },
                      {
                        id: "preview-3",
                        slug: "",
                        title: "Crown of Ash and Cedar",
                        cover_image: "/images/books/book-8.svg",
                        author: { name: "Clara Lindqvist" },
                      },
                    ]
                ).map((item, idx) => (
                  <Link
                    key={item.id}
                    href={item.slug ? `/books/${item.slug}` : "/shop"}
                    className={`group relative overflow-hidden rounded-xl border-2 border-white shadow-book transition-transform duration-300 hover:-translate-y-2 ${
                      idx === 1
                        ? "w-40 sm:w-48 z-20 -translate-y-3"
                        : "w-32 sm:w-40 z-10 opacity-95"
                    }`}
                  >
                    <img
                      src={item.cover_image || `/images/books/book-${idx + 1}.svg`}
                      alt={item.title}
                      className="aspect-[2/3] w-full object-cover"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14">
        <SectionHeader
          eyebrow="Curated Shelves"
          title="Shop by Categories"
          href="/categories"
          cta="All Categories"
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {data.categories.slice(0, 10).map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-[#EDE5DC] bg-white shadow-soft hover:shadow-book transition-all"
            >
              <div className="aspect-[3/2] overflow-hidden">
                <img
                  src={cat.image_url || `/images/categories/${cat.slug}.svg`}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-3 text-center">
                <p className="font-serif text-sm font-semibold text-[#252525] group-hover:text-[#5B4636]">
                  {cat.name}
                </p>
              </div>
            </Link>
          ))}
          {data.categories.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-[#D9C3A5] bg-white p-8 text-center text-sm text-muted-foreground">
              Categories will appear here once Supabase seed data is loaded.
            </div>
          )}
        </div>
      </section>

      {/* Featured Books */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16">
        <SectionHeader
          eyebrow="Editor's Picks"
          title="Featured Books"
          href="/shop"
          cta="Explore All Books"
        />
        <BookShelfGrid
          books={data.featuredBooks}
          emptyLabel="Featured titles will appear once your catalog is seeded."
        />
      </section>

      {/* Discount Offers Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#5B4636] via-[#4D3B2D] to-[#2F231B] p-8 sm:p-12 text-white shadow-book">
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9A23B] px-3 py-1 text-xs font-bold text-[#252525]">
                <Tag className="h-3.5 w-3.5" />
                {data.promoOffer.badge || "Weekend Reading Deal"}
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold">
                {data.promoOffer.title || "Save Extra 10% on Orders Above ₹499"}
              </h2>
              <p className="text-sm sm:text-base text-[#D9C3A5] leading-relaxed">
                {data.promoOffer.description}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <div className="rounded-xl border border-dashed border-[#E9A23B] bg-white/10 px-5 py-3 text-center">
                <p className="text-[11px] uppercase tracking-widest text-[#D9C3A5]">
                  Promo Code
                </p>
                <p className="font-mono text-lg font-bold tracking-wider text-[#E9A23B]">
                  {data.promoOffer.coupon_code || "BOOKVERSE10"}
                </p>
              </div>
              <Button asChild size="lg" variant="accent" className="h-12 px-7">
                <Link href={data.promoOffer.cta_link || "/shop"}>
                  {data.promoOffer.cta_text || "Shop Offers"}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Best-Selling Books */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16">
        <SectionHeader
          eyebrow="Reader Favorites"
          title="Best-Selling Books"
          href="/shop?sort=popularity"
        />
        <BookShelfGrid
          books={data.bestsellerBooks}
          emptyLabel="Bestsellers will appear here once catalog data is loaded."
        />
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16">
        <SectionHeader
          eyebrow="Fresh Off the Press"
          title="New Arrivals"
          href="/shop?sort=newest"
        />
        <BookShelfGrid
          books={data.newArrivals}
          emptyLabel="New arrivals will appear here once catalog data is loaded."
        />
      </section>

      {/* Trending Books */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex items-center gap-2 mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#E9A23B]">
          <Flame className="h-4 w-4" />
          Most Talked About
        </div>
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#252525]">
            Trending Books
          </h2>
          <Link
            href="/shop?sort=rating"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B4636] hover:text-[#E9A23B]"
          >
            Explore Trending <TrendingUp className="h-4 w-4" />
          </Link>
        </div>
        <BookShelfGrid
          books={data.trendingBooks}
          emptyLabel="Trending titles will appear here once catalog data is loaded."
        />
      </section>

      {/* Author Spotlight */}
      {data.spotlightAuthor && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16">
          <div className="rounded-3xl border border-[#EDE5DC] bg-white p-6 sm:p-10 shadow-soft">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 flex flex-col items-center text-center lg:items-start lg:text-left space-y-4">
                <Badge variant="secondary">Author Spotlight</Badge>
                <img
                  src={data.spotlightAuthor.image_url || "/images/authors/author-1.svg"}
                  alt={data.spotlightAuthor.name}
                  className="h-28 w-28 rounded-full border-4 border-[#EDE5DC] object-cover"
                />
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#252525]">
                    {data.spotlightAuthor.name}
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {data.spotlightAuthor.biography}
                  </p>
                </div>
                <Button asChild variant="outline">
                  <Link href={`/search?q=${encodeURIComponent(data.spotlightAuthor.name)}`}>
                    View Author&apos;s Books
                  </Link>
                </Button>
              </div>
              <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {data.spotlightAuthorBooks.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Recommended Books */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16">
        <SectionHeader
          eyebrow="Handpicked For You"
          title="Recommended Books"
          href="/shop?sort=rating"
        />
        <BookShelfGrid
          books={data.recommendedBooks}
          emptyLabel="Recommended books will appear here once catalog data is loaded."
        />
      </section>

      {/* Customer Testimonials */}
      {data.testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16">
          <SectionHeader eyebrow="Reader Community" title="What Our Readers Say" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.testimonials.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <Quote className="h-6 w-6 text-[#E9A23B]" />
                  <p className="text-sm text-[#252525] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-[#EDE5DC]">
                  <div>
                    <p className="font-serif text-sm font-semibold text-[#5B4636]">
                      {t.customer_name}
                    </p>
                    <p className="text-xs text-muted-foreground">{t.customer_role}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-[#E9A23B] text-[#E9A23B]" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Newsletter Subscription */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16">
        <div className="rounded-3xl bg-[#EDE5DC]/60 border border-[#D9C3A5]/60 px-6 py-12 text-center space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5B4636]">
            Weekly Reading Letters
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#252525]">
            Get New Releases & Exclusive Book Coupons
          </h2>
          <p className="text-sm text-muted-foreground max-w-lg mx-auto">
            Join 25,000+ readers receiving curated literary picks, author interviews, and early
            access to seasonal sales.
          </p>
          <div className="pt-2">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
