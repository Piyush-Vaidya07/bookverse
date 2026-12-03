import { runSampleSeed } from "@/lib/data/seed-runner";
import { createAdminClient, createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { Author, Banner, Book, Category, Testimonial } from "@/types/database";

let autoSeedPromise: Promise<void> | null = null;

async function ensureCatalogSeededIfEmpty() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey || serviceKey.includes("your-supabase-service-role-key")) {
    return;
  }
  if (autoSeedPromise) {
    await autoSeedPromise;
    return;
  }
  autoSeedPromise = (async () => {
    try {
      const admin = createAdminClient();
      const { count, error } = await admin
        .from("books")
        .select("id", { count: "exact", head: true });
      if (!error && (count ?? 0) === 0) {
        await runSampleSeed(admin);
      }
    } catch {
      // Ignore if migrations haven't been run yet
    } finally {
      autoSeedPromise = null;
    }
  })();
  await autoSeedPromise;
}

export async function getStorefrontHomeData() {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      error: null as string | null,
      announcement: {
        enabled: true,
        text: "Free standard delivery on orders over ₹499 • Use code BOOKVERSE10 for 10% off",
        link: "/shop",
      },
      promoOffer: {
        badge: "Weekend Reading Deal",
        title: "Save Extra 10% on Orders Above ₹499",
        description:
          "Apply code BOOKVERSE10 at checkout or flat ₹150 off above ₹999 with READMORE150.",
        coupon_code: "BOOKVERSE10",
        cta_text: "Shop Bestsellers",
        cta_link: "/shop?sort=popularity",
      },
      banners: [] as Banner[],
      categories: [] as Category[],
      featuredBooks: [] as Book[],
      bestsellerBooks: [] as Book[],
      newArrivals: [] as Book[],
      trendingBooks: [] as Book[],
      recommendedBooks: [] as Book[],
      spotlightAuthor: null as Author | null,
      spotlightAuthorBooks: [] as Book[],
      testimonials: [] as Testimonial[],
    };
  }

  await ensureCatalogSeededIfEmpty();

  await ensureCatalogSeededIfEmpty();

  const supabase = await createClient();

  const [
    { data: settings },
    { data: banners },
    { data: categories, error: catErr },
    { data: featuredBooks, error: booksErr },
    { data: bestsellerBooks },
    { data: newArrivals },
    { data: trendingBooks },
    { data: recommendedBooks },
    { data: spotlightAuthor },
    { data: testimonials },
  ] = await Promise.all([
    supabase.from("site_settings").select("key, value"),
    supabase
      .from("banners")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("books")
      .select("*, author:authors(*), category:categories(*)")
      .eq("is_active", true)
      .eq("is_featured", true)
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("books")
      .select("*, author:authors(*), category:categories(*)")
      .eq("is_active", true)
      .eq("is_bestseller", true)
      .order("sales_count", { ascending: false })
      .limit(8),
    supabase
      .from("books")
      .select("*, author:authors(*), category:categories(*)")
      .eq("is_active", true)
      .order("publication_date", { ascending: false, nullsFirst: false })
      .limit(8),
    supabase
      .from("books")
      .select("*, author:authors(*), category:categories(*)")
      .eq("is_active", true)
      .eq("is_trending", true)
      .order("average_rating", { ascending: false })
      .limit(8),
    supabase
      .from("books")
      .select("*, author:authors(*), category:categories(*)")
      .eq("is_active", true)
      .order("average_rating", { ascending: false })
      .limit(8),
    supabase.from("authors").select("*").eq("is_spotlight", true).limit(1).maybeSingle(),
    supabase
      .from("testimonials")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .limit(6),
  ]);

  const settingsMap = new Map((settings ?? []).map((s) => [s.key, s.value]));

  let spotlightAuthorBooks: Book[] = [];
  if (spotlightAuthor) {
    const { data } = await supabase
      .from("books")
      .select("*, author:authors(*), category:categories(*)")
      .eq("is_active", true)
      .eq("author_id", spotlightAuthor.id)
      .limit(5);
    spotlightAuthorBooks = (data as Book[]) ?? [];
  }

  return {
    configured: true,
    error: booksErr?.message ?? catErr?.message ?? null,
    announcement: settingsMap.get("announcement_bar") ?? {
      enabled: true,
      text: "Free standard delivery on orders over ₹499 • Use code BOOKVERSE10 for 10% off",
      link: "/shop",
    },
    promoOffer: settingsMap.get("promo_offer") ?? {
      badge: "Weekend Reading Deal",
      title: "Save Extra 10% on Orders Above ₹499",
      description:
        "Apply code BOOKVERSE10 at checkout or flat ₹150 off above ₹999 with READMORE150.",
      coupon_code: "BOOKVERSE10",
      cta_text: "Shop Bestsellers",
      cta_link: "/shop?sort=popularity",
    },
    banners: (banners as Banner[]) ?? [],
    categories: (categories as Category[]) ?? [],
    featuredBooks: (featuredBooks as Book[]) ?? [],
    bestsellerBooks: (bestsellerBooks as Book[]) ?? [],
    newArrivals: (newArrivals as Book[]) ?? [],
    trendingBooks: (trendingBooks as Book[]) ?? [],
    recommendedBooks: (recommendedBooks as Book[]) ?? [],
    spotlightAuthor: (spotlightAuthor as Author) ?? null,
    spotlightAuthorBooks,
    testimonials: (testimonials as Testimonial[]) ?? [],
  };
}

