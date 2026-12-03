import { Resend } from "resend";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/server";

export type NotificationEventType =
  | "welcome"
  | "email_verification"
  | "password_reset"
  | "order_confirmation"
  | "payment_confirmation"
  | "order_shipped"
  | "order_delivered"
  | "order_cancelled"
  | "return_request_update";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  eventType: NotificationEventType;
  userId?: string | null;
  metadata?: Record<string, unknown>;
}

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "BOOKVERSE <orders@bookverse.example.com>";

function wrapEmailLayout(title: string, bodyHtml: string): string {
  return `
  <div style="font-family: 'Inter', Arial, sans-serif; background:#FAF8F5; padding:32px 16px; color:#252525;">
    <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border-radius:12px; overflow:hidden; border:1px solid #EDE5DC;">
      <div style="background:#5B4636; padding:24px 32px; text-align:center;">
        <h1 style="margin:0; font-family:Georgia, serif; color:#FAF8F5; letter-spacing:3px; font-size:24px;">BOOKVERSE</h1>
        <p style="margin:6px 0 0; color:#D9C3A5; font-size:12px; letter-spacing:1.5px;">YOUR DESTINATION FOR GREAT BOOKS</p>
      </div>
      <div style="padding:32px;">
        <h2 style="margin-top:0; font-family:Georgia, serif; color:#5B4636;">${title}</h2>
        ${bodyHtml}
      </div>
      <div style="background:#FAF8F5; padding:18px 32px; text-align:center; font-size:12px; color:#70655C; border-top:1px solid #EDE5DC;">
        © ${new Date().getFullYear()} BOOKVERSE Online Bookstore. All rights reserved.
      </div>
    </div>
  </div>`;
}

export async function sendTransactionalEmail(options: SendEmailOptions) {
  const apiKey = process.env.RESEND_API_KEY;
  let status: "sent" | "failed" | "skipped" = "skipped";
  let providerId: string | null = null;
  let errorMessage: string | null = null;

  if (apiKey && !apiKey.startsWith("re_xxxx")) {
    try {
      const resend = new Resend(apiKey);
      const { data, error } = await resend.emails.send({
        from: FROM_EMAIL,
        to: options.to,
        subject: options.subject,
        html: wrapEmailLayout(options.subject, options.html),
      });
      if (error) {
        status = "failed";
        errorMessage = error.message;
      } else {
        status = "sent";
        providerId = data?.id ?? null;
      }
    } catch (err) {
      status = "failed";
      errorMessage = err instanceof Error ? err.message : "Unknown email error";
    }
  } else {
    errorMessage = "RESEND_API_KEY not configured; logged in notification_logs.";
  }

  // Persist audit log in notification_logs
  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const admin = createAdminClient();
      await admin.from("notification_logs").insert({
        user_id: options.userId ?? null,
        recipient_email: options.to,
        event_type: options.eventType,
        subject: options.subject,
        status,
        provider_id: providerId,
        error_message: errorMessage,
        metadata: options.metadata ?? {},
      });
    } catch {
      // Do not break user flow if notification log write fails
    }
  }

  return { status, providerId, errorMessage };
}

export async function sendOrderStatusEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  orderStatus: string;
  totalAmount?: number;
  trackingNumber?: string | null;
  userId?: string | null;
}) {
  const statusMap: Record<string, { event: NotificationEventType; subject: string; message: string }> = {
    Confirmed: {
      event: "order_confirmation",
      subject: `Order Confirmed — ${params.orderNumber}`,
      message: `Thank you, ${params.customerName}! Your order <strong>${params.orderNumber}</strong> has been confirmed and is being prepared for dispatch.`,
    },
    Shipped: {
      event: "order_shipped",
      subject: `Your BOOKVERSE Order ${params.orderNumber} Has Shipped`,
      message: `Great news, ${params.customerName}! Your order <strong>${params.orderNumber}</strong> is on its way.${params.trackingNumber ? ` Tracking Number: <strong>${params.trackingNumber}</strong>.` : ""}`,
    },
    Delivered: {
      event: "order_delivered",
      subject: `Delivered — BOOKVERSE Order ${params.orderNumber}`,
      message: `Your order <strong>${params.orderNumber}</strong> has been delivered. Enjoy your books and share a verified review on BOOKVERSE!`,
    },
    Cancelled: {
      event: "order_cancelled",
      subject: `Order Cancelled — ${params.orderNumber}`,
      message: `Your order <strong>${params.orderNumber}</strong> has been cancelled. Any eligible online payment will be refunded automatically.`,
    },
    Returned: {
      event: "return_request_update",
      subject: `Return Processed — Order ${params.orderNumber}`,
      message: `Your return for order <strong>${params.orderNumber}</strong> has been processed.`,
    },
    "Return Requested": {
      event: "return_request_update",
      subject: `Return Request Received — Order ${params.orderNumber}`,
      message: `We have received your return request for order <strong>${params.orderNumber}</strong>. Our team will review it within 24 hours.`,
    },
  };

  const info = statusMap[params.orderStatus];
  if (!info) return null;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return sendTransactionalEmail({
    to: params.to,
    subject: info.subject,
    eventType: info.event,
    userId: params.userId,
    metadata: { orderNumber: params.orderNumber, orderStatus: params.orderStatus },
    html: `
      <p style="line-height:1.6;">${info.message}</p>
      ${params.totalAmount !== undefined ? `<p style="font-size:15px;">Order Total: <strong>₹${params.totalAmount.toFixed(2)}</strong></p>` : ""}
      <p style="margin-top:24px;">
        <a href="${siteUrl}/orders" style="display:inline-block; background:#5B4636; color:#FFFFFF; padding:12px 24px; text-decoration:none; border-radius:8px; font-weight:600;">
          View Order Details
        </a>
      </p>
    `,
  });
}
