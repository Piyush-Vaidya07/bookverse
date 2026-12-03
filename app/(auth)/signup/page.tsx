"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { signupSchema } from "@/lib/validations/schemas";

type SignupValues = z.infer<typeof signupSchema>;

function getPasswordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong"];
  const colors = ["bg-red-500", "bg-orange-400", "bg-amber-400", "bg-lime-500", "bg-emerald-600"];
  return { score, label: labels[score], color: colors[score] };
}

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [verificationSent, setVerificationSent] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      full_name: "",
      email: "",
      phone: "",
      password: "",
      confirm_password: "",
    },
  });

  const passwordVal = watch("password") || "";
  const strength = useMemo(() => getPasswordStrength(passwordVal), [passwordVal]);

  const onSubmit = async (values: SignupValues) => {
    if (!isSupabaseConfigured()) {
      toast.error("Supabase environment variables are not configured.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;

      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          emailRedirectTo: `${siteUrl}/auth/callback?next=/account`,
          data: {
            full_name: values.full_name,
            phone: values.phone,
          },
        },
      });

      if (error) {
        if (error.message.toLowerCase().includes("already registered")) {
          toast.error("An account with this email already exists. Please sign in.");
        } else {
          toast.error(error.message);
        }
        return;
      }

      // Supabase returns empty identities if duplicate email with email confirmation enabled
      if (data.user && data.user.identities && data.user.identities.length === 0) {
        toast.error("An account with this email already exists. Please sign in.");
        return;
      }

      // Fire welcome email via Resend
      fetch("/api/auth/welcome", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email, full_name: values.full_name }),
      }).catch(() => {});

      toast.success("Account created! Please check your email to verify.");

      if (data.session) {
        router.push("/account");
        router.refresh();
      } else {
        setVerificationSent(values.email);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (verificationSent) {
    return (
      <AuthShell
        title="Verify Your Email"
        subtitle="One quick step before your reading journey begins"
      >
        <div className="text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="text-sm text-[#252525] leading-relaxed">
            We&apos;ve sent a verification link to <strong>{verificationSent}</strong>.
            Open the link in your inbox to activate your BOOKVERSE account.
          </p>
          <Button asChild className="w-full">
            <Link href="/login">Continue to Sign In</Link>
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create Your Account"
      subtitle="Join BOOKVERSE for curated books, wishlists, and seamless tracking"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="full_name">Full Name</Label>
          <Input id="full_name" placeholder="Ananya Sharma" {...register("full_name")} />
          {errors.full_name && (
            <p className="text-xs text-red-600">{errors.full_name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            placeholder="ananya@example.com"
            {...register("email")}
          />
          {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone Number</Label>
          <Input id="phone" type="tel" placeholder="+91 98765 43210" {...register("phone")} />
          {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Minimum 8 chars, 1 uppercase, 1 number"
              className="pr-10"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              className="absolute right-3 top-2.5 text-muted-foreground hover:text-[#252525]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {passwordVal && (
            <div className="space-y-1 pt-1">
              <div className="flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                      i < strength.score ? strength.color : "bg-[#EDE5DC]"
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Password strength: <span className="font-medium text-[#252525]">{strength.label}</span>
              </p>
            </div>
          )}
          {errors.password && (
            <p className="text-xs text-red-600">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirm_password">Confirm Password</Label>
          <div className="relative">
            <Input
              id="confirm_password"
              type={showConfirm ? "text" : "password"}
              placeholder="Re-enter password"
              className="pr-10"
              {...register("confirm_password")}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((p) => !p)}
              className="absolute right-3 top-2.5 text-muted-foreground hover:text-[#252525]"
              aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.confirm_password && (
            <p className="text-xs text-red-600">{errors.confirm_password.message}</p>
          )}
        </div>

        <div className="flex items-start gap-2.5 pt-1">
          <input
            id="accept_terms"
            type="checkbox"
            className="mt-1 h-4 w-4 rounded border-[#D9C3A5] text-[#5B4636] focus:ring-[#5B4636]"
            {...register("accept_terms")}
          />
          <Label htmlFor="accept_terms" className="text-xs font-normal leading-relaxed text-muted-foreground">
            I agree to BOOKVERSE&apos;s{" "}
            <Link href="/terms" className="font-medium text-[#5B4636] underline">
              Terms & Conditions
            </Link>{" "}
            and{" "}
            <Link href="/privacy-policy" className="font-medium text-[#5B4636] underline">
              Privacy Policy
            </Link>
            .
          </Label>
        </div>
        {errors.accept_terms && (
          <p className="text-xs text-red-600">{errors.accept_terms.message}</p>
        )}

        <Button type="submit" className="w-full h-11" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating Account...
            </>
          ) : (
            "Create Account"
          )}
        </Button>

        <p className="text-center text-sm text-muted-foreground pt-2">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#5B4636] hover:underline">
            Sign In
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
