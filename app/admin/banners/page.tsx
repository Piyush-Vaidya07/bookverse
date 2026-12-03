"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Banner, Testimonial } from "@/types/database";

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [saving, setSaving] = useState(false);

  const [bannerForm, setBannerForm] = useState({
    title: "",
    subtitle: "",
    badge_text: "",
    image_url: "/images/banners/hero-banner.svg",
    button_text: "Explore Books",
    button_link: "/shop",
    display_order: 1,
    is_active: true,
  });

  const [testimonialForm, setTestimonialForm] = useState({
    customer_name: "",
    customer_role: "Verified Reader",
    quote: "",
    rating: 5,
    is_active: true,
  });

  const loadContent = async () => {
    const res = await fetch("/api/admin/content");
    const data = await res.json();
    setBanners(data.banners ?? []);
    setTestimonials(data.testimonials ?? []);
  };

  useEffect(() => {
    loadContent();
  }, []);

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("bucket", "homepage-banners");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setBannerForm((prev) => ({ ...prev, image_url: data.url }));
      toast.success("Banner image uploaded");
    } else {
      toast.error(data.error || "Upload failed");
    }
  };

  const createBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "banner", payload: bannerForm }),
      });
      if (res.ok) {
        toast.success("Banner added!");
        setBannerForm({
          title: "",
          subtitle: "",
          badge_text: "",
          image_url: "/images/banners/hero-banner.svg",
          button_text: "Explore Books",
          button_link: "/shop",
          display_order: banners.length + 1,
          is_active: true,
        });
        await loadContent();
      }
    } finally {
      setSaving(false);
    }
  };

  const createTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "testimonial", payload: testimonialForm }),
      });
      if (res.ok) {
        toast.success("Testimonial added!");
        setTestimonialForm({
          customer_name: "",
          customer_role: "Verified Reader",
          quote: "",
          rating: 5,
          is_active: true,
        });
        await loadContent();
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (type: "banner" | "testimonial", id: string) => {
    await fetch(`/api/admin/content?type=${type}&id=${id}`, { method: "DELETE" });
    toast.success("Removed");
    await loadContent();
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#252525]">
          Banners & Website Content
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage homepage hero banners and customer testimonials.
        </p>
      </div>

      {/* Banners */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[#5B4636]">Active Banners</h2>
          {banners.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl border border-[#EDE5DC] bg-white p-4 shadow-soft flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={b.image_url || "/images/banners/hero-banner.svg"}
                  alt={b.title}
                  className="h-16 w-28 rounded-xl object-cover border shrink-0"
                />
                <div className="min-w-0">
                  <Badge variant="accent">{b.badge_text || "Banner"}</Badge>
                  <p className="font-serif font-semibold truncate mt-1">{b.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{b.subtitle}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => deleteItem("banner", b.id)}>
                <Trash2 className="h-4 w-4 text-red-600" />
              </Button>
            </div>
          ))}
        </div>

        <form
          onSubmit={createBanner}
          className="lg:col-span-5 rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-3"
        >
          <h3 className="font-serif text-lg font-semibold text-[#5B4636] flex items-center gap-1.5">
            <Plus className="h-4 w-4" /> Add Homepage Banner
          </h3>
          <Input
            required
            placeholder="Heading Title"
            value={bannerForm.title}
            onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
          />
          <Input
            placeholder="Badge text (e.g. Autumn Sale)"
            value={bannerForm.badge_text}
            onChange={(e) => setBannerForm({ ...bannerForm, badge_text: e.target.value })}
          />
          <Textarea
            placeholder="Subtitle description"
            rows={2}
            value={bannerForm.subtitle}
            onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
          />
          <div className="flex gap-2">
            <Input
              value={bannerForm.image_url}
              onChange={(e) => setBannerForm({ ...bannerForm, image_url: e.target.value })}
            />
            <label className="inline-flex items-center gap-1 cursor-pointer rounded-lg border border-[#D9C3A5] px-3 text-xs font-medium">
              <Upload className="h-3.5 w-3.5" /> Upload
              <input type="file" accept="image/*" className="hidden" onChange={handleBannerUpload} />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input
              placeholder="Button Text"
              value={bannerForm.button_text}
              onChange={(e) => setBannerForm({ ...bannerForm, button_text: e.target.value })}
            />
            <Input
              placeholder="Button Link (/shop)"
              value={bannerForm.button_link}
              onChange={(e) => setBannerForm({ ...bannerForm, button_link: e.target.value })}
            />
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Publish Banner
          </Button>
        </form>
      </div>

      {/* Testimonials */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-[#EDE5DC]">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[#5B4636]">
            Customer Testimonials
          </h2>
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-[#EDE5DC] bg-white p-4 shadow-soft flex items-start justify-between gap-4"
            >
              <div>
                <p className="text-sm italic text-[#252525]">&ldquo;{t.quote}&rdquo;</p>
                <p className="text-xs font-semibold text-[#5B4636] mt-2">
                  — {t.customer_name} ({t.customer_role})
                </p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => deleteItem("testimonial", t.id)}>
                <Trash2 className="h-4 w-4 text-red-600" />
              </Button>
            </div>
          ))}
        </div>

        <form
          onSubmit={createTestimonial}
          className="lg:col-span-5 rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-3"
        >
          <h3 className="font-serif text-lg font-semibold text-[#5B4636]">Add Testimonial</h3>
          <div className="space-y-1">
            <Label>Customer Name</Label>
            <Input
              required
              value={testimonialForm.customer_name}
              onChange={(e) =>
                setTestimonialForm({ ...testimonialForm, customer_name: e.target.value })
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Role / City</Label>
            <Input
              value={testimonialForm.customer_role}
              onChange={(e) =>
                setTestimonialForm({ ...testimonialForm, customer_role: e.target.value })
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Quote</Label>
            <Textarea
              required
              rows={3}
              value={testimonialForm.quote}
              onChange={(e) => setTestimonialForm({ ...testimonialForm, quote: e.target.value })}
            />
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            Add Testimonial
          </Button>
        </form>
      </div>
    </div>
  );
}
