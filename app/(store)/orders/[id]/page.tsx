import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, Clock, CreditCard, MapPin, PackageCheck, Truck } from "lucide-react";
import { OrderActions } from "@/components/orders/order-actions";
import { Badge } from "@/components/ui/badge";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Order } from "@/types/database";

export const dynamic = "force-dynamic";

const TIMELINE_STEPS = [
  { key: "Pending", label: "Order Placed", icon: Clock },
  { key: "Confirmed", label: "Confirmed", icon: CheckCircle2 },
  { key: "Processing", label: "Packed & Processing", icon: PackageCheck },
  { key: "Shipped", label: "Shipped", icon: Truck },
  { key: "Out for Delivery", label: "Out for Delivery", icon: Truck },
  { key: "Delivered", label: "Delivered", icon: CheckCircle2 },
] as const;

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isSupabaseConfigured()) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirect=/orders/${id}`);
  }

  const { data: orderData } = await supabase
    .from("orders")
    .select("*, order_items(*), payments(*)")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!orderData) notFound();

  const order = orderData as Order;
  const currentStepIdx = TIMELINE_STEPS.findIndex((s) => s.key === order.order_status);
  const isTerminalSpecial = ["Cancelled", "Returned", "Return Requested"].includes(
    order.order_status
  );

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/orders" className="text-xs font-medium text-[#5B4636] hover:underline">
            ← Back to My Orders
          </Link>
          <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#252525]">
            Order {order.order_number}
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Placed on {formatDate(order.created_at)}
          </p>
        </div>

        <OrderActions order={order} />
      </div>

      {/* Order Tracking Timeline */}
      <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-[#5B4636]">Order Tracking</h2>
          <Badge variant={isTerminalSpecial ? "destructive" : "accent"}>
            {order.order_status}
          </Badge>
        </div>

        {isTerminalSpecial ? (
          <div className="rounded-xl bg-[#FAF8F5] border border-[#EDE5DC] p-4 text-sm">
            Current Order Status: <strong>{order.order_status}</strong>
            {order.return_reason && (
              <p className="text-xs text-muted-foreground mt-1">Reason: {order.return_reason}</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
            {TIMELINE_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const done = currentStepIdx >= idx;
              return (
                <div
                  key={step.key}
                  className={`rounded-xl border p-3 text-center space-y-1.5 ${
                    done
                      ? "border-[#5B4636] bg-[#FAF8F5] text-[#5B4636]"
                      : "border-[#EDE5DC] text-muted-foreground opacity-60"
                  }`}
                >
                  <Icon className={`mx-auto h-5 w-5 ${done ? "text-[#E9A23B]" : ""}`} />
                  <p className="text-xs font-semibold">{step.label}</p>
                </div>
              );
            })}
          </div>
        )}

        {(order.tracking_number || order.shipping_carrier) && (
          <div className="rounded-xl bg-[#FAF8F5] p-4 text-sm flex flex-wrap gap-6 border border-[#EDE5DC]">
            {order.shipping_carrier && (
              <div>
                <span className="text-xs text-muted-foreground">Carrier:</span>{" "}
                <strong>{order.shipping_carrier}</strong>
              </div>
            )}
            {order.tracking_number && (
              <div>
                <span className="text-xs text-muted-foreground">Tracking #:</span>{" "}
                <strong className="font-mono">{order.tracking_number}</strong>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Items */}
      <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-4">
        <h2 className="font-serif text-xl font-semibold text-[#5B4636]">Books Purchased</h2>
        <div className="divide-y divide-[#EDE5DC]">
          {(order.order_items ?? []).map((item) => (
            <div key={item.id} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={item.book_image || "/images/books/book-1.svg"}
                  alt={item.book_title}
                  className="h-16 w-12 rounded object-cover border"
                />
                <div className="min-w-0">
                  <p className="font-serif font-semibold text-[#252525] truncate">
                    {item.book_title}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.author_name}</p>
                  <p className="text-xs text-muted-foreground">
                    Qty: {item.quantity} × {formatPrice(item.unit_price)}
                  </p>
                </div>
              </div>
              <span className="font-semibold text-[#5B4636] shrink-0">
                {formatPrice(item.total_price)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Address & Payment Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-2 text-sm">
          <h3 className="font-serif text-lg font-semibold text-[#5B4636] flex items-center gap-2">
            <MapPin className="h-4 w-4" /> Shipping Address
          </h3>
          <p className="font-semibold pt-1">{order.shipping_address.full_name}</p>
          <p>{order.shipping_address.address_line_1}</p>
          {order.shipping_address.address_line_2 && <p>{order.shipping_address.address_line_2}</p>}
          <p>
            {order.shipping_address.city}, {order.shipping_address.state}{" "}
            {order.shipping_address.postal_code}
          </p>
          <p>{order.shipping_address.country}</p>
          <p className="text-xs text-muted-foreground pt-1">
            {order.shipping_address.phone} • {order.shipping_address.email}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-3 text-sm">
          <h3 className="font-serif text-lg font-semibold text-[#5B4636] flex items-center gap-2">
            <CreditCard className="h-4 w-4" /> Payment & Breakdown
          </h3>
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment Method</span>
              <span className="uppercase font-medium">{order.payment_method}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment Status</span>
              <Badge variant={order.payment_status === "Paid" ? "success" : "secondary"}>
                {order.payment_status}
              </Badge>
            </div>
            {order.payments?.[0]?.transaction_id && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Transaction Ref</span>
                <span className="font-mono text-xs">{order.payments[0].transaction_id}</span>
              </div>
            )}
            <div className="border-t border-[#EDE5DC] pt-2 mt-2 space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              {Number(order.discount_amount) > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>{formatPrice(order.shipping_amount)}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-1 text-[#5B4636]">
                <span>Total</span>
                <span>{formatPrice(order.total_amount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
