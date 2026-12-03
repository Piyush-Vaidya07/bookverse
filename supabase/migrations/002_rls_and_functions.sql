-- BOOKVERSE Row Level Security & Transactional RPC Functions (002_rls_and_functions.sql)

-- Helper: Check if current authenticated user is an active admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_suspended = FALSE
  );
$$;

-- Enable RLS on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_usages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recently_viewed ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

-- CATEGORIES (Public active read, admin manage)
CREATE POLICY "Public read active categories" ON public.categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Admins manage categories" ON public.categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- AUTHORS (Public read, admin manage)
CREATE POLICY "Public read authors" ON public.authors
  FOR SELECT USING (TRUE);

CREATE POLICY "Admins manage authors" ON public.authors
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- BOOKS (Public active read, admin manage)
CREATE POLICY "Public read active books" ON public.books
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Admins manage books" ON public.books
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ADDRESSES
CREATE POLICY "Users manage own addresses" ON public.addresses
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins view addresses" ON public.addresses
  FOR SELECT USING (public.is_admin());

-- CARTS
CREATE POLICY "Users manage own cart" ON public.carts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- CART ITEMS
CREATE POLICY "Users manage own cart items" ON public.cart_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_items.cart_id AND c.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_items.cart_id AND c.user_id = auth.uid())
  );

-- WISHLISTS
CREATE POLICY "Users manage own wishlist" ON public.wishlists
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- COUPONS (Authenticated users can read active coupons; admins manage all)
CREATE POLICY "Authenticated read active coupons" ON public.coupons
  FOR SELECT USING ((is_active = TRUE AND auth.uid() IS NOT NULL) OR public.is_admin());

CREATE POLICY "Admins manage coupons" ON public.coupons
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ORDERS (Users read own; admins read/update; inserts happen via SECURITY DEFINER RPC)
CREATE POLICY "Users read own orders" ON public.orders
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Admins update orders" ON public.orders
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ORDER ITEMS
CREATE POLICY "Users read own order items" ON public.order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_items.order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );

-- PAYMENTS
CREATE POLICY "Users read own payments" ON public.payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = payments.order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );

CREATE POLICY "Admins manage payments" ON public.payments
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- REVIEWS (Public read; only verified delivered-order purchasers can insert; owner/admin can update/delete)
CREATE POLICY "Public read reviews" ON public.reviews
  FOR SELECT USING (TRUE);

CREATE POLICY "Verified purchasers insert reviews" ON public.reviews
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1
      FROM public.order_items oi
      JOIN public.orders o ON o.id = oi.order_id
      WHERE oi.id = reviews.order_item_id
        AND oi.book_id = reviews.book_id
        AND o.user_id = auth.uid()
        AND o.order_status = 'Delivered'
    )
  );

CREATE POLICY "Review owners update own reviews" ON public.reviews
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Review owners or admins delete reviews" ON public.reviews
  FOR DELETE USING (auth.uid() = user_id OR public.is_admin());

-- INVENTORY LOGS
CREATE POLICY "Admins manage inventory logs" ON public.inventory_logs
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- COUPON USAGES
CREATE POLICY "Users view own coupon usages" ON public.coupon_usages
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- NEWSLETTER SUBSCRIBERS
CREATE POLICY "Public subscribe newsletter" ON public.newsletter_subscribers
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Admins manage newsletter subscribers" ON public.newsletter_subscribers
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins update delete newsletter subscribers" ON public.newsletter_subscribers
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- BANNERS
CREATE POLICY "Public read active banners" ON public.banners
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Admins manage banners" ON public.banners
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- TESTIMONIALS
CREATE POLICY "Public read active testimonials" ON public.testimonials
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Admins manage testimonials" ON public.testimonials
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- SITE SETTINGS
CREATE POLICY "Public read site settings" ON public.site_settings
  FOR SELECT USING (TRUE);

CREATE POLICY "Admins manage site settings" ON public.site_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- NOTIFICATION LOGS
CREATE POLICY "Admins read notification logs" ON public.notification_logs
  FOR SELECT USING (public.is_admin());

-- CONTACT MESSAGES
CREATE POLICY "Public submit contact message" ON public.contact_messages
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Admins manage contact messages" ON public.contact_messages
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- RECENTLY VIEWED
CREATE POLICY "Users manage own recently viewed" ON public.recently_viewed
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- TRANSACTIONAL RPC FUNCTIONS
-- ============================================================================

