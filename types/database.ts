export type UserRole = "customer" | "admin";

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled"
  | "Returned"
  | "Return Requested";

export type PaymentStatus = "Pending" | "Processing" | "Paid" | "Failed" | "Refunded";
export type PaymentMethod = "razorpay" | "cod" | "stripe";
export type DeliveryMethod = "standard" | "express";

export interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  is_suspended: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
}

export interface Author {
  id: string;
  name: string;
  biography: string | null;
  image_url: string | null;
  is_spotlight: boolean;
  created_at: string;
}

export interface Book {
  id: string;
  title: string;
  slug: string;
  author_id: string | null;
  category_id: string | null;
  publisher: string | null;
  isbn: string | null;
  description: string | null;
  cover_image: string | null;
  original_price: number;
  selling_price: number;
  stock_quantity: number;
  language: string;
  pages: number | null;
  edition: string | null;
  publication_date: string | null;
  average_rating: number;
  total_reviews: number;
  sales_count: number;
  is_featured: boolean;
  is_bestseller: boolean;
  is_trending: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  author?: Author | null;
  category?: Category | null;
}

export interface Address {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  address_line_1: string;
  address_line_2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
  created_at: string;
}

export interface CartItemWithBook {
  id: string;
  book_id: string;
  quantity: number;
  book: Book;
}

export interface WishlistItem {
  id: string;
  user_id: string;
  book_id: string;
  created_at: string;
  book: Book;
}

export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  minimum_purchase: number;
  maximum_discount: number | null;
  usage_limit: number | null;
  per_user_limit: number | null;
  start_date: string;
  expiry_date: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ShippingAddressSnapshot {
  full_name: string;
  email: string;
  phone: string;
  address_line_1: string;
  address_line_2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  book_id: string | null;
  book_title: string;
  book_image: string | null;
  author_name: string | null;
  unit_price: number;
  quantity: number;
  total_price: number;
}

export interface Payment {
  id: string;
  order_id: string;
  provider: PaymentMethod;
  provider_order_id: string | null;
  transaction_id: string | null;
  payment_amount: number;
  payment_status: PaymentStatus;
  payment_method: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  order_number: string;
  subtotal: number;
  discount_amount: number;
  shipping_amount: number;
  tax_amount: number;
  total_amount: number;
  coupon_id: string | null;
  shipping_address: ShippingAddressSnapshot;
  delivery_method: DeliveryMethod;
  tracking_number: string | null;
  shipping_carrier: string | null;
  return_reason: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  payments?: Payment[];
  profile?: Profile | null;
}

export interface Review {
  id: string;
  user_id: string;
  book_id: string;
  order_item_id: string;
  rating: number;
  review_text: string;
  is_verified_purchase: boolean;
  created_at: string;
  updated_at: string;
  profile?: {
    full_name: string;
    avatar_url: string | null;
  } | null;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  badge_text: string | null;
  image_url: string | null;
  button_text: string | null;
  button_link: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
}

export interface Testimonial {
  id: string;
  customer_name: string;
  customer_role: string | null;
  quote: string;
  rating: number;
  is_active: boolean;
  display_order: number;
  created_at: string;
}

export interface InventoryLog {
  id: string;
  book_id: string;
  admin_id: string | null;
  previous_stock: number;
  changed_quantity: number;
  new_stock: number;
  reason: string;
  created_at: string;
  book?: { title: string; isbn: string | null } | null;
  admin?: { full_name: string } | null;
}
