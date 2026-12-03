-- BOOKVERSE Schema & Table Privilege Grants (004_grants.sql)
-- Fixes "permission denied for table books" (PostgreSQL 42501) by granting schema/table
-- privileges to Supabase roles while keeping Row Level Security (RLS) enforced on every table.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Service role full access for trusted server-side operations
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO service_role;

-- Public storefront read access (filtered by RLS: only active books/categories/banners/testimonials)
GRANT SELECT ON
  public.categories,
  public.authors,
  public.books,
  public.reviews,
  public.banners,
  public.testimonials,
  public.site_settings
TO anon, authenticated;

-- Public lead/contact submission (protected by RLS)
GRANT INSERT ON
  public.newsletter_subscribers,
  public.contact_messages
TO anon, authenticated;

-- Authenticated user & admin table privileges (strictly enforced by RLS policies)
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.profiles,
  public.addresses,
  public.carts,
  public.cart_items,
  public.wishlists,
  public.coupons,
  public.orders,
  public.order_items,
  public.payments,
  public.reviews,
  public.coupon_usages,
  public.recently_viewed,
  public.categories,
  public.authors,
  public.books,
  public.banners,
  public.testimonials,
  public.site_settings,
  public.inventory_logs,
  public.newsletter_subscribers,
  public.contact_messages,
  public.notification_logs
TO authenticated;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Function execution privileges
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.create_order_atomic(UUID, JSONB, JSONB, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order_atomic(UUID, JSONB, JSONB, TEXT, TEXT, TEXT, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.cancel_order_atomic(UUID, UUID, BOOLEAN, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancel_order_atomic(UUID, UUID, BOOLEAN, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.adjust_book_stock(UUID, UUID, INTEGER, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.adjust_book_stock(UUID, UUID, INTEGER, TEXT) TO service_role;
