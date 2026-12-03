export const metadata = { title: "Shipping Policy" };

export default function ShippingPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">Shipping Policy</h1>
      <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 sm:p-8 shadow-soft space-y-4 text-sm leading-relaxed text-[#252525]/90">
        <p>
          <strong>Standard Delivery:</strong> Free on orders above ₹499 (otherwise ₹49). Dispatched
          within 24 hours and delivered in 4–6 business days across India.
        </p>
        <p>
          <strong>Express Delivery:</strong> Flat ₹129 for priority air dispatch, arriving within
          1–2 business days in metro and Tier-1/Tier-2 cities.
        </p>
        <p>
          Once shipped, your tracking number and courier partner appear in your My Orders page and
          shipping confirmation email.
        </p>
      </div>
    </div>
  );
}
