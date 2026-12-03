import Link from "next/link";
import { BookOpen } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#2F231B] text-[#FAF8F5] border-t border-[#5B4636]/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9A23B] text-[#252525]">
                <BookOpen className="h-5 w-5" />
              </span>
              <span className="font-serif text-xl font-bold tracking-wider">BOOKVERSE</span>
            </Link>
            <p className="text-sm text-[#D9C3A5] leading-relaxed">
              BOOKVERSE: Your destination for discovering great books. Curated editions,
              independent voices, and effortless delivery across India.
            </p>
            <div className="flex items-center gap-3 pt-1 text-xs text-[#D9C3A5]">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-[#D9C3A5]/30 px-3 py-1 hover:bg-[#5B4636] hover:text-white transition-colors"
              >
                Instagram
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-[#D9C3A5]/30 px-3 py-1 hover:bg-[#5B4636] hover:text-white transition-colors"
              >
                Facebook
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-[#D9C3A5]/30 px-3 py-1 hover:bg-[#5B4636] hover:text-white transition-colors"
              >
                YouTube
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-[#D9C3A5]/30 px-3 py-1 hover:bg-[#5B4636] hover:text-white transition-colors"
              >
                X
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-[#D9C3A5]">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  Shop
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-white transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              Customer Service
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D9C3A5]">
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-white transition-colors">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-white transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-white transition-colors">
                  Return Policy
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">Legal</h3>
            <ul className="space-y-2.5 text-sm text-[#D9C3A5]">
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms and Conditions
                </Link>
              </li>
            </ul>
            <div className="mt-6 rounded-xl bg-[#3E2F24] p-4 border border-[#5B4636]/50">
              <p className="text-xs font-semibold text-[#E9A23B]">Safe & Secure Payments</p>
              <p className="mt-1 text-xs text-[#D9C3A5]">
                Razorpay UPI, Cards, NetBanking, Stripe & Cash on Delivery supported.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#5B4636]/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D9C3A5]">
          <p>© {new Date().getFullYear()} BOOKVERSE Online Bookstore. All rights reserved.</p>
          <p>Crafted with care for readers everywhere.</p>
        </div>
      </div>
    </footer>
  );
}
