"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  BookOpen,
  FolderTree,
  ImageIcon,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Store,
  Ticket,
  Users,
  Warehouse,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/books", label: "Books", icon: BookOpen },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket },
  { href: "/admin/inventory", label: "Inventory", icon: Warehouse },
  { href: "/admin/banners", label: "Banners & Content", icon: ImageIcon },
  { href: "/admin/settings", label: "Settings & Logs", icon: Settings },
];

export function AdminShell({
  profile,
  lowStockCount,
  pendingOrdersCount,
  children,
}: {
  profile: Profile;
  lowStockCount: number;
  pendingOrdersCount: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");

  const handleLogout = async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success("Signed out");
    router.push("/login");
    router.refresh();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickSearch.trim()) {
      router.push(`/admin/orders?q=${encodeURIComponent(quickSearch.trim())}`);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#2F231B] text-[#FAF8F5] p-4">
      <div className="space-y-6">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5 px-2 pt-1">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9A23B] text-[#252525]">
            <Package className="h-5 w-5" />
          </span>
          <div>
            <span className="font-serif text-lg font-bold tracking-wider block leading-none">
              BOOKVERSE
            </span>
            <span className="text-[10px] uppercase tracking-widest text-[#D9C3A5]">
              Admin Console
            </span>
          </div>
        </Link>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#5B4636] text-white shadow-sm"
                    : "text-[#D9C3A5] hover:bg-[#3E2F24] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.href === "/admin/inventory" && lowStockCount > 0 && (
                  <span className="rounded-full bg-[#E9A23B] px-1.5 py-0.5 text-[10px] font-bold text-[#252525]">
                    {lowStockCount}
                  </span>
                )}
                {item.href === "/admin/orders" && pendingOrdersCount > 0 && (
                  <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {pendingOrdersCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#5B4636]/50 pt-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#D9C3A5] hover:bg-[#3E2F24] hover:text-white"
        >
          <Store className="h-4 w-4" />
          View Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-950/40"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-64 h-full">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-3 text-white p-1"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-[#EDE5DC] bg-white/95 backdrop-blur px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <form onSubmit={handleSearch} className="relative hidden sm:block w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search orders by order #..."
                className="pl-9 h-9 bg-[#FAF8F5]"
              />
            </form>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/admin/inventory"
              className="relative rounded-full p-2 hover:bg-[#FAF8F5] text-[#5B4636]"
              title="Inventory & Order Alerts"
            >
              <Bell className="h-5 w-5" />
              {lowStockCount + pendingOrdersCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 h-4 min-w-[16px] rounded-full bg-[#E9A23B] px-1 text-[10px] font-bold text-[#252525] flex items-center justify-center">
                  {lowStockCount + pendingOrdersCount}
                </span>
              )}
            </Link>

            <div className="flex items-center gap-2.5 border-l border-[#EDE5DC] pl-4">
              <div className="h-8 w-8 rounded-full bg-[#5B4636] text-white flex items-center justify-center text-xs font-bold">
                {(profile.full_name || "A").charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-[#252525] leading-none">
                  {profile.full_name || "Admin"}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
