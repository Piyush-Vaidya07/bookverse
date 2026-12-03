"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, Loader2, MapPin, Plus, Shield, Trash2, User } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/providers/cart-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  ALLOWED_IMAGE_TYPES,
  formatDate,
  MAX_AVATAR_SIZE_BYTES,
  sanitizeFilename,
} from "@/lib/utils";
import type { Address, Profile } from "@/types/database";

export default function AccountPage() {
  const { userId } = useCart();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [addrForm, setAddrForm] = useState({
    full_name: "",
    phone: "",
    address_line_1: "",
    address_line_2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "India",
    is_default: false,
  });
  const [savingAddr, setSavingAddr] = useState(false);

  const loadAccount = async () => {
    if (!userId || !isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const [{ data: prof }, { data: addrs }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).single(),
        supabase
          .from("addresses")
          .select("*")
          .eq("user_id", userId)
          .order("is_default", { ascending: false }),
      ]);

      if (prof) {
        const p = prof as Profile;
        setProfile(p);
        setFullName(p.full_name || "");
        setPhone(p.phone || "");
      }
      setAddresses((addrs as Address[]) ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSavingProfile(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName.trim(), phone: phone.trim() })
        .eq("id", userId);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Profile updated!");
      await loadAccount();
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Please select a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      toast.error("Profile picture must be under 2 MB.");
      return;
    }

    setUploadingAvatar(true);
    try {
      const supabase = createClient();
      const safeName = sanitizeFilename(file.name);
      const path = `${userId}/${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from("profile-avatars")
        .upload(path, file, { upsert: true });

      if (uploadError) {
        toast.error(uploadError.message);
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("profile-avatars").getPublicUrl(path);

      await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("id", userId);
      toast.success("Profile picture updated!");
      await loadAccount();
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    setSavingPassword(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        toast.error(error.message);
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated successfully!");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSavingAddr(true);
    try {
      const supabase = createClient();
      if (addrForm.is_default) {
        await supabase.from("addresses").update({ is_default: false }).eq("user_id", userId);
      }
      const { error } = await supabase.from("addresses").insert({
        ...addrForm,
        user_id: userId,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      setAddrForm({
        full_name: "",
        phone: "",
        address_line_1: "",
        address_line_2: "",
        city: "",
        state: "",
        postal_code: "",
        country: "India",
        is_default: false,
      });
      toast.success("Address saved!");
      await loadAccount();
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const supabase = createClient();
    await supabase.from("addresses").delete().eq("id", id);
    toast.success("Address deleted");
    await loadAccount();
  };

  const handleSetDefault = async (id: string) => {
    if (!userId) return;
    const supabase = createClient();
    await supabase.from("addresses").update({ is_default: false }).eq("user_id", userId);
    await supabase.from("addresses").update({ is_default: true }).eq("id", id);
    toast.success("Default address updated");
    await loadAccount();
  };

  if (loading) {
    return <div className="py-16 text-center text-sm">Loading your profile...</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">My Account</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Member since {formatDate(profile?.created_at)}
          </p>
        </div>
        <div className="flex gap-2">
          {profile?.role === "admin" && (
            <Button asChild variant="accent">
              <Link href="/admin/dashboard">Open Admin Dashboard</Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href="/orders">View My Orders</Link>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">
            <User className="h-4 w-4 mr-1.5" /> Profile
          </TabsTrigger>
          <TabsTrigger value="addresses">
            <MapPin className="h-4 w-4 mr-1.5" /> Addresses
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="h-4 w-4 mr-1.5" /> Security
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 sm:p-8 shadow-soft space-y-6">
            <div className="flex flex-wrap items-center gap-5">
              <div className="relative h-20 w-20 rounded-full overflow-hidden border-2 border-[#D9C3A5] bg-[#EDE5DC] flex items-center justify-center">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-8 w-8 text-[#5B4636]" />
                )}
              </div>
              <div className="space-y-1.5">
                <p className="font-serif text-lg font-semibold">{profile?.full_name || "Reader"}</p>
                <p className="text-xs text-muted-foreground">{profile?.email}</p>
                <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-[#D9C3A5] px-3 py-1.5 text-xs font-medium text-[#5B4636] hover:bg-[#FAF8F5]">
                  <Camera className="h-3.5 w-3.5" />
                  {uploadingAvatar ? "Uploading..." : "Change Profile Picture"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleAvatarUpload}
                    disabled={uploadingAvatar}
                  />
                </label>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Phone Number</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Email Address</Label>
                <Input value={profile?.email || ""} disabled className="bg-[#FAF8F5]" />
              </div>
              <div className="sm:col-span-2 flex justify-end pt-2">
                <Button type="submit" disabled={savingProfile}>
                  {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Profile Changes
                </Button>
              </div>
            </form>
          </div>
        </TabsContent>

        <TabsContent value="addresses">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              {addresses.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D9C3A5] bg-white p-10 text-center text-sm text-muted-foreground">
                  No saved addresses yet. Add your shipping address on the right.
                </div>
              ) : (
                addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="rounded-2xl border border-[#EDE5DC] bg-white p-5 shadow-soft flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{addr.full_name}</span>
                        {addr.is_default && <Badge variant="accent">Default</Badge>}
                      </div>
                      <p>{addr.address_line_1}</p>
                      {addr.address_line_2 && <p>{addr.address_line_2}</p>}
                      <p>
                        {addr.city}, {addr.state} - {addr.postal_code}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {addr.country} • {addr.phone}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {!addr.is_default && (
                        <button
                          type="button"
                          onClick={() => handleSetDefault(addr.id)}
                          className="text-xs font-medium text-[#5B4636] hover:underline"
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                        aria-label="Delete address"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddAddress}
              className="lg:col-span-5 rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-3"
            >
              <h3 className="font-serif text-lg font-semibold text-[#5B4636] flex items-center gap-1.5">
                <Plus className="h-4 w-4" /> Add New Address
              </h3>
              <Input
                required
                placeholder="Recipient Full Name"
                value={addrForm.full_name}
                onChange={(e) => setAddrForm({ ...addrForm, full_name: e.target.value })}
              />
              <Input
                required
                placeholder="Phone Number"
                value={addrForm.phone}
                onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
              />
              <Input
                required
                placeholder="Address Line 1"
                value={addrForm.address_line_1}
                onChange={(e) => setAddrForm({ ...addrForm, address_line_1: e.target.value })}
              />
              <Input
                placeholder="Address Line 2 (Optional)"
                value={addrForm.address_line_2}
                onChange={(e) => setAddrForm({ ...addrForm, address_line_2: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                />
                <Input
                  required
                  placeholder="State"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  required
                  placeholder="Postal Code"
                  value={addrForm.postal_code}
                  onChange={(e) => setAddrForm({ ...addrForm, postal_code: e.target.value })}
                />
                <Input
                  required
                  placeholder="Country"
                  value={addrForm.country}
                  onChange={(e) => setAddrForm({ ...addrForm, country: e.target.value })}
                />
              </div>
              <label className="flex items-center gap-2 text-xs pt-1">
                <input
                  type="checkbox"
                  checked={addrForm.is_default}
                  onChange={(e) => setAddrForm({ ...addrForm, is_default: e.target.checked })}
                />
                Set as default shipping address
              </label>
              <Button type="submit" className="w-full" disabled={savingAddr}>
                {savingAddr && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Address
              </Button>
            </form>
          </div>
        </TabsContent>

        <TabsContent value="security">
          <form
            onSubmit={handleChangePassword}
            className="max-w-md rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-4"
          >
            <h3 className="font-serif text-lg font-semibold text-[#5B4636]">Change Password</h3>
            <div className="space-y-1.5">
              <Label>New Password</Label>
              <Input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Confirm New Password</Label>
              <Input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={savingPassword}>
              {savingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Password
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
