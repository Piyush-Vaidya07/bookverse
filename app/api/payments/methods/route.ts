import { NextResponse } from "next/server";
import { isRazorpayConfigured } from "@/lib/payments/razorpay";
import { isStripeConfigured } from "@/lib/payments/stripe";

export async function GET() {
  return NextResponse.json({
    razorpay: isRazorpayConfigured(),
    stripe: isStripeConfigured(),
    cod: true,
  });
}
