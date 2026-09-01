/**
 * Shared receipt document shape used by BOTH receipt systems:
 *  - System 1: United 42 automatic order receipts (read-only, derived from orders)
 *  - System 2: Standalone receipt maker (manually created by admins)
 *
 * This module is purely presentational data — it never touches order data.
 */

export type ReceiptLine = {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  imageUrl?: string | null;
};

export type ReceiptDoc = {
  title: string;
  receiptNumber: string;
  business: {
    name: string;
    logoUrl?: string | null;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
    website?: string | null;
    taxId?: string | null;
  };
  customer: {
    name: string;
    company?: string | null;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
  };
  receiptDate?: string | null;
  paymentDate?: string | null;
  orderNumber?: string | null;
  currency: string;
  paymentMethod: string;
  paymentStatus: string;
  reference?: string | null;
  items: ReceiptLine[];
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  amountReceived: number;
  balance: number;
  showDiscount?: boolean;
  showTax?: boolean;
  showShipping?: boolean;
  showReceived?: boolean;
  notes?: string | null;
  footerText?: string | null;
};

export function formatReceiptMoney(value: number, currency: string): string {
  const amount = Number.isFinite(value) ? value : 0;
  if (currency === "MMK") {
    return `${Math.round(amount).toLocaleString("en-US")} MMK`;
  }
  if (currency === "USD") {
    return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${currency}`;
}

export function formatReceiptDate(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function computeTotals(input: {
  items: { quantity: number; unitPrice: number }[];
  discount?: number;
  tax?: number;
  shipping?: number;
  amountReceived?: number;
}) {
  const clamp = (n: number | undefined) => (Number.isFinite(n) && (n as number) > 0 ? (n as number) : 0);
  const subtotal = input.items.reduce(
    (sum, i) => sum + clamp(i.quantity) * clamp(i.unitPrice),
    0
  );
  const discount = Math.min(clamp(input.discount), subtotal);
  const tax = clamp(input.tax);
  const shipping = clamp(input.shipping);
  const total = Math.max(subtotal - discount + tax + shipping, 0);
  const amountReceived = clamp(input.amountReceived);
  const balance = amountReceived - total;
  return { subtotal, discount, tax, shipping, total, amountReceived, balance };
}
