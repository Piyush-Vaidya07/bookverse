# BOOKVERSE — Full-Stack Online Bookstore

BOOKVERSE is a production-ready online bookstore built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase (PostgreSQL, Auth, Storage, RLS)**, **Razorpay** (plus optional Stripe & COD), and **Resend** transactional emails.

## 1. Features Implemented

- **Customer Storefront**: Editorial homepage (hero showcase, categories, featured, bestsellers, new arrivals, trending, recommended, discount banner, author spotlight, testimonials, newsletter), Shop page (grid/list view, search, multi-facet filtering, sorting, pagination), Categories, Advanced Search, and Book Details (quantity limits, Buy Now, Wishlist, Share, Related & Recently Viewed books, Verified-Purchase Reviews).
- **Authentication & Profile**: Supabase Auth Signup (with password strength indicator & email verification), Login (with role-based redirect), Forgot/Reset Password, Google OAuth support, Profile & Avatar upload (`profile-avatars`), and Saved Shipping Addresses.
- **Shopping Cart & Checkout**: Persistent Supabase cart for authenticated users, `localStorage` guest cart with automatic server merge on login, server-side coupon validation, 5-step checkout, and atomic PostgreSQL order creation (`create_order_atomic`) preventing overselling and client-side price tampering.
- **Payments & Webhooks**: Server-side Razorpay order creation, HMAC SHA-256 signature verification (`/api/payments/razorpay/verify`), verified Razorpay & Stripe webhooks (`/api/webhooks/razorpay`, `/api/webhooks/stripe`), and Cash on Delivery.
- **Orders & Invoices**: Order tracking timeline, downloadable HTML invoice receipt, order cancellation with atomic stock restoration (`cancel_order_atomic`), and return requests.
- **Admin Dashboard**: Role-protected `/admin/*` console with real Supabase revenue/order/category analytics charts, Book & Author CRUD with cover image uploads, Category management (with safe book reassignment before deletion), Order & Tracking management, Customer management & account suspension, Coupon management, Inventory adjustments & audit logs, Banners/Testimonials/Settings CMS, and Notification logs.

## 2. Environment Setup

Copy `.env.example` to `.env.local` and configure your keys:

```bash
cp .env.example .env.local
```

Required environment variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only — never expose to browser)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`
- `NEXT_PUBLIC_SITE_URL`
- Optional: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`

## 3. Supabase Database & Storage Setup

Run the SQL scripts in your Supabase SQL Editor in exact order:

1. `supabase/migrations/001_schema.sql` — Creates all 22 tables, constraints, indexes, and triggers (`handle_new_user`, `recompute_book_rating`, `protect_profile_role`).
2. `supabase/migrations/002_rls_and_functions.sql` — Enables Row Level Security policies and creates atomic RPC functions (`create_order_atomic`, `cancel_order_atomic`, `adjust_book_stock`).
3. `supabase/migrations/003_storage.sql` — Creates the 5 storage buckets (`book-covers`, `category-images`, `author-images`, `profile-avatars`, `homepage-banners`) and storage access policies.
4. `supabase/seed.sql` — Populates 15 categories, 12 authors, 16 books, 3 coupons (`BOOKVERSE10`, `READMORE150`, `FIRSTREAD`), banners, testimonials, and site settings.

### Creating Your First Admin User

After signing up through `/signup`, promote your account using the Supabase SQL Editor (trusted server-side role assignment):

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';
```

## 4. Local Development & Verification

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

Open `http://localhost:3000`.

## 5. Deployment to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project into Vercel and add all environment variables from `.env.example`.
3. Set `NEXT_PUBLIC_SITE_URL` to your production domain.
4. In Supabase Auth URL Configuration, add `https://your-domain.vercel.app/auth/callback` to Redirect URLs.
5. In Razorpay Dashboard, configure webhook URL `https://your-domain.vercel.app/api/webhooks/razorpay` for `payment.captured`, `payment.failed`, and `refund.created`.
