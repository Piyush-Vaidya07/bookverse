"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Mail, Megaphone } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { formatDate } from "@/lib/utils";

export default function AdminSettingsPage() {
  const [announcement, setAnnouncement] = useState({
    enabled: true,
    text: "Free standard delivery on orders over ₹499 • Use code BOOKVERSE10 for 10% off",
    link: "/shop",
  });
  const [promoOffer, setPromoOffer] = useState({
    badge: "Weekend Reading Deal",
    title: "Save Extra 10% on Orders Above ₹499",
    description: "Apply code BOOKVERSE10 at checkout.",
    coupon_code: "BOOKVERSE10",
    cta_text: "Shop Bestsellers",
    cta_link: "/shop?sort=popularity",
  });
  const [subscribers, setSubscribers] = useState<
    Array<{ id: string; email: string; is_active: boolean; created_at: string }>
  >([]);
  const [logs, setLogs] = useState<
    Array<{
      id: string;
      recipient_email: string;
      event_type: string;
      subject: string;
      status: string;
      created_at: string;
    }>
  >([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/content")
      .then((r) => r.json())
      .then((data) => {
        const map = new Map<string, Record<string, unknown>>(
          (data.settings ?? []).map((s: { key: string; value: Record<string, unknown> }) => [
            s.key,
            s.value,
          ])
        );
        if (map.get("announcement_bar")) {
          setAnnouncement(map.get("announcement_bar") as typeof announcement);
        }
        if (map.get("promo_offer")) {
          setPromoOffer(map.get("promo_offer") as typeof promoOffer);
        }
        setSubscribers(data.subscribers ?? []);
        setLogs(data.notificationLogs ?? []);
      });
  }, []);

  const saveSetting = async (key: string, value: unknown) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "setting", key, value }),
      });
      if (res.ok) toast.success("Website settings saved!");
      else toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#252525]">
          Website Settings & Notification Logs
        </h1>
        <p className="text-sm text-muted-foreground">
          Configure the storefront announcement bar, promo banner, subscribers, and email audit log.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Announcement Bar */}
        <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-[#5B4636] flex items-center gap-2">
              <Megaphone className="h-5 w-5" /> Announcement Bar
            </h2>
            <Switch
              checked={announcement.enabled}
              onCheckedChange={(v) => setAnnouncement({ ...announcement, enabled: v })}
            />
          </div>
          <div className="space-y-1">
            <Label>Banner Text</Label>
            <Input
              value={announcement.text}
              onChange={(e) => setAnnouncement({ ...announcement, text: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Link URL</Label>
            <Input
              value={announcement.link}
              onChange={(e) => setAnnouncement({ ...announcement, link: e.target.value })}
            />
          </div>
          <Button
            onClick={() => saveSetting("announcement_bar", announcement)}
            disabled={saving}
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Announcement Bar
          </Button>
        </div>

        {/* Promo Offer */}
        <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[#5B4636]">Promotional Offer</h2>
          <Input
            placeholder="Badge"
            value={promoOffer.badge}
            onChange={(e) => setPromoOffer({ ...promoOffer, badge: e.target.value })}
          />
          <Input
            placeholder="Offer Title"
            value={promoOffer.title}
            onChange={(e) => setPromoOffer({ ...promoOffer, title: e.target.value })}
          />
          <Input
            placeholder="Coupon Code"
            value={promoOffer.coupon_code}
            onChange={(e) => setPromoOffer({ ...promoOffer, coupon_code: e.target.value })}
          />
          <Button onClick={() => saveSetting("promo_offer", promoOffer)} disabled={saving}>
            Save Promo Offer
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Newsletter Subscribers */}
        <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#5B4636] flex items-center gap-2">
            <Mail className="h-5 w-5" /> Newsletter Subscribers ({subscribers.length})
          </h2>
          <div className="max-h-72 overflow-y-auto divide-y divide-[#EDE5DC] text-sm">
            {subscribers.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4">No subscribers yet.</p>
            ) : (
              subscribers.map((s) => (
                <div key={s.id} className="py-2 flex justify-between items-center">
                  <span>{s.email}</span>
                  <span className="text-xs text-muted-foreground">{formatDate(s.created_at)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Notification Logs */}
        <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#5B4636]">
            Transactional Email Log
          </h2>
          <div className="max-h-72 overflow-y-auto divide-y divide-[#EDE5DC] text-xs">
            {logs.length === 0 ? (
              <p className="text-muted-foreground py-4">No email notifications logged yet.</p>
            ) : (
              logs.map((l) => (
                <div key={l.id} className="py-2.5 flex justify-between items-start gap-2">
                  <div>
                    <p className="font-semibold text-[#252525]">{l.subject}</p>
                    <p className="text-muted-foreground">
                      To: {l.recipient_email} • {l.event_type}
                    </p>
                  </div>
                  <Badge variant={l.status === "sent" ? "success" : "secondary"}>{l.status}</Badge>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
