export const metadata = { title: "Return & Refund Policy" };

export default function ReturnPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">
        Return & Refund Policy
      </h1>
      <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 sm:p-8 shadow-soft space-y-4 text-sm leading-relaxed text-[#252525]/90">
        <p>
          We offer a hassle-free <strong>7-day return policy</strong> for damaged, defective, or
          incorrectly delivered books.
        </p>
        <p>
          You can submit a return request directly from your order detail page once the order is
          marked Delivered. Approved refunds for prepaid orders are issued back to the original
          payment method within 5–7 business days.
        </p>
      </div>
    </div>
  );
}
