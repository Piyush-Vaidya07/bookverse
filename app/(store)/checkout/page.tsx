"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  Tag,
  Truck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/providers/cart-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { calculateShipping, formatPrice } from "@/lib/utils";
import type { Address } from "@/types/database";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: unknown) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items, subtotal, userId, refreshCart } = useCart();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [availableMethods, setAvailableMethods] = useState({
    razorpay: false,
    stripe: false,
    cod: true,
  });

  // Customer info
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Shipping address
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("India");

  // Delivery & Payment
  const [deliveryMethod, setDeliveryMethod] = useState<"standard" | "express">("standard");
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod" | "stripe">("cod");

  // Coupon
  const [couponCode, setCouponCode] = useState(searchParams.get("coupon") || "");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(
    null
  );
  const [placingOrder, setPlacingOrder] = useState(false);

  const idempotencyKey = useMemo(() => {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return `bv-${crypto.randomUUID()}`;
    }
    return `bv-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }, []);

  useEffect(() => {
    fetch("/api/payments/methods")
      .then((r) => r.json())
      .then((m) => {
        setAvailableMethods(m);
        if (m.razorpay) setPaymentMethod("razorpay");
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!userId || !isSupabaseConfigured()) return;
    const supabase = createClient();

    Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase
        .from("addresses")
        .select("*")
        .eq("user_id", userId)
        .order("is_default", { ascending: false }),
    ]).then(([{ data: profile }, { data: addrs }]) => {
      if (profile) {
        setFullName((prev) => prev || profile.full_name || "");
        setEmail((prev) => prev || profile.email || "");
        setPhone((prev) => prev || profile.phone || "");
      }
      const list = (addrs as Address[]) ?? [];
      setSavedAddresses(list);
      const def = list.find((a) => a.is_default) || list[0];
      if (def) {
        setFullName((prev) => prev || def.full_name);
        setPhone((prev) => prev || def.phone);
        setAddressLine1(def.address_line_1);
        setAddressLine2(def.address_line_2 || "");
        setCity(def.city);
        setStateName(def.state);
        setPostalCode(def.postal_code);
        setCountry(def.country);
      }
    });
  }, [userId]);

  // Auto-validate coupon from query param
  useEffect(() => {
    const initial = searchParams.get("coupon");
    if (initial && subtotal > 0 && !appliedCoupon) {
      fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: initial, subtotal }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.valid) {
            setAppliedCoupon({ code: data.code, discount: data.discount });
          }
        })
        .catch(() => {});
    }
  }, [searchParams, subtotal, appliedCoupon]);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode.trim(), subtotal }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Invalid coupon");
      return;
    }
    setAppliedCoupon({ code: data.code, discount: data.discount });
    toast.success(`Coupon ${data.code} applied!`);
  };

  const discountAmount = appliedCoupon?.discount ?? 0;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingAmount = calculateShipping(afterDiscount, deliveryMethod);
  const taxAmount = 0;
  const finalTotal = afterDiscount + shippingAmount + taxAmount;

  const validateStepAndNext = (target: 1 | 2 | 3 | 4 | 5) => {
    if (target > 1 && (!fullName.trim() || !email.trim() || !phone.trim())) {
      toast.error("Please fill in your name, email, and phone number.");
      return;
    }
    if (
      target > 2 &&
      (!addressLine1.trim() || !city.trim() || !stateName.trim() || !postalCode.trim())
    ) {
      toast.error("Please complete your shipping address.");
      return;
    }
    setStep(target);
  };

  const handlePlaceOrder = async () => {
    setPlacingOrder(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone,
          address_line_1: addressLine1,
          address_line_2: addressLine2,
          city,
          state: stateName,
          postal_code: postalCode,
          country,
          delivery_method: deliveryMethod,
          payment_method: paymentMethod,
          coupon_code: appliedCoupon?.code || "",
          idempotency_key: idempotencyKey,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not place order.");
        return;
      }

      if (data.paymentMethod === "cod") {
        await refreshCart();
        toast.success(`Order ${data.orderNumber} confirmed!`);
        router.push(`/orders/${data.orderId}?success=true`);
        return;
      }

      if (data.paymentMethod === "stripe" && data.stripeUrl) {
        await refreshCart();
        window.location.href = data.stripeUrl;
        return;
      }

      if (data.paymentMethod === "razorpay" && data.razorpay) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          toast.error("Failed to load Razorpay Checkout SDK.");
          return;
        }

        const rzp = new window.Razorpay({
          key: data.razorpay.keyId,
          amount: data.razorpay.amount,
          currency: data.razorpay.currency,
          name: "BOOKVERSE",
          description: `Order ${data.orderNumber}`,
          order_id: data.razorpay.razorpayOrderId,
          prefill: {
            name: fullName,
            email,
            contact: phone,
          },
          theme: { color: "#5B4636" },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: data.orderId,
                ...response,
              }),
            });
            if (verifyRes.ok) {
              await refreshCart();
              toast.success("Payment verified and order confirmed!");
              router.push(`/orders/${data.orderId}?payment=success`);
            } else {
              toast.error("Payment verification failed. Contact support.");
              router.push(`/orders/${data.orderId}?payment=failed`);
            }
          },
          modal: {
            ondismiss: async () => {
              await fetch("/api/payments/razorpay/fail", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  orderId: data.orderId,
                  reason: "Customer closed payment modal",
                }),
              });
              await refreshCart();
              toast.warning("Payment was cancelled. You can inspect order status in My Orders.");
              router.push(`/orders/${data.orderId}`);
            },
          },
        });

        rzp.open();
      }
    } finally {
      setPlacingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[#252525]">Nothing to Checkout</h1>
        <p className="text-sm text-muted-foreground">
          Add books to your shopping cart before proceeding to checkout.
        </p>
        <Button asChild>
          <Link href="/shop">Browse Books</Link>
        </Button>
      </div>
    );
  }

  const steps = [
    { num: 1, label: "Customer", icon: User },
    { num: 2, label: "Address", icon: MapPin },
    { num: 3, label: "Delivery", icon: Truck },
    { num: 4, label: "Payment", icon: CreditCard },
    { num: 5, label: "Confirm", icon: CheckCircle2 },
  ] as const;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">
          Secure Checkout
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          All prices, coupons, and stock availability are verified on our server.
        </p>
      </div>

      {/* Stepper */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-4 rounded-2xl border border-[#EDE5DC] bg-white p-4 shadow-soft">
        {steps.map((s) => {
          const Icon = s.icon;
          const active = step === s.num;
          const completed = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => s.num < step && setStep(s.num)}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
                active
                  ? "bg-[#5B4636] text-white"
                  : completed
                  ? "bg-emerald-50 text-emerald-800"
                  : "text-muted-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>
                {s.num}. {s.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 rounded-2xl border border-[#EDE5DC] bg-white p-6 sm:p-8 shadow-soft space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#5B4636]">
                Step 1: Customer Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Full Name</Label>
                  <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Email Address</Label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Phone Number</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <Button onClick={() => validateStepAndNext(2)}>Continue to Shipping Address</Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#5B4636]">
                Step 2: Shipping Address
              </h2>

              {savedAddresses.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                    Saved Addresses
                  </Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {savedAddresses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setFullName(a.full_name);
                          setPhone(a.phone);
                          setAddressLine1(a.address_line_1);
                          setAddressLine2(a.address_line_2 || "");
                          setCity(a.city);
                          setStateName(a.state);
                          setPostalCode(a.postal_code);
                          setCountry(a.country);
                          toast.success("Address filled");
                        }}
                        className="text-left rounded-xl border border-[#D9C3A5] p-3 text-xs hover:bg-[#FAF8F5]"
                      >
                        <p className="font-semibold text-[#252525]">{a.full_name}</p>
                        <p className="text-muted-foreground truncate">{a.address_line_1}</p>
                        <p className="text-muted-foreground">
                          {a.city}, {a.state} {a.postal_code}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Address Line 1</Label>
                  <Input
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    placeholder="House No., Street, Landmark"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Address Line 2 (Optional)</Label>
                  <Input
                    value={addressLine2}
                    onChange={(e) => setAddressLine2(e.target.value)}
                    placeholder="Apartment, Suite, Floor"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>City</Label>
                  <Input value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>State</Label>
                  <Input value={stateName} onChange={(e) => setStateName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Postal Code</Label>
                  <Input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Country</Label>
                  <Input value={country} onChange={(e) => setCountry(e.target.value)} />
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button onClick={() => validateStepAndNext(3)}>Continue to Delivery</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#5B4636]">
                Step 3: Delivery Method
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("standard")}
                  className={`rounded-2xl border-2 p-5 text-left transition-all ${
                    deliveryMethod === "standard"
                      ? "border-[#5B4636] bg-[#FAF8F5]"
                      : "border-[#EDE5DC] hover:border-[#D9C3A5]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-lg font-semibold">Standard Delivery</span>
                    <Badge variant="secondary">
                      {calculateShipping(afterDiscount, "standard") === 0 ? "FREE" : "₹49"}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Estimated delivery in 4–6 business days. Free on orders above ₹499.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod("express")}
                  className={`rounded-2xl border-2 p-5 text-left transition-all ${
                    deliveryMethod === "express"
                      ? "border-[#5B4636] bg-[#FAF8F5]"
                      : "border-[#EDE5DC] hover:border-[#D9C3A5]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-lg font-semibold">Express Delivery</span>
                    <Badge variant="accent">₹129</Badge>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Priority air dispatch. Estimated delivery in 1–2 business days.
                  </p>
                </button>
              </div>
              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button onClick={() => setStep(4)}>Continue to Payment</Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#5B4636]">
                Step 4: Payment Method
              </h2>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("razorpay")}
                  disabled={!availableMethods.razorpay}
                  className={`w-full rounded-2xl border-2 p-4 text-left transition-all ${
                    paymentMethod === "razorpay"
                      ? "border-[#5B4636] bg-[#FAF8F5]"
                      : "border-[#EDE5DC]"
                  } disabled:opacity-50`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">
                      Razorpay (UPI, Credit/Debit Cards, NetBanking, Wallets)
                    </span>
                    <Badge variant={availableMethods.razorpay ? "success" : "secondary"}>
                      {availableMethods.razorpay ? "Recommended" : "Needs API Keys"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Instant payment verification via encrypted Razorpay checkout.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`w-full rounded-2xl border-2 p-4 text-left transition-all ${
                    paymentMethod === "cod" ? "border-[#5B4636] bg-[#FAF8F5]" : "border-[#EDE5DC]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Cash on Delivery (COD)</span>
                    <Badge variant="secondary">Available</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Pay with cash or UPI when your books arrive at your doorstep.
                  </p>
                </button>

                {availableMethods.stripe && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("stripe")}
                    className={`w-full rounded-2xl border-2 p-4 text-left transition-all ${
                      paymentMethod === "stripe"
                        ? "border-[#5B4636] bg-[#FAF8F5]"
                        : "border-[#EDE5DC]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Stripe International Cards</span>
                      <Badge variant="secondary">Global</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Pay securely with international Visa, Mastercard, or Amex.
                    </p>
                  </button>
                )}
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={() => setStep(3)}>
                  Back
                </Button>
                <Button onClick={() => setStep(5)}>Review & Confirm Order</Button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <h2 className="font-serif text-2xl font-semibold text-[#5B4636]">
                Step 5: Order Confirmation
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#FAF8F5] p-4 border border-[#EDE5DC] text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">
                    Shipping To
                  </p>
                  <p className="font-semibold mt-1">{fullName}</p>
                  <p>{addressLine1}</p>
                  {addressLine2 && <p>{addressLine2}</p>}
                  <p>
                    {city}, {stateName} {postalCode}
                  </p>
                  <p>{country}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {email} • {phone}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">
                    Delivery & Payment
                  </p>
                  <p className="mt-1 capitalize">
                    Delivery: <strong>{deliveryMethod}</strong>
                  </p>
                  <p className="uppercase">
                    Payment: <strong>{paymentMethod}</strong>
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Items ({items.length})
                </p>
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 border-b border-[#EDE5DC] pb-3 text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.book.cover_image || "/images/books/book-1.svg"}
                        alt={item.book.title}
                        className="h-12 w-9 rounded object-cover border"
                      />
                      <div className="min-w-0">
                        <p className="font-medium truncate">{item.book.title}</p>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-semibold shrink-0">
                      {formatPrice(Number(item.book.selling_price) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={() => setStep(4)}>
                  Back
                </Button>
                <Button
                  size="lg"
                  variant="accent"
                  disabled={placingOrder}
                  onClick={handlePlaceOrder}
                >
                  {placingOrder ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing Order...
                    </>
                  ) : paymentMethod === "cod" ? (
                    `Place Order (${formatPrice(finalTotal)})`
                  ) : (
                    `Pay & Place Order (${formatPrice(finalTotal)})`
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Order Summary Sidebar */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-4">
          <h3 className="font-serif text-xl font-bold text-[#5B4636]">Order Summary</h3>

          <div className="flex gap-2">
            <Input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Coupon code"
              className="h-9 uppercase"
            />
            <Button type="button" variant="outline" size="sm" onClick={applyCoupon}>
              <Tag className="h-3.5 w-3.5 mr-1" />
              Apply
            </Button>
          </div>

          <div className="space-y-2 border-t border-[#EDE5DC] pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Coupon ({appliedCoupon?.code})</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping ({deliveryMethod})</span>
              <span>{shippingAmount === 0 ? "FREE" : formatPrice(shippingAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tax</span>
              <span>{formatPrice(taxAmount)}</span>
            </div>
            <div className="flex justify-between border-t border-[#EDE5DC] pt-3 text-base font-bold text-[#252525]">
              <span>Final Total</span>
              <span className="text-[#5B4636]">{formatPrice(finalTotal)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-[#FAF8F5] p-3 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
            <span>Prices & stock verified atomically upon order confirmation.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
