"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Coupon } from "@/types/database";

type CouponRow = Coupon & { usage_count?: number };

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    code: "",
    description: "",
    discount_type: "percentage",
    discount_value: "10",
    minimum_purchase: "499",
    maximum_discount: "250",
    usage_limit: "500",
    per_user_limit: "2",
    start_date: new Date().toISOString().slice(0, 10),
    expiry_date: "",
    is_active: true,
  });

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/coupons");
      const data = await res.json();
      setCoupons(data.coupons ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          maximum_discount: form.maximum_discount ? Number(form.maximum_discount) : null,
          usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
          per_user_limit: form.per_user_limit ? Number(form.per_user_limit) : null,
          expiry_date: form.expiry_date ? new Date(form.expiry_date).toISOString() : null,
          start_date: new Date(form.start_date).toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not create coupon");
        return;
      }
      toast.success("Coupon created!");
      setOpen(false);
      await loadCoupons();
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c: CouponRow) => {
    await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, is_active: !c.is_active }),
    });
    await loadCoupons();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/coupons?id=${id}`, { method: "DELETE" });
    toast.success("Coupon deleted");
    await loadCoupons();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#252525]">Coupon Management</h1>
          <p className="text-sm text-muted-foreground">
            Create percentage or fixed-amount discount codes with usage limits.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Create Coupon
        </Button>
      </div>

      <div className="rounded-2xl border border-[#EDE5DC] bg-white shadow-soft overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#EDE5DC] bg-[#FAF8F5] text-left text-xs text-muted-foreground">
              <th className="p-4">Code</th>
              <th className="p-4">Discount</th>
              <th className="p-4">Min Purchase</th>
              <th className="p-4">Usage</th>
              <th className="p-4">Expiry</th>
              <th className="p-4">Active</th>
              <th className="p-4 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE5DC]">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-muted-foreground">
                  Loading coupons...
                </td>
              </tr>
            ) : (
              coupons.map((c) => (
                <tr key={c.id}>
                  <td className="p-4">
                    <Badge variant="accent" className="font-mono">
                      {c.code}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">{c.description}</p>
                  </td>
                  <td className="p-4 font-semibold">
                    {c.discount_type === "percentage"
                      ? `${c.discount_value}%`
                      : formatPrice(c.discount_value)}
                    {c.maximum_discount ? (
                      <span className="block text-xs text-muted-foreground font-normal">
                        Max {formatPrice(c.maximum_discount)}
                      </span>
                    ) : null}
                  </td>
                  <td className="p-4">{formatPrice(c.minimum_purchase)}</td>
                  <td className="p-4 text-xs">
                    {c.usage_count ?? 0} / {c.usage_limit ?? "∞"}
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">
                    {c.expiry_date ? formatDate(c.expiry_date) : "No expiry"}
                  </td>
                  <td className="p-4">
                    <Switch checked={c.is_active} onCheckedChange={() => toggleActive(c)} />
                  </td>
                  <td className="p-4 text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(c.id)}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Discount Coupon</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="grid grid-cols-2 gap-3 text-sm">
            <div className="space-y-1 col-span-2">
              <Label>Coupon Code</Label>
              <Input
                required
                className="uppercase"
                placeholder="AUTUMN20"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              />
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Description</Label>
              <Input
                placeholder="20% off autumn reading"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Discount Type</Label>
              <select
                value={form.discount_type}
                onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
                className="h-10 w-full rounded-lg border border-[#D9C3A5] px-3"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Discount Value</Label>
              <Input
                type="number"
                required
                value={form.discount_value}
                onChange={(e) => setForm({ ...form, discount_value: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Min Purchase (₹)</Label>
              <Input
                type="number"
                value={form.minimum_purchase}
                onChange={(e) => setForm({ ...form, minimum_purchase: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Max Discount (₹)</Label>
              <Input
                type="number"
                value={form.maximum_discount}
                onChange={(e) => setForm({ ...form, maximum_discount: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Total Usage Limit</Label>
              <Input
                type="number"
                value={form.usage_limit}
                onChange={(e) => setForm({ ...form, usage_limit: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Per-Customer Limit</Label>
              <Input
                type="number"
                value={form.per_user_limit}
                onChange={(e) => setForm({ ...form, per_user_limit: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Start Date</Label>
              <Input
                type="date"
                required
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Expiry Date</Label>
              <Input
                type="date"
                value={form.expiry_date}
                onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
              />
            </div>
            <div className="col-span-2 pt-2">
              <Button type="submit" className="w-full" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Coupon
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
