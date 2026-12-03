export const metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">Privacy Policy</h1>
      <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 sm:p-8 shadow-soft space-y-4 text-sm leading-relaxed text-[#252525]/90">
        <p>
          BOOKVERSE respects your privacy and protects your personal data with Row Level Security
          and encrypted transport.
        </p>
        <h2 className="font-serif text-lg font-semibold text-[#5B4636]">Information We Collect</h2>
        <p>
          We collect your name, email address, phone number, shipping addresses, and order history
          solely to fulfill your book purchases, send transactional updates, and personalize your
          reading experience.
        </p>
        <h2 className="font-serif text-lg font-semibold text-[#5B4636]">Payments & Security</h2>
        <p>
          All card, UPI, and wallet payments are processed securely through Razorpay or Stripe.
          BOOKVERSE never stores your raw payment card numbers or passwords.
        </p>
      </div>
    </div>
  );
}
