import { Suspense } from "react";
import Link from "next/link";
import { ShopCatalog } from "@/components/books/shop-catalog";
import { queryBooks } from "@/lib/data/storefront";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop All Books",
  description: "Browse our full collection of books across 15+ genres with smart filters.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const getStr = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);

  const page = Math.max(1, Number(getStr("page") ?? "1"));
  const pageSize = 12;

  const { books, total, categories, languages, error } = await queryBooks({
    q: getStr("q"),
    category: getStr("category"),
    minPrice: getStr("minPrice") ? Number(getStr("minPrice")) : undefined,
    maxPrice: getStr("maxPrice") ? Number(getStr("maxPrice")) : undefined,
    minRating: getStr("minRating") ? Number(getStr("minRating")) : undefined,
    language: getStr("language"),
    inStockOnly: getStr("inStock") === "true",
    sort: getStr("sort") ?? "newest",
    page,
    pageSize,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {error && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <strong>Database Notice:</strong> {error}. Make sure you ran the SQL migrations and{" "}
          <code>supabase/seed.sql</code> in Supabase.
        </div>
      )}
      <div className="space-y-2">
        <nav className="text-xs text-muted-foreground flex items-center gap-2">
          <Link href="/" className="hover:text-[#5B4636]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#252525] font-medium">Shop All Books</span>
        </nav>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">
          Explore All Books
        </h1>
        <p className="text-sm text-muted-foreground">
          Discover curated fiction, non-fiction, science, technology, and timeless classics.
        </p>
      </div>

      <Suspense fallback={<div className="py-12 text-center text-sm">Loading catalog...</div>}>
        <ShopCatalog
          books={books}
          total={total}
          categories={categories}
          languages={languages}
          page={page}
          pageSize={pageSize}
        />
      </Suspense>
    </div>
  );
}
