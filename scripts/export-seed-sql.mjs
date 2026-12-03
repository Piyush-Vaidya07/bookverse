import fs from "node:fs";
import { SAMPLE_AUTHORS, SAMPLE_BOOKS, SAMPLE_CATEGORIES } from "../lib/data/seed-runner.ts";

const esc = (s) => String(s).replace(/'/g, "''");

const catSql = SAMPLE_CATEGORIES.map(
  (c) =>
    `  ('${esc(c.name)}', '${esc(c.slug)}', '${esc(c.description)}', '${esc(c.image_url)}', TRUE, ${c.display_order})`
).join(",\n");

const authSql = SAMPLE_AUTHORS.map(
  (a) =>
    `  ('${esc(a.name)}', '${esc(a.biography)}', '${esc(a.image_url)}', ${a.is_spotlight ? "TRUE" : "FALSE"})`
).join(",\n");

const bookSql = SAMPLE_BOOKS.map(
  (b) => `  (
    '${esc(b.title)}', '${esc(b.slug)}',
    (SELECT id FROM auth WHERE name = '${esc(b.author)}' LIMIT 1),
    (SELECT id FROM cat WHERE slug = '${esc(b.category)}' LIMIT 1),
    '${esc(b.publisher)}', '${esc(b.isbn)}',
    '${esc(b.description)}',
    '${esc(b.cover_image)}',
    ${b.original_price}.00, ${b.selling_price}.00, ${b.stock_quantity}, '${esc(b.language)}', ${b.pages}, '${esc(b.edition)}', '${esc(b.publication_date)}',
    ${b.average_rating}, ${b.total_reviews}, ${b.sales_count}, ${b.is_featured ? "TRUE" : "FALSE"}, ${b.is_bestseller ? "TRUE" : "FALSE"}, ${b.is_trending ? "TRUE" : "FALSE"}, TRUE
  )`
).join(",\n");

const sql = `-- BOOKVERSE Full Sample Catalog Seed (${SAMPLE_BOOKS.length} Books across ${SAMPLE_CATEGORIES.length} Categories)
-- Run after 001_schema.sql, 002_rls_and_functions.sql, and 003_storage.sql

INSERT INTO public.categories (name, slug, description, image_url, is_active, display_order) VALUES
${catSql}
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.authors (name, biography, image_url, is_spotlight) VALUES
${authSql}
ON CONFLICT DO NOTHING;

WITH cat AS (SELECT id, slug FROM public.categories),
     auth AS (SELECT id, name FROM public.authors)
INSERT INTO public.books (
  title, slug, author_id, category_id, publisher, isbn, description, cover_image,
  original_price, selling_price, stock_quantity, language, pages, edition, publication_date,
  average_rating, total_reviews, sales_count, is_featured, is_bestseller, is_trending, is_active
) VALUES
${bookSql}
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.coupons (code, description, discount_type, discount_value, minimum_purchase, maximum_discount, usage_limit, per_user_limit, is_active) VALUES
  ('BOOKVERSE10', '10% off on orders above ₹499 (max ₹250)', 'percentage', 10.00, 499.00, 250.00, 1000, 3, TRUE),
  ('READMORE150', 'Flat ₹150 off on orders above ₹999', 'fixed', 150.00, 999.00, 150.00, 500, 2, TRUE),
  ('FIRSTREAD', '15% welcome discount for new readers (max ₹300)', 'percentage', 15.00, 399.00, 300.00, NULL, 1, TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.banners (title, subtitle, badge_text, image_url, button_text, button_link, is_active, display_order) VALUES
  ('Discover Your Next Favorite Book', 'Explore thousands of books across genres and find your next great read.', 'Curated Autumn Collection 2026', '/images/banners/hero-banner.svg', 'Explore Books', '/shop', TRUE, 1),
  ('Monsoon Reading Festival — Up to 30% Off', 'Use code BOOKVERSE10 for an extra 10% savings on curated bestsellers and timeless classics.', 'Limited Time Offer', '/images/banners/promo-banner.svg', 'Shop Offers', '/shop?sort=popularity', TRUE, 2)
ON CONFLICT DO NOTHING;

INSERT INTO public.testimonials (customer_name, customer_role, quote, rating, is_active, display_order) VALUES
  ('Ananya Sharma', 'Avid Reader, Bengaluru', 'BOOKVERSE feels like walking into an independent sunlit bookshop. Every hardcover arrived wrapped in craft paper without a single bent corner.', 5, TRUE, 1),
  ('Siddharth Nair', 'Software Architect, Mumbai', 'Their Technology and Science catalog is unmatched. Same-day dispatch and super clean order tracking made my team order effortless.', 5, TRUE, 2),
  ('Priya Deshpande', 'Literature Professor, Pune', 'The curated author spotlights and verified reader reviews led me to three of my favorite novels this year.', 5, TRUE, 3)
ON CONFLICT DO NOTHING;

INSERT INTO public.site_settings (key, value) VALUES
  ('announcement_bar', '{"enabled": true, "text": "Free standard delivery on orders over ₹499 • Use code BOOKVERSE10 for 10% off", "link": "/shop"}'::jsonb),
  ('promo_offer', '{"badge": "Weekend Reading Deal", "title": "Save Extra 10% on Orders Above ₹499", "description": "Apply code BOOKVERSE10 at checkout or flat ₹150 off above ₹999 with READMORE150.", "coupon_code": "BOOKVERSE10", "cta_text": "Shop Bestsellers", "cta_link": "/shop?sort=popularity"}'::jsonb)
ON CONFLICT (key) DO NOTHING;
`;

fs.writeFileSync("supabase/seed.sql", sql);
console.log(`Updated supabase/seed.sql with ${SAMPLE_BOOKS.length} books across ${SAMPLE_CATEGORIES.length} categories.`);