export interface ShopFilterParams {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  language?: string;
  inStockOnly?: boolean;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export async function queryBooks(params: ShopFilterParams) {
  if (!isSupabaseConfigured()) {
    return {
      books: [] as Book[],
      total: 0,
      categories: [] as Category[],
      languages: [] as string[],
      error: "Supabase environment variables are not configured.",
    };
  }

  await ensureCatalogSeededIfEmpty();

  const supabase = await createClient();
  const page = Math.max(1, params.page ?? 1);
  const pageSize = params.pageSize ?? 12;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data: categories, error: catError } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  let query = supabase
    .from("books")
    .select("*, author:authors(*), category:categories(*)", { count: "exact" })
    .eq("is_active", true);

  if (params.category) {
    const matchedCat = (categories ?? []).find(
      (c) => c.slug === params.category || c.id === params.category
    );
    if (matchedCat) {
      query = query.eq("category_id", matchedCat.id);
    }
  }

  if (params.minPrice !== undefined && !Number.isNaN(params.minPrice)) {
    query = query.gte("selling_price", params.minPrice);
  }
  if (params.maxPrice !== undefined && !Number.isNaN(params.maxPrice)) {
    query = query.lte("selling_price", params.maxPrice);
  }
  if (params.minRating !== undefined && !Number.isNaN(params.minRating)) {
    query = query.gte("average_rating", params.minRating);
  }
  if (params.language) {
    query = query.eq("language", params.language);
  }
  if (params.inStockOnly) {
    query = query.gt("stock_quantity", 0);
  }

  if (params.q && params.q.trim() !== "") {
    const term = params.q.trim();
    // Search matching authors first so author search also works cleanly
    const { data: matchedAuthors } = await supabase
      .from("authors")
      .select("id")
      .ilike("name", `%${term}%`);

    const authorIds = (matchedAuthors ?? []).map((a) => a.id);
    const filters = [
      `title.ilike.%${term}%`,
      `isbn.ilike.%${term}%`,
      `publisher.ilike.%${term}%`,
      `description.ilike.%${term}%`,
    ];
    if (authorIds.length > 0) {
      filters.push(`author_id.in.(${authorIds.join(",")})`);
    }
    query = query.or(filters.join(","));
  }

  switch (params.sort) {
    case "price_asc":
      query = query.order("selling_price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("selling_price", { ascending: false });
      break;
    case "popularity":
      query = query.order("sales_count", { ascending: false });
      break;
    case "rating":
      query = query.order("average_rating", { ascending: false });
      break;
    case "newest":
    default:
      query = query.order("created_at", { ascending: false });
      break;
  }

  const { data: books, count, error: booksError } = await query.range(from, to);

  const { data: langRows } = await supabase
    .from("books")
    .select("language")
    .eq("is_active", true);
  const languages = Array.from(
    new Set((langRows ?? []).map((r) => r.language).filter(Boolean))
  ).sort();

  return {
    books: (books as Book[]) ?? [],
    total: count ?? 0,
    categories: (categories as Category[]) ?? [],
    languages,
    error: booksError?.message ?? catError?.message ?? null,
  };
}
