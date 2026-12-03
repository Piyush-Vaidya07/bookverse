"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Heart,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/utils";
import type { Profile } from "@/types/database";

interface SearchSuggestion {
  id: string;
  title: string;
  slug: string;
  selling_price: number;
  cover_image: string | null;
  author?: { name: string } | null;
}

export function Navbar({
  announcement,
}: {
  announcement?: { enabled?: boolean; text?: string; link?: string };
}) {
  const router = useRouter();
  const { totalItems, wishlistIds, isAuthenticated, userId } = useCart();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!userId || !isSupabaseConfigured()) {
      setProfile(null);
      return;
    }
    const supabase = createClient();
    supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data }) => {
        setProfile((data as Profile) ?? null);
      });
  }, [userId]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/books/search?q=${encodeURIComponent(q)}&limit=5`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions ?? []);
          setShowSuggestions(true);
        }
      } catch {
        // ignore transient network failures
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    setMobileMenuOpen(false);
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/shop");
    }
  };

  const handleLogout = async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    await supabase.auth.signOut();
    setDropdownOpen(false);
    toast.success("Signed out successfully");
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#EDE5DC] bg-white/95 backdrop-blur-md">
      {announcement?.enabled !== false && (
        <div className="bg-[#5B4636] text-[#FAF8F5] text-xs py-2 px-4 text-center font-medium">
          <Link href={announcement?.link || "/shop"} className="hover:underline">
            {announcement?.text ||
              "Free standard delivery on orders over ₹499 • Use code BOOKVERSE10 for 10% off"}
          </Link>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="lg:hidden rounded-lg p-2 text-[#5B4636] hover:bg-[#FAF8F5]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B4636] text-[#FAF8F5]">
                <BookOpen className="h-5 w-5" />
              </span>
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-wider text-[#5B4636]">
                BOOKVERSE
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#252525]">
            <Link href="/" className="hover:text-[#5B4636] transition-colors">
              Home
            </Link>
            <Link href="/shop" className="hover:text-[#5B4636] transition-colors">
              Shop
            </Link>
            <Link href="/categories" className="hover:text-[#5B4636] transition-colors">
              Categories
            </Link>
            <Link href="/about" className="hover:text-[#5B4636] transition-colors">
              About
            </Link>
            <Link href="/contact" className="hover:text-[#5B4636] transition-colors">
              Contact
            </Link>
          </nav>

          {/* Desktop Search Bar */}
          <div ref={searchRef} className="relative hidden md:block flex-1 max-w-md">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                placeholder="Search title, author, ISBN..."
                className="pl-9 pr-4 bg-[#FAF8F5] border-[#EDE5DC] focus:bg-white h-9 rounded-full"
              />
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-11 z-50 rounded-2xl border border-[#EDE5DC] bg-white shadow-xl overflow-hidden">
                {suggestions.map((s) => (
                  <Link
                    key={s.id}
                    href={`/books/${s.slug}`}
                    onClick={() => setShowSuggestions(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#FAF8F5] transition-colors border-b border-[#EDE5DC]/60 last:border-b-0"
                  >
                    <img
                      src={s.cover_image || "/images/books/book-1.svg"}
                      alt={s.title}
                      className="h-11 w-8 rounded object-cover shrink-0 border border-[#EDE5DC]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#252525] truncate">{s.title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {s.author?.name || "BOOKVERSE"}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#5B4636]">
                      {formatPrice(s.selling_price)}
                    </span>
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={handleSearchSubmit}
                  className="w-full py-2 text-center text-xs font-semibold text-[#5B4636] bg-[#FAF8F5] hover:bg-[#EDE5DC]/60"
                >
                  View all results for &ldquo;{searchQuery}&rdquo;
                </button>
              </div>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/wishlist"
              className="relative rounded-full p-2 text-[#5B4636] hover:bg-[#FAF8F5] transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E9A23B] px-1 text-[10px] font-bold text-[#252525]">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              className="relative rounded-full p-2 text-[#5B4636] hover:bg-[#FAF8F5] transition-colors"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#5B4636] px-1 text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen((d) => !d)}
                  className="flex items-center gap-2 rounded-full border border-[#D9C3A5] bg-[#FAF8F5] px-3 py-1.5 text-sm font-medium text-[#5B4636] hover:bg-[#EDE5DC]/60 transition-colors"
                >
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    {profile?.full_name?.split(" ")[0] || "Account"}
                  </span>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-xl border border-[#EDE5DC] bg-white py-1.5 shadow-xl z-50">
                    <div className="px-4 py-2 border-b border-[#EDE5DC]">
                      <p className="text-sm font-semibold text-[#252525] truncate">
                        {profile?.full_name || "Customer"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{profile?.email}</p>
                    </div>
                    {profile?.role === "admin" && (
                      <Link
                        href="/admin/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-[#5B4636] font-medium hover:bg-[#FAF8F5]"
                      >
                        <ShieldCheck className="h-4 w-4 text-[#E9A23B]" />
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      href="/account"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-[#252525] hover:bg-[#FAF8F5]"
                    >
                      <User className="h-4 w-4" />
                      My Profile
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-[#252525] hover:bg-[#FAF8F5]"
                    >
                      <Package className="h-4 w-4" />
                      My Orders
                    </Link>
                    <Link
                      href="/wishlist"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-[#252525] hover:bg-[#FAF8F5]"
                    >
                      <Heart className="h-4 w-4" />
                      Wishlist
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 border-t border-[#EDE5DC] mt-1"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button asChild variant="ghost" size="sm">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/signup">Sign Up</Link>
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Search & Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#EDE5DC] py-4 space-y-4">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search books, authors, ISBN..."
                className="pl-9 bg-[#FAF8F5]"
              />
            </form>
            <nav className="flex flex-col gap-2 text-sm font-medium">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#FAF8F5]"
              >
                Home
              </Link>
              <Link
                href="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#FAF8F5]"
              >
                All Books
              </Link>
              <Link
                href="/categories"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#FAF8F5]"
              >
                Categories
              </Link>
              <Link
                href="/search"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#FAF8F5]"
              >
                Advanced Search
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#FAF8F5]"
              >
                About Us
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#FAF8F5]"
              >
                Contact
              </Link>
              {!isAuthenticated && (
                <div className="flex gap-2 pt-2">
                  <Button asChild variant="outline" className="flex-1">
                    <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                      Login
                    </Link>
                  </Button>
                  <Button asChild className="flex-1">
                    <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
                      Sign Up
                    </Link>
                  </Button>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
