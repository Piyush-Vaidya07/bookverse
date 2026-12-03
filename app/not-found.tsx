import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center px-4 text-center space-y-5">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EDE5DC] text-[#5B4636]">
        <BookOpen className="h-8 w-8" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E9A23B]">404 Error</p>
      <h1 className="font-serif text-4xl font-bold text-[#252525]">Page Not Found</h1>
      <p className="text-sm text-muted-foreground max-w-md">
        This chapter seems to be missing from our shelves. Return home or browse all books to find
        what you&apos;re looking for.
      </p>
      <div className="flex gap-3">
        <Button asChild>
          <Link href="/">Back to Home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/shop">Explore Books</Link>
        </Button>
      </div>
    </div>
  );
}
