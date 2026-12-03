"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookX,
  ChevronLeft,
  ChevronRight,
  Filter,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { BookCard } from "@/components/books/book-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Book, Category } from "@/types/database";

interface ShopCatalogProps {
  books: Book[];
  total: number;
  categories: Category[];
  languages: string[];
  page: number;
  pageSize: number;
  basePath?: string;
  lockedCategorySlug?: string;
}

export function ShopCatalog({
  books,
  total,
  categories,
  languages,
  page,
  pageSize,
  basePath = "/shop",
  lockedCategorySlug,
}: ShopCatalogProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const currentCategory = lockedCategorySlug || searchParams.get("category") || "";
  const currentRating = searchParams.get("minRating") || "";
  const currentLanguage = searchParams.get("language") || "";
  const currentInStock = searchParams.get("inStock") === "true";
  const currentSort = searchParams.get("sort") || "newest";

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (val === null || val === "") {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    if (!("page" in updates)) {
      next.delete("page");
    }
    const qs = next.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ q: q.trim() || null });
  };

  const handlePriceApply = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
  };

  const clearAllFilters = () => {
    setQ("");
    setMinPrice("");
    setMaxPrice("");
    router.push(basePath);
  };

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-lg font-semibold text-[#5B4636] flex items-center gap-2">
          <Filter className="h-4 w-4" />
          Filters
        </h3>
        <button
          type="button"
          onClick={clearAllFilters}
          className="text-xs font-medium text-[#5B4636] hover:underline"
        >
          Reset All
        </button>
      </div>

      {/* Search within */}
      <form onSubmit={handleSearchSubmit} className="space-y-2">
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">
          Title, Author, or ISBN
        </Label>
        <div className="flex gap-1.5">
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search..."
            className="h-9"
          />
          <Button type="submit" size="sm" className="h-9 px-3">
            <Search className="h-3.5 w-3.5" />
          </Button>
        </div>
      </form>

      {/* Categories */}
      {!lockedCategorySlug && (
        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            Category
          </Label>
          <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => updateParams({ category: null })}
              className={`w-full text-left rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                !currentCategory
                  ? "bg-[#5B4636] text-white font-medium"
                  : "hover:bg-[#FAF8F5] text-[#252525]"
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParams({ category: cat.slug })}
                className={`w-full text-left rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                  currentCategory === cat.slug
                    ? "bg-[#5B4636] text-white font-medium"
                    : "hover:bg-[#FAF8F5] text-[#252525]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <form onSubmit={handlePriceApply} className="space-y-2">
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">
          Price Range (₹)
        </Label>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={0}
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="h-9"
          />
          <span className="text-muted-foreground">–</span>
          <Input
            type="number"
            min={0}
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="h-9"
          />
        </div>
        <Button type="submit" variant="outline" size="sm" className="w-full h-8">
          Apply Price
        </Button>
      </form>

      {/* Rating */}
      <div className="space-y-2">
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">
          Minimum Rating
        </Label>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "All", val: "" },
            { label: "4★ & up", val: "4" },
            { label: "3★ & up", val: "3" },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => updateParams({ minRating: opt.val || null })}
              className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                currentRating === opt.val
                  ? "bg-[#5B4636] text-white border-[#5B4636]"
                  : "bg-white text-[#252525] border-[#D9C3A5] hover:bg-[#FAF8F5]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Language */}
      {languages.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            Language
          </Label>
          <select
            value={currentLanguage}
            onChange={(e) => updateParams({ language: e.target.value || null })}
            className="h-9 w-full rounded-lg border border-[#D9C3A5] bg-white px-3 text-sm"
          >
            <option value="">All Languages</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Availability */}
      <label className="flex items-center gap-2.5 cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={currentInStock}
          onChange={(e) => updateParams({ inStock: e.target.checked ? "true" : null })}
          className="h-4 w-4 rounded border-[#D9C3A5] text-[#5B4636]"
        />
        <span className="text-sm font-medium text-[#252525]">In Stock Only</span>
      </label>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:col-span-3">
        <div className="sticky top-24 rounded-2xl border border-[#EDE5DC] bg-white p-5 shadow-soft">
          {filterPanel}
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 space-y-6">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EDE5DC] bg-white px-4 py-3 shadow-soft">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </Button>
            <p className="text-sm text-muted-foreground">
              Showing <strong className="text-[#252525]">{books.length}</strong> of{" "}
              <strong className="text-[#252525]">{total}</strong> books
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              aria-label="Sort books"
              value={currentSort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="h-9 rounded-lg border border-[#D9C3A5] bg-[#FAF8F5] px-3 text-sm font-medium text-[#252525]"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="popularity">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <div className="hidden sm:flex items-center rounded-lg border border-[#EDE5DC] p-0.5 bg-[#FAF8F5]">
              <button
                type="button"
                onClick={() => setView("grid")}
                className={`rounded-md p-1.5 ${
                  view === "grid" ? "bg-white text-[#5B4636] shadow-sm" : "text-muted-foreground"
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                className={`rounded-md p-1.5 ${
                  view === "list" ? "bg-white text-[#5B4636] shadow-sm" : "text-muted-foreground"
                }`}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Books Grid / List or Empty State */}
        {books.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D9C3A5] bg-white p-12 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF8F5] text-[#5B4636]">
              <BookX className="h-7 w-7" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#252525]">
                No matching books found
              </h3>
              <p className="mt-1 text-sm text-muted-foreground max-w-md mx-auto">
                Try adjusting your search keywords, price range, or category filters to explore more
                titles.
              </p>
            </div>
            <Button variant="outline" onClick={clearAllFilters}>
              Clear All Filters
            </Button>
          </div>
        ) : view === "grid" ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
            {books.map((book) => (
              <BookCard key={book.id} book={book} view="grid" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {books.map((book) => (
              <BookCard key={book.id} book={book} view="list" />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => updateParams({ page: String(page - 1) })}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <span className="px-3 text-sm font-medium text-[#5B4636]">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => updateParams({ page: String(page + 1) })}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#EDE5DC]">
              <span className="font-serif text-lg font-semibold text-[#5B4636]">
                Filter Books
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 rounded-md hover:bg-[#FAF8F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      )}
    </div>
  );
}
