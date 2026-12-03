"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not submit message");
        return;
      }
      setSent(true);
      setForm({ name: "", email: "", subject: "", message: "" });
      toast.success("Message received! Our support team will reply within 24 hours.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">Contact Us</h1>
        <p className="text-sm text-muted-foreground">
          Questions about an order, bulk institutional requests, or book recommendations? Reach out!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-5">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-[#5B4636] mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Email Support</p>
                <p className="text-xs text-muted-foreground">support@bookverse.example.com</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-[#5B4636] mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Phone Helpline</p>
                <p className="text-xs text-muted-foreground">+91 80 4123 9876 (Mon–Sat, 9 AM – 7 PM)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-[#5B4636] mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Headquarters</p>
                <p className="text-xs text-muted-foreground">
                  42 Church Street, Shanthala Nagar, Bengaluru 560001, India
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#EDE5DC] bg-white p-6 sm:p-8 shadow-soft">
          {sent ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
              <h2 className="font-serif text-2xl font-semibold">Thank You for Writing to Us!</h2>
              <p className="text-sm text-muted-foreground">
                We have logged your inquiry and will respond to your email shortly.
              </p>
              <Button variant="outline" onClick={() => setSent(false)}>
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Your Name</Label>
                  <Input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Email Address</Label>
                  <Input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Subject</Label>
                <Input
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Message</Label>
                <Textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>
              <Button type="submit" disabled={sending} className="w-full sm:w-auto px-8">
                {sending && <Loader2 className="h-4 w-4 animate-spin" />}
                Send Message
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
