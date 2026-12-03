"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center px-4 text-center space-y-5">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-700">
        <AlertCircle className="h-7 w-7" />
      </div>
      <h1 className="font-serif text-3xl font-bold text-[#252525]">Something Went Wrong</h1>
      <p className="text-sm text-muted-foreground max-w-md">
        {error.message || "An unexpected error occurred while loading this page."}
      </p>
      <div className="flex gap-3">
        <Button onClick={reset}>Try Again</Button>
        <Button asChild variant="outline">
          <Link href="/">Go Home</Link>
        </Button>
      </div>
    </div>
  );
}
