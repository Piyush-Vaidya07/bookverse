import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { Category } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Browse Categories",
  description: "Explore books across Fiction, Science, Technology, Business, History, and more.",
};

export default async function CategoriesPage() {
  let categories: (Category & { book_count?: number })[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data: cats } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    const { data: bookRows } = await supabase
      .from("books")
      .select("category_id")
      .eq("is_active", true);

    const counts = new Map<string, number>();
    for (const b of bookRows ?? []) {
      if (b.category_id) counts.set(b.category_id, (counts.get(b.category_id) ?? 0) + 1);
    }

    categories = ((cats as Category[]) ?? []).map((c) => ({
      ...c,
      book_count: counts.get(c.id) ?? 0,
    }));
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <nav className="text-xs text-muted-foreground flex items-center gap-2">
          <Link href="/" className="hover:text-[#5B4636]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#252525] font-medium">Categories</span>
        </nav>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">
          Browse by Category
        </h1>
        <p className="text-sm text-muted-foreground">
          Explore 15+ carefully curated reading categories tailored for every curiosity.
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D9C3A5] bg-white p-12 text-center text-sm text-muted-foreground">
          No categories found yet. Run the Supabase seed script to populate categories.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group overflow-hidden rounded-2xl border border-[#EDE5DC] bg-white shadow-soft hover:shadow-book transition-all"
            >
              <div className="aspect-[16/9] overflow-hidden bg-[#FAF8F5]">
                <img
                  src={cat.image_url || `/images/categories/${cat.slug}.svg`}
                  alt={cat.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#252525] group-hover:text-[#5B4636]">
                    {cat.name}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                    {cat.description}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-[#5B4636]">
                    {cat.book_count ?? 0} {cat.book_count === 1 ? "book" : "books"}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-[#5B4636] shrink-0 mt-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
