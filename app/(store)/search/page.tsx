import { Suspense } from "react";
import Link from "next/link";
import { ShopCatalog } from "@/components/books/shop-catalog";
import { queryBooks } from "@/lib/data/storefront";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Search Books",
  description: "Search BOOKVERSE by title, author, ISBN, publisher, or category.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const getStr = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const q = getStr("q") ?? "";
  const page = Math.max(1, Number(getStr("page") ?? "1"));
  const pageSize = 12;

  const { books, total, categories, languages } = await queryBooks({
    q,
    category: getStr("category"),
    minPrice: getStr("minPrice") ? Number(getStr("minPrice")) : undefined,
    maxPrice: getStr("maxPrice") ? Number(getStr("maxPrice")) : undefined,
    minRating: getStr("minRating") ? Number(getStr("minRating")) : undefined,
    language: getStr("language"),
    inStockOnly: getStr("inStock") === "true",
    sort: getStr("sort") ?? "popularity",
    page,
    pageSize,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <nav className="text-xs text-muted-foreground flex items-center gap-2">
          <Link href="/" className="hover:text-[#5B4636]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#252525] font-medium">Search</span>
        </nav>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">
          {q ? `Search Results for "${q}"` : "Advanced Book Search"}
        </h1>
        <p className="text-sm text-muted-foreground">
          Search across titles, authors, ISBN numbers, publishers, and keywords.
        </p>
      </div>

      <Suspense fallback={<div className="py-12 text-center text-sm">Searching...</div>}>
        <ShopCatalog
          books={books}
          total={total}
          categories={categories}
          languages={languages}
          page={page}
          pageSize={pageSize}
          basePath="/search"
        />
      </Suspense>
    </div>
  );
}
