"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Loader2, PackagePlus } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate } from "@/lib/utils";
import type { InventoryLog } from "@/types/database";

interface InventoryBook {
  id: string;
  title: string;
  isbn: string | null;
  stock_quantity: number;
  is_active: boolean;
  category?: { name: string } | null;
}

export default function AdminInventoryPage() {
  const [books, setBooks] = useState<InventoryBook[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");
  const [adjustBook, setAdjustBook] = useState<InventoryBook | null>(null);
  const [newStock, setNewStock] = useState("0");
  const [reason, setReason] = useState("Supplier restock");
  const [saving, setSaving] = useState(false);

  const loadInventory = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/inventory");
      const data = await res.json();
      setBooks(data.books ?? []);
      setLogs(data.logs ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustBook) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          book_id: adjustBook.id,
          new_stock: Number(newStock),
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Stock adjustment failed");
        return;
      }
      toast.success("Stock updated atomically!");
      setAdjustBook(null);
      await loadInventory();
    } finally {
      setSaving(false);
    }
  };

  const lowCount = books.filter((b) => b.stock_quantity > 0 && b.stock_quantity <= 5).length;
  const outCount = books.filter((b) => b.stock_quantity === 0).length;

  const filtered = books.filter((b) => {
    if (filter === "low") return b.stock_quantity > 0 && b.stock_quantity <= 5;
    if (filter === "out") return b.stock_quantity === 0;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#252525]">Inventory Management</h1>
        <p className="text-sm text-muted-foreground">
          Monitor stock alerts, update quantities, and audit every inventory change.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("all")}
        >
          All Titles ({books.length})
        </Button>
        <Button
          variant={filter === "low" ? "accent" : "outline"}
          size="sm"
          onClick={() => setFilter("low")}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          Low Stock ({lowCount})
        </Button>
        <Button
          variant={filter === "out" ? "destructive" : "outline"}
          size="sm"
          onClick={() => setFilter("out")}
        >
          Out of Stock ({outCount})
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-[#EDE5DC] bg-white shadow-soft overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#EDE5DC] bg-[#FAF8F5] text-left text-xs text-muted-foreground">
                <th className="p-4">Book</th>
                <th className="p-4">Stock</th>
                <th className="p-4 text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE5DC]">
              {loading ? (
                <tr>
                  <td colSpan={3} className="p-8 text-center text-muted-foreground">
                    Loading inventory...
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id}>
                    <td className="p-4">
                      <p className="font-medium">{b.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {b.category?.name} • {b.isbn}
                      </p>
                    </td>
                    <td className="p-4">
                      <Badge
                        variant={
                          b.stock_quantity === 0
                            ? "destructive"
                            : b.stock_quantity <= 5
                            ? "warning"
                            : "success"
                        }
                      >
                        {b.stock_quantity} units
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setAdjustBook(b);
                          setNewStock(String(b.stock_quantity));
                        }}
                      >
                        <PackagePlus className="h-3.5 w-3.5 mr-1" /> Adjust
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#EDE5DC] bg-white p-5 shadow-soft space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#5B4636]">Inventory History</h2>
          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {logs.length === 0 ? (
              <p className="text-xs text-muted-foreground">No stock adjustments recorded yet.</p>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl bg-[#FAF8F5] border border-[#EDE5DC] p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#252525] truncate">
                      {log.book?.title || "Book"}
                    </span>
                    <Badge variant={log.changed_quantity >= 0 ? "success" : "secondary"}>
                      {log.changed_quantity >= 0
                        ? `+${log.changed_quantity}`
                        : log.changed_quantity}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground">
                    {log.previous_stock} → <strong>{log.new_stock}</strong> • {log.reason}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{formatDate(log.created_at)}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Dialog open={Boolean(adjustBook)} onOpenChange={() => setAdjustBook(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Stock — {adjustBook?.title}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdjust} className="space-y-4">
            <div className="space-y-1">
              <Label>New Stock Quantity</Label>
              <Input
                type="number"
                min={0}
                required
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Adjustment Reason</Label>
              <Input
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. New publisher shipment received"
              />
            </div>
            <Button type="submit" className="w-full" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Stock
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
