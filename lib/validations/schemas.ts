import { z } from "zod";

export const signupSchema = z
  .object({
    full_name: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
    email: z.string().trim().email("Please enter a valid email address"),
    phone: z
      .string()
      .trim()
      .regex(/^[+]?[\d\s-]{8,15}$/, "Please enter a valid phone number"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must include an uppercase letter")
      .regex(/[0-9]/, "Password must include a number"),
    confirm_password: z.string(),
    accept_terms: z.literal(true, {
      errorMap: () => ({ message: "You must accept the terms and conditions" }),
    }),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  remember_me: z.boolean().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must include an uppercase letter")
      .regex(/[0-9]/, "Password must include a number"),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2, "Name is required").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s-]{8,15}$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
});

export const addressSchema = z.object({
  full_name: z.string().trim().min(2, "Recipient name is required"),
  phone: z.string().trim().min(8, "Valid phone number is required"),
  address_line_1: z.string().trim().min(5, "Street address is required"),
  address_line_2: z.string().trim().optional().or(z.literal("")),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  postal_code: z.string().trim().min(4, "Postal code is required").max(12),
  country: z.string().trim().min(2, "Country is required").default("India"),
  is_default: z.boolean().optional(),
});

export const checkoutSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(8, "Valid phone number is required"),
  address_line_1: z.string().trim().min(5, "Address is required"),
  address_line_2: z.string().trim().optional().or(z.literal("")),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  postal_code: z.string().trim().min(4, "Postal code is required"),
  country: z.string().trim().min(2, "Country is required"),
  delivery_method: z.enum(["standard", "express"]),
  payment_method: z.enum(["razorpay", "cod", "stripe"]),
  coupon_code: z.string().trim().optional().or(z.literal("")),
  idempotency_key: z.string().min(8).max(128).optional(),
});

export const reviewSchema = z.object({
  book_id: z.string().uuid(),
  order_item_id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  review_text: z.string().trim().min(10, "Review must be at least 10 characters").max(2000),
});

export const bookSchema = z
  .object({
    title: z.string().trim().min(2, "Title is required").max(200),
    slug: z.string().trim().min(2, "Slug is required").max(220),
    author_id: z.string().uuid("Author is required"),
    category_id: z.string().uuid("Category is required"),
    publisher: z.string().trim().min(1, "Publisher is required").max(150),
    isbn: z.string().trim().min(5, "ISBN is required").max(30),
    description: z.string().trim().min(10, "Description is required"),
    cover_image: z.string().trim().min(1, "Cover image is required"),
    original_price: z.coerce.number().min(0),
    selling_price: z.coerce.number().min(0),
    stock_quantity: z.coerce.number().int().min(0),
    language: z.string().trim().min(2).default("English"),
    pages: z.coerce.number().int().positive().optional().nullable(),
    edition: z.string().trim().optional().nullable(),
    publication_date: z.string().optional().nullable(),
    is_featured: z.boolean().default(false),
    is_bestseller: z.boolean().default(false),
    is_trending: z.boolean().default(false),
    is_active: z.boolean().default(true),
  })
  .refine((data) => data.selling_price <= data.original_price, {
    message: "Selling price cannot exceed original price",
    path: ["selling_price"],
  });

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(80),
  slug: z.string().trim().min(2, "Slug is required").max(100),
  description: z.string().trim().optional().or(z.literal("")),
  image_url: z.string().trim().optional().or(z.literal("")),
  is_active: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).default(0),
});

export const couponSchema = z.object({
  code: z.string().trim().min(3, "Coupon code must be at least 3 chars").max(32).toUpperCase(),
  description: z.string().trim().optional().or(z.literal("")),
  discount_type: z.enum(["percentage", "fixed"]),
  discount_value: z.coerce.number().positive("Discount value must be positive"),
  minimum_purchase: z.coerce.number().min(0).default(0),
  maximum_discount: z.coerce.number().min(0).optional().nullable(),
  usage_limit: z.coerce.number().int().positive().optional().nullable(),
  per_user_limit: z.coerce.number().int().positive().optional().nullable(),
  start_date: z.string().min(1),
  expiry_date: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Valid email is required"),
  subject: z.string().trim().min(3, "Subject is required"),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
});
