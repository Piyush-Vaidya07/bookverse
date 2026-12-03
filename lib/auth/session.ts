import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export async function getCurrentUserAndProfile(): Promise<{
  userId: string | null;
  email: string | null;
  profile: Profile | null;
}> {
  if (!isSupabaseConfigured()) {
    return { userId: null, email: null, profile: null };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { userId: null, email: null, profile: null };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    return {
      userId: user.id,
      email: user.email ?? null,
      profile: (profile as Profile) ?? null,
    };
  } catch {
    return { userId: null, email: null, profile: null };
  }
}

export async function requireAuthenticatedUser() {
  const { userId, email, profile } = await getCurrentUserAndProfile();
  if (!userId || !profile) {
    throw new Error("UNAUTHENTICATED");
  }
  if (profile.is_suspended) {
    throw new Error("ACCOUNT_SUSPENDED");
  }
  return { userId, email, profile };
}

export async function requireAdminUser() {
  const { userId, email, profile } = await requireAuthenticatedUser();
  if (profile.role !== "admin") {
    throw new Error("FORBIDDEN_ADMIN_ONLY");
  }
  return { userId, email, profile };
}
