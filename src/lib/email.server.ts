// Server-only transactional email service (Resend).
// Never import this from client components.

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const SITE_URL = "https://united42.shop";
const EMAIL_REQUEST_TIMEOUT_MS = 5_000;

type SendResult = { sent: boolean; id?: string; reason?: string };

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isValidEmail(email: unknown): email is string {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function layout(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#0d0d0f;font-family:Arial,Helvetica,sans-serif;color:#e8e6e1;">
  <div style="max-width:600px;margin:0 auto;padding:32px 24px;">
    <div style="font-size:20px;letter-spacing:4px;color:#c9a227;font-weight:bold;">UNITED 42</div>
    <h1 style="font-size:22px;color:#ffffff;margin:24px 0 16px;">${escapeHtml(title)}</h1>
    ${bodyHtml}
    <hr style="border:none;border-top:1px solid #2a2a2e;margin:32px 0 16px;" />
    <p style="font-size:12px;color:#8a8a90;">UNITED 42 &mdash; <a href="${SITE_URL}" style="color:#c9a227;">united42.shop</a></p>
  </div>
</body></html>`;
}

async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<SendResult> {
  const apiKey = process.env["RESEND_API_KEY"];
  const from = process.env["EMAIL_FROM"] || "UNITED 42 <orders@united42.shop>";

  if (!apiKey) return { sent: false, reason: "RESEND_API_KEY not configured" };
  if (!isValidEmail(params.to)) return { sent: false, reason: "invalid recipient" };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), EMAIL_REQUEST_TIMEOUT_MS);
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    }).finally(() => clearTimeout(timeout));

    if (!res.ok) {
      const body = await res.text();
      console.error(`[email] Resend failed [${res.status}]: ${body}`);
      return { sent: false, reason: `resend_error_${res.status}` };
    }

    const json = (await res.json().catch(() => ({}))) as { id?: string };
    return { sent: true, ...(json.id ? { id: json.id } : {}) };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      console.error(`[email] Resend request timed out after ${EMAIL_REQUEST_TIMEOUT_MS}ms`);
      return { sent: false, reason: "timeout" };
    }
    console.error("[email] Resend request threw:", err);
    return { sent: false, reason: "network_error" };
  }
}

export interface OrderEmailItem {
  product_name: string;
  quantity: number;
  total_price_usd: number;
}

function itemsTable(items: OrderEmailItem[]): string {
  if (!items.length) return "";
  const rows = items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;color:#e8e6e1;">${escapeHtml(i.product_name)} &times; ${escapeHtml(i.quantity)}</td><td align="right" style="padding:8px 0;color:#e8e6e1;">$${Number(i.total_price_usd || 0).toFixed(2)}</td></tr>`,
    )
    .join("");
  return `<table width="100%" style="border-collapse:collapse;margin:16px 0;">${rows}</table>`;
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
  const link = `${SITE_URL}/checkout/success/${input.orderId}`;
  const html = layout(
    `Order ${input.orderNumber} received`,
    `<p>Hi ${escapeHtml(input.customerName || "there")},</p>
     <p>Thank you for your order with UNITED 42. We have received it and it is awaiting payment verification.</p>
     ${itemsTable(input.items)}
     <p style="color:#ffffff;"><strong>Total: $${input.totalUsd.toFixed(2)} USD (${Math.round(input.totalMmk).toLocaleString()} MMK)</strong></p>
     <p>Payment method: ${escapeHtml(input.paymentMethod)}</p>
     <p><a href="${link}" style="display:inline-block;background:#c9a227;color:#0d0d0f;padding:12px 20px;border-radius:4px;text-decoration:none;font-weight:bold;">View your order</a></p>`,
  );
  const text = `Order ${input.orderNumber} received.\nTotal: $${input.totalUsd.toFixed(2)} USD (${Math.round(input.totalMmk)} MMK)\nPayment method: ${input.paymentMethod}\nView: ${link}`;
  return sendEmail({ to: input.to, subject: `UNITED 42 — Order ${input.orderNumber} received`, html, text });
}

export async function sendPaymentResultEmail(input: {
  to: string;
  customerName?: string | null;
  orderNumber: string;
  orderId: string;
  confirmed: boolean;
  notes?: string | null;
}): Promise<SendResult> {
  const link = `${SITE_URL}/account/orders`;
  const title = input.confirmed
    ? `Payment confirmed for order ${input.orderNumber}`
    : `Payment could not be verified for order ${input.orderNumber}`;
  const body = input.confirmed
    ? `<p>Your payment has been verified. We are now preparing your order for delivery.</p>`
    : `<p>We were unable to verify the payment for this order. Please contact us or submit a valid payment proof.</p>`;
  const html = layout(
    title,
    `<p>Hi ${escapeHtml(input.customerName || "there")},</p>
     ${body}
     ${input.notes ? `<p style="color:#b9b7b1;">Note: ${escapeHtml(input.notes)}</p>` : ""}
     <p><a href="${link}" style="display:inline-block;background:#c9a227;color:#0d0d0f;padding:12px 20px;border-radius:4px;text-decoration:none;font-weight:bold;">View your orders</a></p>`,
  );
  const text = `${title}\n${input.notes ? `Note: ${input.notes}\n` : ""}${link}`;
  return sendEmail({ to: input.to, subject: `UNITED 42 — ${title}`, html, text });
}

export async function sendOrderStatusEmail(input: {
  to: string;
  customerName?: string | null;
  orderNumber: string;
  status: string;
  notes?: string | null;
}): Promise<SendResult> {
  const link = `${SITE_URL}/account/orders`;
  const pretty = input.status.replace(/_/g, " ");
  const html = layout(
    `Order ${input.orderNumber} is now ${pretty}`,
    `<p>Hi ${escapeHtml(input.customerName || "there")},</p>
     <p>Your order status has been updated to <strong style="color:#c9a227;">${escapeHtml(pretty)}</strong>.</p>
     ${input.notes ? `<p style="color:#b9b7b1;">Note: ${escapeHtml(input.notes)}</p>` : ""}
     <p><a href="${link}" style="display:inline-block;background:#c9a227;color:#0d0d0f;padding:12px 20px;border-radius:4px;text-decoration:none;font-weight:bold;">View your orders</a></p>`,
  );
  const text = `Order ${input.orderNumber} is now ${pretty}.\n${input.notes ? `Note: ${input.notes}\n` : ""}${link}`;
  return sendEmail({
    to: input.to,
    subject: `UNITED 42 — Order ${input.orderNumber} is now ${pretty}`,
    html,
    text,
  });
}
