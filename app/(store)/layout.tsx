import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  let announcement = {
    enabled: true,
    text: "Free standard delivery on orders over ₹499 • Use code BOOKVERSE10 for 10% off",
    link: "/shop",
  };

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "announcement_bar")
        .maybeSingle();
      if (data?.value) {
        announcement = data.value as typeof announcement;
      }
    } catch {
      // use fallback announcement
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar announcement={announcement} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