-- 1. Atomic Order Creation (Prevents overselling, validates prices, applies coupons, logs inventory)
CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_user_id UUID,
  p_items JSONB, -- Array of { "book_id": uuid, "quantity": int }
  p_shipping_address JSONB,
  p_delivery_method TEXT,
  p_payment_method TEXT,
  p_coupon_code TEXT DEFAULT NULL,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing_order public.orders%ROWTYPE;
  v_item JSONB;
  v_book RECORD;
  v_qty INTEGER;
  v_subtotal NUMERIC(10,2) := 0;
  v_discount NUMERIC(10,2) := 0;
  v_shipping NUMERIC(10,2) := 0;
  v_tax NUMERIC(10,2) := 0;
  v_total NUMERIC(10,2) := 0;
  v_coupon RECORD;
  v_coupon_id UUID := NULL;
  v_total_uses INTEGER;
  v_user_uses INTEGER;
  v_order_id UUID;
  v_order_number TEXT;
  v_payment_status TEXT;
  v_order_status TEXT;
  v_user_suspended BOOLEAN;
BEGIN
  -- Check user exists and not suspended
  SELECT is_suspended INTO v_user_suspended FROM public.profiles WHERE id = p_user_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Customer profile not found';
  END IF;
  IF v_user_suspended THEN
    RAISE EXCEPTION 'Account is suspended and cannot place orders';
  END IF;

  -- Idempotency check (prevents duplicate orders on retries/double-clicks)
  IF p_idempotency_key IS NOT NULL AND p_idempotency_key <> '' THEN
    SELECT * INTO v_existing_order FROM public.orders WHERE idempotency_key = p_idempotency_key AND user_id = p_user_id;
    IF FOUND THEN
      RETURN jsonb_build_object(
        'order_id', v_existing_order.id,
        'order_number', v_existing_order.order_number,
        'total_amount', v_existing_order.total_amount,
        'duplicate', TRUE
      );
    END IF;
  END IF;

  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart is empty';
  END IF;

  IF p_delivery_method NOT IN ('standard', 'express') THEN
    RAISE EXCEPTION 'Invalid delivery method';
  END IF;

  IF p_payment_method NOT IN ('razorpay', 'cod', 'stripe') THEN
    RAISE EXCEPTION 'Invalid payment method';
  END IF;

  -- First pass: lock rows in deterministic order to avoid deadlocks and validate stock + compute subtotal
  FOR v_item IN
    SELECT value FROM jsonb_array_elements(p_items) ORDER BY (value ->> 'book_id')
  LOOP
    v_qty := (v_item ->> 'quantity')::INTEGER;
    IF v_qty IS NULL OR v_qty <= 0 THEN
      RAISE EXCEPTION 'Invalid quantity for book';
    END IF;

    SELECT b.id, b.title, b.cover_image, b.selling_price, b.stock_quantity, b.is_active, a.name AS author_name
    INTO v_book
    FROM public.books b
    LEFT JOIN public.authors a ON a.id = b.author_id
    WHERE b.id = (v_item ->> 'book_id')::UUID
    FOR UPDATE OF b;

    IF NOT FOUND OR NOT v_book.is_active THEN
      RAISE EXCEPTION 'Book is unavailable';
    END IF;

    IF v_book.stock_quantity < v_qty THEN
      RAISE EXCEPTION 'Insufficient stock for "%". Available: %', v_book.title, v_book.stock_quantity;
    END IF;

    v_subtotal := v_subtotal + (v_book.selling_price * v_qty);
  END LOOP;

  -- Coupon validation on server
  IF p_coupon_code IS NOT NULL AND TRIM(p_coupon_code) <> '' THEN
    SELECT * INTO v_coupon
    FROM public.coupons
    WHERE UPPER(code) = UPPER(TRIM(p_coupon_code))
    FOR UPDATE;

    IF NOT FOUND OR NOT v_coupon.is_active THEN
      RAISE EXCEPTION 'Invalid or inactive coupon code';
    END IF;

    IF v_coupon.start_date > NOW() THEN
      RAISE EXCEPTION 'Coupon is not active yet';
    END IF;

    IF v_coupon.expiry_date IS NOT NULL AND v_coupon.expiry_date < NOW() THEN
      RAISE EXCEPTION 'Coupon has expired';
    END IF;

    IF v_subtotal < v_coupon.minimum_purchase THEN
      RAISE EXCEPTION 'Minimum purchase of ₹% required for this coupon', v_coupon.minimum_purchase;
    END IF;

    IF v_coupon.usage_limit IS NOT NULL THEN
      SELECT COUNT(*) INTO v_total_uses FROM public.coupon_usages WHERE coupon_id = v_coupon.id;
      IF v_total_uses >= v_coupon.usage_limit THEN
        RAISE EXCEPTION 'Coupon usage limit reached';
      END IF;
    END IF;

    IF v_coupon.per_user_limit IS NOT NULL THEN
      SELECT COUNT(*) INTO v_user_uses FROM public.coupon_usages WHERE coupon_id = v_coupon.id AND user_id = p_user_id;
      IF v_user_uses >= v_coupon.per_user_limit THEN
        RAISE EXCEPTION 'You have already reached the usage limit for this coupon';
      END IF;
    END IF;

    IF v_coupon.discount_type = 'percentage' THEN
      v_discount := ROUND((v_subtotal * v_coupon.discount_value / 100.0)::numeric, 2);
      IF v_coupon.maximum_discount IS NOT NULL AND v_discount > v_coupon.maximum_discount THEN
        v_discount := v_coupon.maximum_discount;
      END IF;
    ELSE
      v_discount := LEAST(v_coupon.discount_value, v_subtotal);
    END IF;

    v_coupon_id := v_coupon.id;
  END IF;

  -- Shipping: Free standard shipping over ₹499, else ₹49; Express is ₹129
  IF p_delivery_method = 'express' THEN
    v_shipping := 129.00;
  ELSE
    v_shipping := CASE WHEN (v_subtotal - v_discount) >= 499 THEN 0.00 ELSE 49.00 END;
  END IF;

  -- Books in India are GST exempt (0%) or 5% packaging/service tax; keep tax 0 on books or 0% clear breakdown
  v_tax := 0.00;
  v_total := GREATEST(0, v_subtotal - v_discount + v_shipping + v_tax);

  v_order_number := 'BV-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::text, '-', '') FROM 1 FOR 6));
  v_payment_status := 'Pending';
  v_order_status := CASE WHEN p_payment_method = 'cod' THEN 'Confirmed' ELSE 'Pending' END;

  INSERT INTO public.orders (
    user_id, order_number, subtotal, discount_amount, shipping_amount, tax_amount, total_amount,
    coupon_id, shipping_address, delivery_method, payment_method, payment_status, order_status, idempotency_key
  ) VALUES (
    p_user_id, v_order_number, v_subtotal, v_discount, v_shipping, v_tax, v_total,
    v_coupon_id, p_shipping_address, p_delivery_method, p_payment_method, v_payment_status, v_order_status, p_idempotency_key
  ) RETURNING id INTO v_order_id;

  -- Insert order items, deduct stock, update sales_count, log inventory
  FOR v_item IN
    SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item ->> 'quantity')::INTEGER;
    SELECT b.id, b.title, b.cover_image, b.selling_price, b.stock_quantity, a.name AS author_name
    INTO v_book
    FROM public.books b
    LEFT JOIN public.authors a ON a.id = b.author_id
    WHERE b.id = (v_item ->> 'book_id')::UUID;

    INSERT INTO public.order_items (
      order_id, book_id, book_title, book_image, author_name, unit_price, quantity, total_price
    ) VALUES (
      v_order_id, v_book.id, v_book.title, v_book.cover_image, COALESCE(v_book.author_name, 'Unknown Author'),
      v_book.selling_price, v_qty, (v_book.selling_price * v_qty)
    );

    UPDATE public.books
    SET
      stock_quantity = stock_quantity - v_qty,
      sales_count = sales_count + v_qty
    WHERE id = v_book.id;

    INSERT INTO public.inventory_logs (book_id, admin_id, previous_stock, changed_quantity, new_stock, reason)
    VALUES (v_book.id, NULL, v_book.stock_quantity, -v_qty, v_book.stock_quantity - v_qty, 'Order ' || v_order_number);
  END LOOP;

  -- Record coupon usage
  IF v_coupon_id IS NOT NULL THEN
    INSERT INTO public.coupon_usages (coupon_id, user_id, order_id)
    VALUES (v_coupon_id, p_user_id, v_order_id);
  END IF;

  -- Initial payment row
  INSERT INTO public.payments (order_id, provider, payment_amount, payment_status, payment_method)
  VALUES (v_order_id, p_payment_method, v_total, v_payment_status, p_payment_method);

  -- Clear user's cart
  DELETE FROM public.cart_items
  WHERE cart_id IN (SELECT id FROM public.carts WHERE user_id = p_user_id);

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'discount_amount', v_discount,
    'shipping_amount', v_shipping,
    'tax_amount', v_tax,
    'total_amount', v_total,
    'duplicate', FALSE
  );
