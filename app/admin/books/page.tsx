"use client";

import React, { useEffect, useState } from "react";
import { Edit2, Loader2, Plus, Search, Sparkles, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice, slugify } from "@/lib/utils";
import type { Author, Book, Category } from "@/types/database";

const EMPTY_FORM = {
  id: "",
  title: "",
  slug: "",
  author_id: "",
  new_author_name: "",
  category_id: "",
  publisher: "",
  isbn: "",
  description: "",
  cover_image: "/images/books/book-1.svg",
  original_price: "499",
  selling_price: "399",
  stock_quantity: "20",
  language: "English",
  pages: "300",
  edition: "Paperback",
  publication_date: "",
  is_featured: false,
  is_bestseller: false,
  is_trending: false,
  is_active: true,
};

export default function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSeedCatalog = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to seed sample catalog");
        return;
      }
      toast.success(`Loaded ${data.books} sample books across ${data.categories} categories!`);
      await loadData();
    } finally {
      setSeeding(false);
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/books");
      const data = await res.json();
      setBooks(data.books ?? []);
      setCategories(data.categories ?? []);
      setAuthors(data.authors ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id ?? "",
      author_id: authors[0]?.id ?? "",
    });
    setDialogOpen(true);
  };

  const openEdit = (b: Book) => {
    setForm({
      id: b.id,
      title: b.title,
      slug: b.slug,
      author_id: b.author_id || "",
      new_author_name: "",
      category_id: b.category_id || "",
      publisher: b.publisher || "",
      isbn: b.isbn || "",
      description: b.description || "",
      cover_image: b.cover_image || "/images/books/book-1.svg",
      original_price: String(b.original_price),
      selling_price: String(b.selling_price),
      stock_quantity: String(b.stock_quantity),
      language: b.language,
      pages: b.pages ? String(b.pages) : "",
      edition: b.edition || "",
      publication_date: b.publication_date || "",
      is_featured: b.is_featured,
      is_bestseller: b.is_bestseller,
      is_trending: b.is_trending,
      is_active: b.is_active,
    });
    setDialogOpen(true);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", "book-covers");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Upload failed");
        return;
      }
      setForm((prev) => ({ ...prev, cover_image: data.url }));
      toast.success("Cover uploaded!");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        slug: form.slug || slugify(form.title),
        pages: form.pages ? Number(form.pages) : null,
        publication_date: form.publication_date || null,
      };
      const method = form.id ? "PUT" : "POST";
      const res = await fetch("/api/admin/books", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not save book");
        return;
      }
      toast.success(form.id ? "Book updated!" : "Book created!");
      setDialogOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    const res = await fetch(`/api/admin/books?id=${id}`, { method: "DELETE" });
    if (!res.ok) {
      const d = await res.json();
      toast.error(d.error || "Delete failed");
      return;
    }
    toast.success("Book deleted");
    await loadData();
  };

  const filtered = books.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      (b.isbn || "").toLowerCase().includes(search.toLowerCase()) ||
      (b.author?.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#252525]">Book Management</h1>
          <p className="text-sm text-muted-foreground">
            Add, edit, price, and organize your catalog.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleSeedCatalog} disabled={seeding}>
            {seeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-[#E9A23B]" />}
            Load Sample Catalog (60 Books)
          </Button>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add New Book
          </Button>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, author, ISBN..."
          className="pl-9 bg-white"
        />
      </div>

      <div className="rounded-2xl border border-[#EDE5DC] bg-white shadow-soft overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#EDE5DC] bg-[#FAF8F5] text-left text-xs text-muted-foreground">
              <th className="p-4">Book</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE5DC]">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted-foreground">
                  Loading catalog...
                </td>
              </tr>
            ) : (
              filtered.map((b) => (
                <tr key={b.id} className="hover:bg-[#FAF8F5]/60">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={b.cover_image || "/images/books/book-1.svg"}
                        alt={b.title}
                        className="h-12 w-9 rounded object-cover border shrink-0"
                      />
                      <div>
                        <p className="font-semibold text-[#252525]">{b.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {b.author?.name || "Unknown"} • {b.isbn}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">{b.category?.name || "—"}</td>
                  <td className="p-4">
                    <span className="font-semibold text-[#5B4636]">
                      {formatPrice(b.selling_price)}
                    </span>
                    {Number(b.original_price) > Number(b.selling_price) && (
                      <span className="block text-xs text-muted-foreground line-through">
                        {formatPrice(b.original_price)}
                      </span>
                    )}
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
                      {b.stock_quantity}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      <Badge variant={b.is_active ? "success" : "secondary"}>
                        {b.is_active ? "Active" : "Draft"}
                      </Badge>
                      {b.is_featured && <Badge variant="accent">Featured</Badge>}
                    </div>
                  </td>
                  <td className="p-4 text-right space-x-1 whitespace-nowrap">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(b)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(b.id, b.title)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{form.id ? "Edit Book" : "Add New Book"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1 sm:col-span-2">
              <Label>Book Title</Label>
              <Input
                required
                value={form.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    title: e.target.value,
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
              <Label>ISBN</Label>
              <Input
                required
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label>Category</Label>
              <select
                required
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="h-10 w-full rounded-lg border border-[#D9C3A5] px-3 text-sm"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label>Author</Label>
              <select
                value={form.author_id}
                onChange={(e) => setForm({ ...form, author_id: e.target.value })}
                className="h-10 w-full rounded-lg border border-[#D9C3A5] px-3 text-sm"
              >
                <option value="">Select or add new below</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <Label>Or Create New Author</Label>
              <Input
                placeholder="Leave blank if selecting existing author"
                value={form.new_author_name}
                onChange={(e) => setForm({ ...form, new_author_name: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label>Original Price (₹)</Label>
              <Input
                type="number"
                step="0.01"
                required
                value={form.original_price}
                onChange={(e) => setForm({ ...form, original_price: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label>Selling Price (₹)</Label>
              <Input
                type="number"
                step="0.01"
                required
                value={form.selling_price}
                onChange={(e) => setForm({ ...form, selling_price: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label>Stock Quantity</Label>
              <Input
                type="number"
                required
                value={form.stock_quantity}
                onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label>Publisher</Label>
              <Input
                required
                value={form.publisher}
                onChange={(e) => setForm({ ...form, publisher: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label>Language</Label>
              <Input
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label>Pages / Edition</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Pages"
                  value={form.pages}
                  onChange={(e) => setForm({ ...form, pages: e.target.value })}
                />
                <Input
                  placeholder="Edition"
                  value={form.edition}
                  onChange={(e) => setForm({ ...form, edition: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <Label>Cover Image URL or Upload</Label>
              <div className="flex gap-2">
                <Input
                  required
                  value={form.cover_image}
                  onChange={(e) => setForm({ ...form, cover_image: e.target.value })}
                />
                <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-[#D9C3A5] px-3 text-xs font-medium hover:bg-[#FAF8F5] shrink-0">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "..." : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleCoverUpload}
                    disabled={uploading}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <Label>Description</Label>
              <Textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                />
                Published
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                />
                Featured
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_bestseller}
                  onChange={(e) => setForm({ ...form, is_bestseller: e.target.checked })}
                />
                Bestseller
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_trending}
                  onChange={(e) => setForm({ ...form, is_trending: e.target.checked })}
                />
                Trending
              </label>
            </div>

            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Book
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
