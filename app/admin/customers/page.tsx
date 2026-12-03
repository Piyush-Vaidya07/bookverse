"use client";

import React, { useEffect, useState } from "react";
import { Ban, CheckCircle2, Eye, Search } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatDate, formatPrice } from "@/lib/utils";

interface CustomerRow {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role: string;
  is_suspended: boolean;
  created_at: string;
  order_count: number;
  total_spent: number;
  recent_orders: Array<{
    id: string;
    order_number: string;
    total_amount: number;
    order_status: string;
    created_at: string;
  }>;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<CustomerRow | null>(null);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/customers");
      const data = await res.json();
      setCustomers(data.customers ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const toggleSuspend = async (c: CustomerRow) => {
    const res = await fetch("/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, is_suspended: !c.is_suspended }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Action failed");
      return;
    }
    toast.success(c.is_suspended ? "Account reactivated" : "Account suspended");
    await loadCustomers();
  };

  const filtered = customers.filter(
    (c) =>
      c.full_name.toLowerCase().includes(search.toLowerCase()) ||
      (c.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#252525]">Customer Management</h1>
        <p className="text-sm text-muted-foreground">
          Inspect customer purchase history, lifetime spend, and account status.
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or email..."
          className="pl-9 bg-white"
        />
      </div>

      <div className="rounded-2xl border border-[#EDE5DC] bg-white shadow-soft overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#EDE5DC] bg-[#FAF8F5] text-left text-xs text-muted-foreground">
              <th className="p-4">Customer</th>
              <th className="p-4">Role</th>
              <th className="p-4">Orders</th>
              <th className="p-4">Total Spent</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE5DC]">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted-foreground">
                  Loading customers...
                </td>
              </tr>
            ) : (
              filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAF8F5]/60">
                  <td className="p-4">
                    <p className="font-semibold">{c.full_name || "Reader"}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.email} • {c.phone || "No phone"}
                    </p>
                  </td>
                  <td className="p-4">
                    <Badge variant={c.role === "admin" ? "accent" : "secondary"}>{c.role}</Badge>
                  </td>
                  <td className="p-4 font-medium">{c.order_count}</td>
                  <td className="p-4 font-semibold text-[#5B4636]">
                    {formatPrice(c.total_spent)}
                  </td>
                  <td className="p-4">
                    <Badge variant={c.is_suspended ? "destructive" : "success"}>
                      {c.is_suspended ? "Suspended" : "Active"}
                    </Badge>
                  </td>
                  <td className="p-4 text-right space-x-2 whitespace-nowrap">
                    <Button variant="outline" size="sm" onClick={() => setSelected(c)}>
                      <Eye className="h-3.5 w-3.5 mr-1" /> History
                    </Button>
                    {c.role !== "admin" && (
                      <Button
                        variant={c.is_suspended ? "secondary" : "destructive"}
                        size="sm"
                        onClick={() => toggleSuspend(c)}
                      >
                        {c.is_suspended ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Activate
                          </>
                        ) : (
                          <>
                            <Ban className="h-3.5 w-3.5 mr-1" /> Suspend
                          </>
                        )}
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={() => setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.full_name} — Purchase History</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <p className="text-xs text-muted-foreground">
                Joined {formatDate(selected.created_at)} • Lifetime Spend:{" "}
                <strong>{formatPrice(selected.total_spent)}</strong>
              </p>
              {selected.recent_orders.length === 0 ? (
                <p className="py-6 text-center text-muted-foreground">No orders placed yet.</p>
              ) : (
                <div className="divide-y divide-[#EDE5DC]">
                  {selected.recent_orders.map((o) => (
                    <div key={o.id} className="py-2.5 flex justify-between items-center">
                      <div>
                        <p className="font-mono text-xs font-bold">{o.order_number}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(o.created_at)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatPrice(o.total_amount)}</p>
                        <Badge variant="secondary">{o.order_status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
