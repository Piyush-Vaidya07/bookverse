import type { Metadata } from "next";
import { AppProviders } from "@/components/providers/app-providers";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "BOOKVERSE — Discover Your Next Favorite Book",
    template: "%s | BOOKVERSE",
  },
  description:
    "Explore thousands of curated books across fiction, science, technology, history, and more. Fast delivery across India and verified reader reviews.",
  openGraph: {
    title: "BOOKVERSE — Curated Online Bookstore",
    description:
      "Explore thousands of books across genres and find your next great read.",
    type: "website",
    siteName: "BOOKVERSE",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#FAF8F5] font-sans text-[#252525]">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
