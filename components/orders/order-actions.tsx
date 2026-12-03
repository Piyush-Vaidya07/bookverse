"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Loader2, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Order } from "@/types/database";

export function OrderActions({ order }: { order: Order }) {
  const router = useRouter();
  const [cancelling, setCancelling] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [returnReason, setReturnReason] = useState("");
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const canCancel = ["Pending", "Confirmed", "Processing"].includes(order.order_status);
  const canReturn = order.order_status === "Delivered";

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/cancel`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not cancel order.");
        return;
      }
      toast.success("Order cancelled and stock restored.");
      router.refresh();
    } finally {
      setCancelling(false);
    }
  };

  const handleReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReturn(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/return`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: returnReason }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Return request failed.");
        return;
      }
      toast.success("Return request submitted!");
      setReturnOpen(false);
      router.refresh();
    } finally {
      setSubmittingReturn(false);
    }
  };

  const handleDownloadInvoice = () => {
    const itemsRows = (order.order_items ?? [])
      .map(
        (item) => `
      <tr>
        <td style="padding:10px; border-bottom:1px solid #EDE5DC;">${item.book_title}</td>
        <td style="padding:10px; border-bottom:1px solid #EDE5DC; text-align:center;">${item.quantity}</td>
        <td style="padding:10px; border-bottom:1px solid #EDE5DC; text-align:right;">${formatPrice(item.unit_price)}</td>
        <td style="padding:10px; border-bottom:1px solid #EDE5DC; text-align:right;">${formatPrice(item.total_price)}</td>
      </tr>`
      )
      .join("");

    const invoiceHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice ${order.order_number} — BOOKVERSE</title>
</head>
<body style="font-family:Arial,sans-serif; color:#252525; max-width:760px; margin:40px auto; padding:24px;">
  <div style="display:flex; justify-content:space-between; border-bottom:2px solid #5B4636; padding-bottom:16px;">
    <div>
      <h1 style="margin:0; color:#5B4636; font-family:Georgia,serif;">BOOKVERSE</h1>
      <p style="margin:4px 0 0; font-size:12px; color:#666;">Tax Invoice / Order Receipt</p>
    </div>
    <div style="text-align:right; font-size:13px;">
      <p style="margin:0;"><strong>Invoice #:</strong> ${order.order_number}</p>
      <p style="margin:4px 0 0;"><strong>Date:</strong> ${formatDate(order.created_at)}</p>
      <p style="margin:4px 0 0;"><strong>Payment Status:</strong> ${order.payment_status}</p>
    </div>
  </div>

  <div style="margin:24px 0; font-size:13px;">
    <strong>Billed & Shipped To:</strong><br/>
    ${order.shipping_address.full_name}<br/>
    ${order.shipping_address.address_line_1}${order.shipping_address.address_line_2 ? `, ${order.shipping_address.address_line_2}` : ""}<br/>
    ${order.shipping_address.city}, ${order.shipping_address.state} - ${order.shipping_address.postal_code}, ${order.shipping_address.country}<br/>
    Phone: ${order.shipping_address.phone} | Email: ${order.shipping_address.email}
  </div>

  <table style="width:100%; border-collapse:collapse; font-size:13px;">
    <thead>
      <tr style="background:#FAF8F5; text-align:left;">
        <th style="padding:10px; border-bottom:2px solid #D9C3A5;">Book Title</th>
        <th style="padding:10px; border-bottom:2px solid #D9C3A5; text-align:center;">Qty</th>
        <th style="padding:10px; border-bottom:2px solid #D9C3A5; text-align:right;">Unit Price</th>
        <th style="padding:10px; border-bottom:2px solid #D9C3A5; text-align:right;">Total</th>
      </tr>
    </thead>
    <tbody>${itemsRows}</tbody>
  </table>

  <div style="margin-top:24px; text-align:right; font-size:14px;">
    <p style="margin:4px 0;">Subtotal: <strong>${formatPrice(order.subtotal)}</strong></p>
    <p style="margin:4px 0;">Discount: <strong>-${formatPrice(order.discount_amount)}</strong></p>
    <p style="margin:4px 0;">Shipping: <strong>${formatPrice(order.shipping_amount)}</strong></p>
    <p style="margin:4px 0;">Tax: <strong>${formatPrice(order.tax_amount)}</strong></p>
    <p style="margin:10px 0 0; font-size:18px; color:#5B4636;">Grand Total: <strong>${formatPrice(order.total_amount)}</strong></p>
  </div>
</body>
</html>`;

    const blob = new Blob([invoiceHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BOOKVERSE-Invoice-${order.order_number}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Invoice downloaded!");
  };

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="outline" size="sm" onClick={handleDownloadInvoice}>
        <Download className="h-4 w-4" />
        Download Invoice
      </Button>

      {canCancel && (
        <Button variant="destructive" size="sm" onClick={handleCancel} disabled={cancelling}>
          {cancelling ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
          Cancel Order
        </Button>
      )}

      {canReturn && (
        <Dialog open={returnOpen} onOpenChange={setReturnOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <RotateCcw className="h-4 w-4" />
              Request Return
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Return — {order.order_number}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleReturn} className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Please tell us why you would like to return this order. Eligible items are picked up
                within 48 hours.
              </p>
              <Textarea
                required
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Describe the issue (e.g., damaged cover, wrong edition received)..."
                rows={4}
              />
              <Button type="submit" className="w-full" disabled={submittingReturn}>
                {submittingReturn && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Return Request
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
