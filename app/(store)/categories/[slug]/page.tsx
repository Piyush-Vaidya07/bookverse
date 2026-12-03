import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShopCatalog } from "@/components/books/shop-catalog";
import { queryBooks } from "@/lib/data/storefront";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const getStr = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);

  if (!isSupabaseConfigured()) {
    notFound();
  }

  const supabase = await createClient();
  const { data: category } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!category) {
    notFound();
  }

  const page = Math.max(1, Number(getStr("page") ?? "1"));
  const pageSize = 12;

  const { books, total, categories, languages } = await queryBooks({
    q: getStr("q"),
    category: slug,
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
      <div className="space-y-2">
        <nav className="text-xs text-muted-foreground flex items-center gap-2">
          <Link href="/" className="hover:text-[#5B4636]">
            Home
          </Link>
          <span>/</span>
          <Link href="/categories" className="hover:text-[#5B4636]">
            Categories
          </Link>
          <span>/</span>
          <span className="text-[#252525] font-medium">{category.name}</span>
        </nav>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">
          {category.name}
        </h1>
        {category.description && (
          <p className="text-sm text-muted-foreground max-w-2xl">{category.description}</p>
        )}
      </div>

      <Suspense fallback={<div className="py-12 text-center text-sm">Loading...</div>}>
        <ShopCatalog
          books={books}
          total={total}
          categories={categories}
          languages={languages}
          page={page}
          pageSize={pageSize}
          basePath={`/categories/${slug}`}
          lockedCategorySlug={slug}
        />
      </Suspense>
    </div>
  );
}
