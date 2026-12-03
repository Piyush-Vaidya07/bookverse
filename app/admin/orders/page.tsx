"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Order } from "@/types/database";

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
  "Return Requested",
  "Returned",
];

function AdminOrdersContent() {
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);
  const [saving, setSaving] = useState(false);

  const [editStatus, setEditStatus] = useState("");
  const [editPaymentStatus, setEditPaymentStatus] = useState("");
  const [editCarrier, setEditCarrier] = useState("");
  const [editTracking, setEditTracking] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders");
      const data = await res.json();
      setOrders(data.orders ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const openOrder = (order: Order) => {
    setSelected(order);
    setEditStatus(order.order_status);
    setEditPaymentStatus(order.payment_status);
    setEditCarrier(order.shipping_carrier || "");
    setEditTracking(order.tracking_number || "");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          order_status: editStatus,
          payment_status: editPaymentStatus,
          shipping_carrier: editCarrier,
          tracking_number: editTracking,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Update failed");
        return;
      }
      toast.success("Order updated!");
      setSelected(null);
      await loadOrders();
    } finally {
      setSaving(false);
    }
  };

  const filtered = orders.filter((o) => {
    if (statusFilter && o.order_status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        o.order_number.toLowerCase().includes(q) ||
        (o.shipping_address?.full_name || "").toLowerCase().includes(q) ||
        (o.shipping_address?.email || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#252525]">Order Management</h1>
        <p className="text-sm text-muted-foreground">
          Update fulfillment status, tracking details, payments, and returns.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, email..."
            className="pl-9 bg-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-[#D9C3A5] bg-white px-3 text-sm"
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-[#EDE5DC] bg-white shadow-soft overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#EDE5DC] bg-[#FAF8F5] text-left text-xs text-muted-foreground">
              <th className="p-4">Order #</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Total</th>
              <th className="p-4">Payment</th>
              <th className="p-4">Status</th>
              <th className="p-4">Date</th>
              <th className="p-4 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE5DC]">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-muted-foreground">
                  Loading orders...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-muted-foreground">
                  No orders found.
                </td>
              </tr>
            ) : (
              filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[#FAF8F5]/60">
                  <td className="p-4 font-mono text-xs font-bold">{o.order_number}</td>
                  <td className="p-4">
                    <p className="font-medium">{o.shipping_address?.full_name}</p>
                    <p className="text-xs text-muted-foreground">{o.shipping_address?.email}</p>
                  </td>
                  <td className="p-4 font-semibold text-[#5B4636]">
                    {formatPrice(o.total_amount)}
                  </td>
                  <td className="p-4">
                    <Badge variant={o.payment_status === "Paid" ? "success" : "secondary"}>
                      {o.payment_method.toUpperCase()} • {o.payment_status}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <Badge variant={o.order_status === "Delivered" ? "success" : "accent"}>
                      {o.order_status}
                    </Badge>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">{formatDate(o.created_at)}</td>
                  <td className="p-4 text-right">
                    <Button variant="outline" size="sm" onClick={() => openOrder(o)}>
                      <Eye className="h-3.5 w-3.5 mr-1" />
                      Manage
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Order {selected?.order_number}</DialogTitle>
          </DialogHeader>
          {selected && (
            <form onSubmit={handleUpdate} className="space-y-4 text-sm">
              <div className="rounded-xl bg-[#FAF8F5] p-3 border border-[#EDE5DC] space-y-1">
                <p className="font-semibold">{selected.shipping_address.full_name}</p>
                <p className="text-xs">
                  {selected.shipping_address.address_line_1}, {selected.shipping_address.city},{" "}
                  {selected.shipping_address.state} - {selected.shipping_address.postal_code}
                </p>
                <p className="text-xs text-muted-foreground">
                  Total: {formatPrice(selected.total_amount)} ({selected.delivery_method})
                </p>
              </div>

              <div className="space-y-1 max-h-40 overflow-y-auto border-y border-[#EDE5DC] py-2">
                {(selected.order_items ?? []).map((item) => (
                  <div key={item.id} className="flex justify-between text-xs py-1">
                    <span>
                      {item.book_title} × {item.quantity}
                    </span>
                    <span className="font-semibold">{formatPrice(item.total_price)}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Order Status</Label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#D9C3A5] px-3 text-sm"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label>Payment Status</Label>
                  <select
                    value={editPaymentStatus}
                    onChange={(e) => setEditPaymentStatus(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#D9C3A5] px-3 text-sm"
                  >
                    {["Pending", "Processing", "Paid", "Failed", "Refunded"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label>Shipping Carrier</Label>
                  <Input
                    value={editCarrier}
                    onChange={(e) => setEditCarrier(e.target.value)}
                    placeholder="e.g. BlueDart, Delhivery"
                  />
                </div>

                <div className="space-y-1">
                  <Label>Tracking Number</Label>
                  <Input
                    value={editTracking}
                    onChange={(e) => setEditTracking(e.target.value)}
                    placeholder="AWB / Tracking ID"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Order Updates
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="py-10 text-center text-sm">Loading orders...</div>}>
      <AdminOrdersContent />
    </Suspense>
  );
}
