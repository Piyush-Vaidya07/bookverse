import Link from "next/link";
import { BookOpen } from "lucide-react";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 group">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5B4636] text-[#FAF8F5] shadow-sm group-hover:bg-[#4D3B2D] transition-colors">
            <BookOpen className="h-5 w-5" />
          </span>
          <span className="font-serif text-2xl font-bold tracking-wider text-[#5B4636]">
            BOOKVERSE
          </span>
        </Link>
        <h1 className="mt-6 font-serif text-3xl font-bold text-[#252525]">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-soft rounded-2xl border border-[#EDE5DC] sm:px-10">
          {children}
        </div>
      </div>
    </div>
  );
}