END;
$$;

-- 2. Atomic Order Cancellation (restores stock)
CREATE OR REPLACE FUNCTION public.cancel_order_atomic(
  p_order_id UUID,
  p_actor_id UUID,
  p_is_admin BOOLEAN DEFAULT FALSE,
  p_reason TEXT DEFAULT 'Cancelled by user'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_oi RECORD;
  v_prev_stock INTEGER;
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF NOT p_is_admin AND v_order.user_id <> p_actor_id THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF v_order.order_status IN ('Cancelled', 'Delivered', 'Returned', 'Out for Delivery') AND NOT p_is_admin THEN
    RAISE EXCEPTION 'Order in status "%" cannot be cancelled', v_order.order_status;
  END IF;

  IF v_order.order_status = 'Cancelled' THEN
    RETURN jsonb_build_object('order_id', v_order.id, 'already_cancelled', TRUE);
  END IF;

  -- Restore stock
  FOR v_oi IN SELECT * FROM public.order_items WHERE order_id = p_order_id AND book_id IS NOT NULL
  LOOP
    SELECT stock_quantity INTO v_prev_stock FROM public.books WHERE id = v_oi.book_id FOR UPDATE;
    IF FOUND THEN
      UPDATE public.books
      SET
        stock_quantity = stock_quantity + v_oi.quantity,
        sales_count = GREATEST(0, sales_count - v_oi.quantity)
      WHERE id = v_oi.book_id;

      INSERT INTO public.inventory_logs (book_id, admin_id, previous_stock, changed_quantity, new_stock, reason)
      VALUES (
        v_oi.book_id,
        CASE WHEN p_is_admin THEN p_actor_id ELSE NULL END,
        v_prev_stock,
        v_oi.quantity,
        v_prev_stock + v_oi.quantity,
        p_reason || ' (' || v_order.order_number || ')'
      );
    END IF;
  END LOOP;

  UPDATE public.orders
  SET
    order_status = 'Cancelled',
    payment_status = CASE WHEN payment_status = 'Paid' THEN 'Refunded' ELSE payment_status END
  WHERE id = p_order_id;

  RETURN jsonb_build_object('order_id', p_order_id, 'order_status', 'Cancelled');
END;
$$;

-- 3. Atomic Admin Stock Adjustment
CREATE OR REPLACE FUNCTION public.adjust_book_stock(
  p_book_id UUID,
  p_admin_id UUID,
  p_new_stock INTEGER,
  p_reason TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prev_stock INTEGER;
  v_delta INTEGER;
BEGIN
  IF p_new_stock < 0 THEN
    RAISE EXCEPTION 'Stock cannot be negative';
  END IF;

  SELECT stock_quantity INTO v_prev_stock FROM public.books WHERE id = p_book_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Book not found';
  END IF;

  v_delta := p_new_stock - v_prev_stock;

  UPDATE public.books SET stock_quantity = p_new_stock WHERE id = p_book_id;

  INSERT INTO public.inventory_logs (book_id, admin_id, previous_stock, changed_quantity, new_stock, reason)
  VALUES (p_book_id, p_admin_id, v_prev_stock, v_delta, p_new_stock, p_reason);

  RETURN jsonb_build_object(
    'book_id', p_book_id,
    'previous_stock', v_prev_stock,
    'changed_quantity', v_delta,
    'new_stock', p_new_stock
  );
END;
$$;

-- ============================================================================
-- ROLE PRIVILEGES (RLS remains enforced on all tables)
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO service_role;

GRANT SELECT ON
  public.categories, public.authors, public.books, public.reviews,
  public.banners, public.testimonials, public.site_settings
TO anon, authenticated;

GRANT INSERT ON public.newsletter_subscribers, public.contact_messages TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.profiles, public.addresses, public.carts, public.cart_items,
  public.wishlists, public.coupons, public.orders, public.order_items,
  public.payments, public.reviews, public.coupon_usages, public.recently_viewed,
  public.categories, public.authors, public.books, public.banners,
  public.testimonials, public.site_settings, public.inventory_logs,
  public.newsletter_subscribers, public.contact_messages, public.notification_logs
TO authenticated;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.create_order_atomic(UUID, JSONB, JSONB, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order_atomic(UUID, JSONB, JSONB, TEXT, TEXT, TEXT, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.cancel_order_atomic(UUID, UUID, BOOLEAN, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancel_order_atomic(UUID, UUID, BOOLEAN, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.adjust_book_stock(UUID, UUID, INTEGER, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.adjust_book_stock(UUID, UUID, INTEGER, TEXT) TO service_role;
