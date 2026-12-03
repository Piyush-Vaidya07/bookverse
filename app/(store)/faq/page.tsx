import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const metadata = { title: "Frequently Asked Questions" };

const FAQS = [
  {
    q: "How long does delivery take?",
    a: "Standard delivery takes 4–6 business days across India and is free on orders above ₹499. Express delivery takes 1–2 business days for ₹129.",
  },
  {
    q: "Are all books on BOOKVERSE genuine publisher editions?",
    a: "Yes. Every book is sourced directly from authorized publishers and distributors.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept UPI, Credit/Debit Cards, NetBanking, and Wallets via Razorpay, Cash on Delivery (COD), and international cards where Stripe is enabled.",
  },
  {
    q: "How do I cancel or return an order?",
    a: "Orders in Pending, Confirmed, or Processing status can be cancelled directly from your My Orders page. Delivered orders can be requested for return within 7 days.",
  },
  {
    q: "Who can submit book reviews?",
    a: "Only verified customers who have purchased and received a book can submit a verified-purchase review.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#252525]">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-muted-foreground">
          Quick answers to common questions about orders, shipping, payments, and returns.
        </p>
      </div>

      <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft">
        <Accordion type="single" collapsible className="w-full">
          {FAQS.map((item, idx) => (
            <AccordionItem key={idx} value={`item-${idx}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
