import type { MetadataRoute } from "next";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/shop",
    "/categories",
    "/search",
    "/about",
    "/contact",
    "/faq",
    "/shipping-policy",
    "/return-policy",
    "/privacy-policy",
    "/terms",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
  }));

  if (!isSupabaseConfigured()) return staticRoutes;

  try {
    const supabase = await createClient();
    const [{ data: books }, { data: categories }] = await Promise.all([
      supabase.from("books").select("slug, updated_at").eq("is_active", true),
      supabase.from("categories").select("slug, created_at").eq("is_active", true),
    ]);

    const bookRoutes = (books ?? []).map((b) => ({
      url: `${siteUrl}/books/${b.slug}`,
      lastModified: new Date(b.updated_at),
    }));

    const catRoutes = (categories ?? []).map((c) => ({
      url: `${siteUrl}/categories/${c.slug}`,
      lastModified: new Date(c.created_at),
    }));

    return [...staticRoutes, ...bookRoutes, ...catRoutes];
  } catch {
    return staticRoutes;
  }
}
