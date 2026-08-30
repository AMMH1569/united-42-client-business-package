// Server-only transactional email service (Resend).
// Never import this from client components.

import React from "react";
import { render } from "@react-email/render";
import { TEMPLATES } from "./email-templates/registry";

const SITE_URL = "https://united42.shop";
const EMAIL_FROM = "UNITED 42 <orders@united42.shop>";
const RESEND_ENDPOINT = "https://api.resend.com/emails";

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

  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) {
    console.error("[email] RESEND_API_KEY is not configured");
    return { sent: false, reason: "not_configured" };
  }

  const entry = TEMPLATES[templateName];
  if (!entry) {
    console.error(`[email] unknown template: ${templateName}`);
    return { sent: false, reason: "unknown_template" };
  }

  try {
    const html = await render(
      React.createElement(entry.component, templateData),
    );
    const subject =
      typeof entry.subject === "function"
        ? entry.subject(templateData)
        : entry.subject;

    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: [to],
        subject,
        html,
        headers: { "X-Idempotency-Key": idempotencyKey },
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      console.error(`[email] Resend failed [${response.status}]: ${body}`);
      return { sent: false, reason: `provider_${response.status}` };
    }

    const data = (await response.json()) as { id?: string };
    return data.id ? { sent: true, id: data.id } : { sent: true };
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
