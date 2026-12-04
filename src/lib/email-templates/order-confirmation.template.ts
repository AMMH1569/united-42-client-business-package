import type { TemplateEntry } from "./registry";
import { OrderConfirmationEmail } from "./order-confirmation";

export const template = {
  component: OrderConfirmationEmail,
  subject: (data: Record<string, unknown>) => `UNITED 42 — Order ${data["orderNumber"]} received`,
  displayName: "Order confirmation",
  previewData: {
    customerName: "Jane",
    orderNumber: "ORD-1700000000000",
    orderId: "00000000-0000-0000-0000-000000000000",
    totalMmk: 420000,
    paymentMethod: "KBZ Pay",
    items: [{ product_name: "Sample Whisky 700ml", quantity: 2, total_price_mmk: 420000 }],
  },
} satisfies TemplateEntry;
