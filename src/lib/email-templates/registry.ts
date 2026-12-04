import type { ComponentType } from "react";
import { template as orderConfirmation } from "./order-confirmation.template";
import { template as paymentResult } from "./payment-result.template";
import { template as orderStatus } from "./order-status.template";

export interface TemplateEntry {
  component: ComponentType<unknown>;
  subject: string | ((data: Record<string, unknown>) => string);
  displayName?: string;
  previewData?: Record<string, unknown>;
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string;
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 */
export const TEMPLATES: Record<string, TemplateEntry> = {
  "order-confirmation": orderConfirmation,
  "payment-result": paymentResult,
  "order-status": orderStatus,
};
