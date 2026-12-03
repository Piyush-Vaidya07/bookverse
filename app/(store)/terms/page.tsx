export const metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">
        Terms and Conditions
      </h1>
      <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 sm:p-8 shadow-soft space-y-4 text-sm leading-relaxed text-[#252525]/90">
        <p>
          By accessing or purchasing from BOOKVERSE, you agree to provide accurate delivery details
          and abide by our pricing, inventory, and return policies.
        </p>
        <p>
          All product prices, discounts, coupon eligibility, and stock quantities are verified on the
          server at the time of checkout. Orders are confirmed upon successful payment verification
          or Cash on Delivery confirmation.
        </p>
      </div>
    </div>
  );
}
