// Server-only transactional email service (Lovable managed delivery).
// Never import this from client components.

import { sendTemplateEmail } from "./email-templates/send-email";

const SITE_URL = "https://united42.shop";

type SendResult = { sent: boolean; id?: string; reason?: string };

function isValidEmail(email: unknown): email is string {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function send(
  templateName: string,
  to: string,
  templateData: Record<string, any>,
  idempotencyKey: string,
): Promise<SendResult> {
  if (!isValidEmail(to)) return { sent: false, reason: "invalid recipient" };
  try {
    const result = await sendTemplateEmail(templateName, to, {
      templateData,
      idempotencyKey,
    });
    return result.sent ? { sent: true } : { sent: false, reason: result.reason };
  } catch (err) {
    console.error(`[email] ${templateName} send failed:`, err);
    return { sent: false, reason: "send_error" };
  }
}

export interface OrderEmailItem {
  product_name: string;
  quantity: number;
  total_price_usd: number;
}

export async function sendOrderConfirmationEmail(input: {
  to: string;
  customerName?: string | null;
  orderNumber: string;
  orderId: string;
  totalUsd: number;
  totalMmk: number;
  paymentMethod: string;
  items: OrderEmailItem[];
}): Promise<SendResult> {
  return send(
    "order-confirmation",
    input.to,
    {
      customerName: input.customerName ?? null,
      orderNumber: input.orderNumber,
      orderId: input.orderId,
      totalUsd: input.totalUsd,
      totalMmk: input.totalMmk,
      paymentMethod: input.paymentMethod,
      items: input.items,
      siteUrl: SITE_URL,
    },
    `order-confirmation-${input.orderId}`,
  );
}

export async function sendPaymentResultEmail(input: {
  to: string;
  customerName?: string | null;
  orderNumber: string;
  orderId: string;
  confirmed: boolean;
  notes?: string | null;
}): Promise<SendResult> {
  return send(
    "payment-result",
    input.to,
    {
      customerName: input.customerName ?? null,
      orderNumber: input.orderNumber,
      confirmed: input.confirmed,
      notes: input.notes ?? null,
      siteUrl: SITE_URL,
    },
    `payment-result-${input.orderId}-${input.confirmed ? "confirmed" : "rejected"}`,
  );
}

export async function sendOrderStatusEmail(input: {
  to: string;
  customerName?: string | null;
  orderNumber: string;
  status: string;
  notes?: string | null;
}): Promise<SendResult> {
  return send(
    "order-status",
    input.to,
    {
      customerName: input.customerName ?? null,
      orderNumber: input.orderNumber,
      status: input.status,
      notes: input.notes ?? null,
      siteUrl: SITE_URL,
    },
    `order-status-${input.orderNumber}-${input.status}`,
  );
}
