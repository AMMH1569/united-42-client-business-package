import type { ComponentType } from 'react'
import { template as orderConfirmation } from './order-confirmation'
import { template as paymentResult } from './payment-result'
import { template as orderStatus } from './order-status'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 */
export const TEMPLATES: Record<string, TemplateEntry> = {
  'order-confirmation': orderConfirmation,
  'payment-result': paymentResult,
  'order-status': orderStatus,
}
