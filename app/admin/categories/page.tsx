"use client";

import React, { useEffect, useState } from "react";
import { Edit2, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "@/lib/utils";
import type { Category } from "@/types/database";

type CategoryWithCount = Category & { book_count?: number };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: "",
    name: "",
    slug: "",
    description: "",
    image_url: "",
    is_active: true,
    display_order: "0",
  });

  const [reassignTarget, setReassignTarget] = useState<{
    category: CategoryWithCount;
    reassignTo: string;
  } | null>(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories");
      const data = await res.json();
      setCategories(data.categories ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          slug: form.slug || slugify(form.name),
          display_order: Number(form.display_order || 0),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save category");
        return;
      }
      toast.success("Category saved!");
      setDialogOpen(false);
      await loadCategories();
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("bucket", "category-images");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setForm((prev) => ({ ...prev, image_url: data.url }));
      toast.success("Category image uploaded");
    } else {
      toast.error(data.error || "Upload failed");
    }
  };

  const handleDelete = async (cat: CategoryWithCount, reassignTo?: string) => {
    const url = reassignTo
      ? `/api/admin/categories?id=${cat.id}&reassignTo=${reassignTo}`
      : `/api/admin/categories?id=${cat.id}`;
    const res = await fetch(url, { method: "DELETE" });
    const data = await res.json();
    if (res.status === 409) {
      const firstOther = categories.find((c) => c.id !== cat.id)?.id || "";
      setReassignTarget({ category: cat, reassignTo: firstOther });
      return;
    }
    if (!res.ok) {
      toast.error(data.error || "Delete failed");
      return;
    }
    setReassignTarget(null);
    toast.success("Category deleted");
    await loadCategories();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#252525]">Category Management</h1>
          <p className="text-sm text-muted-foreground">
            Create, edit, and safely reassign categories.
          </p>
        </div>
        <Button
          onClick={() => {
            setForm({
              id: "",
              name: "",
              slug: "",
              description: "",
              image_url: "",
              is_active: true,
              display_order: String(categories.length + 1),
            });
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading categories...</p>
        ) : (
          categories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-2xl border border-[#EDE5DC] bg-white overflow-hidden shadow-soft flex flex-col justify-between"
            >
              <div>
                <img
                  src={cat.image_url || `/images/categories/${cat.slug}.svg`}
                  alt={cat.name}
                  className="h-32 w-full object-cover"
                />
                <div className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg font-semibold">{cat.name}</h3>
                    <Badge variant={cat.is_active ? "success" : "secondary"}>
                      {cat.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{cat.description}</p>
                  <p className="text-xs font-semibold text-[#5B4636]">
                    {cat.book_count ?? 0} assigned books
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2 px-4 pb-4">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setForm({
                      id: cat.id,
                      name: cat.name,
                      slug: cat.slug,
                      description: cat.description || "",
                      image_url: cat.image_url || "",
                      is_active: cat.is_active,
                      display_order: String(cat.display_order),
                    });
                    setDialogOpen(true);
                  }}
                >
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(cat)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{form.id ? "Edit Category" : "Create Category"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1">
              <Label>Name</Label>
              <Input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                    slug: form.id ? form.slug : slugify(e.target.value),
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Slug</Label>
              <Input
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Image URL or Upload</Label>
              <div className="flex gap-2">
                <Input
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                />
                <label className="inline-flex items-center gap-1 cursor-pointer rounded-lg border border-[#D9C3A5] px-3 text-xs font-medium">
                  <Upload className="h-3.5 w-3.5" /> Upload
                  <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                </label>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              Active Category
            </label>
            <Button type="submit" className="w-full" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Category
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Reassign Before Delete Dialog */}
      <Dialog open={Boolean(reassignTarget)} onOpenChange={() => setReassignTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reassign Books Before Deleting</DialogTitle>
          </DialogHeader>
          {reassignTarget && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                <strong>{reassignTarget.category.name}</strong> currently has{" "}
                <strong>{reassignTarget.category.book_count}</strong> assigned books. Select another
                category to move them to before deleting.
              </p>
              <select
                value={reassignTarget.reassignTo}
                onChange={(e) =>
                  setReassignTarget({ ...reassignTarget, reassignTo: e.target.value })
                }
                className="h-10 w-full rounded-lg border border-[#D9C3A5] px-3 text-sm"
              >
                {categories
                  .filter((c) => c.id !== reassignTarget.category.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
              <Button
                variant="destructive"
                className="w-full"
                onClick={() =>
                  handleDelete(reassignTarget.category, reassignTarget.reassignTo)
                }
              >
                Reassign Books & Delete Category
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
