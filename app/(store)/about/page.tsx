import Link from "next/link";
import { Award, BookOpen, HeartHandshake, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About Us",
  description: "The story behind BOOKVERSE — an independent online bookstore built for readers.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E9A23B]">Our Story</p>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#252525]">
          A Modern Sanctuary for Curious Readers
        </h1>
        <p className="text-base text-muted-foreground leading-relaxed">
          BOOKVERSE was founded with a simple conviction: buying books online should feel as
          thoughtful and inspiring as browsing a sunlit neighborhood bookshop.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {[
          {
            icon: BookOpen,
            title: "Curated Across 15+ Genres",
            desc: "From literary fiction and gripping mysteries to systems engineering and academic monographs, every title is sourced directly from trusted publishers.",
          },
          {
            icon: Award,
            title: "100% Authentic Editions",
            desc: "Zero pirated copies. We partner directly with publishers and distributors to guarantee crisp print quality and fair author royalties.",
          },
          {
            icon: Truck,
            title: "Careful Packaging & Fast Dispatch",
            desc: "Every order is cushioned in recyclable kraft wrap so corners stay sharp from our shelves to yours.",
          },
          {
            icon: HeartHandshake,
            title: "Reader-First Community",
            desc: "Verified purchase reviews, transparent pricing, and responsive support ensure every read starts on the right page.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-3"
            >
              <div className="h-10 w-10 rounded-xl bg-[#FAF8F5] text-[#5B4636] flex items-center justify-center border border-[#EDE5DC]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="font-serif text-xl font-semibold text-[#252525]">{item.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl bg-[#5B4636] text-white p-8 sm:p-10 text-center space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold">Ready to Find Your Next Book?</h2>
        <Button asChild variant="accent" size="lg">
          <Link href="/shop">Explore Catalog</Link>
        </Button>
      </div>
    </div>
  );
}
