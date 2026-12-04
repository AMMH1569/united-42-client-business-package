import type { TemplateEntry } from "./registry";
import { OrderStatusEmail } from "./order-status";

export const template = {
  component: OrderStatusEmail,
  subject: (data: Record<string, unknown>) =>
    `UNITED 42 — Order ${data["orderNumber"]} is now ${String(data["status"] || "").replace(/_/g, " ")}`,
  displayName: "Order status update",
  previewData: {
    customerName: "Jane",
    orderNumber: "ORD-1700000000000",
    status: "out_for_delivery",
  },
} satisfies TemplateEntry;
