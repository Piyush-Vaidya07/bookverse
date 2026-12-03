import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Order } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Orders",
};

function getStatusVariant(status: string) {
  if (status === "Delivered" || status === "Paid") return "success";
  if (status === "Cancelled" || status === "Failed") return "destructive";
  if (status === "Shipped" || status === "Out for Delivery") return "accent";
  return "secondary";
}

export default async function MyOrdersPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-muted-foreground">
        Configure Supabase environment variables to view your orders.
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/orders");
  }

  const { data: ordersData } = await supabase
    .from("orders")
    .select("*, order_items(*), payments(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const orders = (ordersData as Order[]) ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">My Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track shipments, download invoices, and manage your BOOKVERSE purchases.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D9C3A5] bg-white p-14 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF8F5] text-[#5B4636]">
            <Package className="h-7 w-7" />
          </div>
          <h2 className="font-serif text-2xl font-semibold">No Orders Yet</h2>
          <p className="text-sm text-muted-foreground">
            Once you place an order, you can track every step from dispatch to delivery here.
          </p>
          <Button asChild>
            <Link href="/shop">Start Shopping</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-[#EDE5DC] bg-white p-5 sm:p-6 shadow-soft space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE5DC] pb-4">
                <div>
                  <p className="font-mono text-sm font-bold text-[#5B4636]">
                    {order.order_number}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Placed on {formatDate(order.created_at)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={getStatusVariant(order.payment_status)}>
                    Payment: {order.payment_status}
                  </Badge>
                  <Badge variant={getStatusVariant(order.order_status)}>{order.order_status}</Badge>
                </div>
              </div>

              <div className="space-y-2">
                {(order.order_items ?? []).slice(0, 3).map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.book_image || "/images/books/book-1.svg"}
                        alt={item.book_title}
                        className="h-12 w-9 rounded object-cover border"
                      />
                      <div className="min-w-0">
                        <p className="font-medium truncate">{item.book_title}</p>
                        <p className="text-xs text-muted-foreground">
                          Qty: {item.quantity} × {formatPrice(item.unit_price)}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold">{formatPrice(item.total_price)}</span>
                  </div>
                ))}
                {(order.order_items?.length ?? 0) > 3 && (
                  <p className="text-xs text-muted-foreground">
                    +{(order.order_items?.length ?? 0) - 3} more items
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EDE5DC]">
                <p className="text-sm">
                  Total Amount:{" "}
                  <strong className="text-base text-[#5B4636]">
                    {formatPrice(order.total_amount)}
                  </strong>
                </p>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/orders/${order.id}`}>
                    Track & View Details
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
