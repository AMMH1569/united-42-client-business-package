import type { TemplateEntry } from "./registry";
import { PaymentResultEmail } from "./payment-result";

export const template = {
  component: PaymentResultEmail,
  subject: (data: Record<string, unknown>) =>
    `UNITED 42 — ${
      data["confirmed"]
        ? `Payment confirmed for order ${data["orderNumber"]}`
        : `Payment could not be verified for order ${data["orderNumber"]}`
    }`,
  displayName: "Payment result",
  previewData: { customerName: "Jane", orderNumber: "ORD-1700000000000", confirmed: true },
} satisfies TemplateEntry;
