import { ReceiptDoc } from "./receipt-doc";
import { Database } from "@/integrations/supabase/types";

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type OrderReceiptRow = Database["public"]["Tables"]["order_receipts"]["Row"];
type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];
type PaymentRow = Database["public"]["Tables"]["payments"]["Row"];
type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type StandaloneReceiptRow = Database["public"]["Tables"]["receipts"]["Row"];
type ReceiptItemRow = Database["public"]["Tables"]["receipt_items"]["Row"];

type OrderItemWithProduct = OrderItemRow & {
  product?:
    | (Pick<ProductRow, "images"> & {
        product_images?: { url: string }[] | null;
      })
    | null;
};

type OrderWithReceiptData = OrderRow & {
  exchange_rate?: number | null;
  order_items?: OrderItemWithProduct[] | null;
  payments?: PaymentRow[] | null;
};

const SITE_LOGO = "/favicon.png";
const SITE_NAME = "United 42";
const SITE_ADDRESS = "Myanmar";

export function orderToReceiptDoc(
  order: OrderWithReceiptData,
  receipt: OrderReceiptRow,
): ReceiptDoc {
  const storedRate = Number(order.exchange_rate_used ?? order.usd_mmk_rate ?? order.exchange_rate);
  const rate = Number.isFinite(storedRate) && storedRate > 0 ? storedRate : null;
  const currency = "MMK";

  const items = (order.order_items || []).map((item) => {
    const product = item.product;
    const imageUrl = product?.images?.[0] || product?.product_images?.[0]?.url || null;
    const mmkUnit =
      item.mmk_equivalent != null && item.quantity
        ? Number(item.mmk_equivalent) / item.quantity
        : rate != null
          ? Number(item.unit_price_usd) * rate
          : null;
    const mmkAmount =
      item.mmk_equivalent != null
        ? Number(item.mmk_equivalent)
        : rate != null
          ? Number(item.total_price_usd) * rate
          : null;

    if (mmkUnit == null || mmkAmount == null) {
      throw new Error(
        "Cannot generate an MMK receipt without a stored exchange rate or MMK item totals.",
      );
    }

    return {
      description: item.product_name,
      quantity: item.quantity,
      unitPrice: Math.round(mmkUnit),
      amount: Math.round(mmkAmount),
      imageUrl,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const storedTotal = order.total_amount_mmk ?? order.total_mmk;
  const total = Math.round(storedTotal != null ? Number(storedTotal) : subtotal);
  const shipping = Math.max(total - subtotal, 0);

  return {
    title: "Payment Receipt",
    receiptNumber: receipt.receipt_number,
    business: {
      name: SITE_NAME,
      logoUrl: SITE_LOGO,
      address: SITE_ADDRESS,
      phone: null,
      email: null,
      website: "https://united42.shop",
      taxId: null,
    },
    customer: {
      name: order.customer_name,
      company: null,
      phone: order.customer_phone,
      email: order.customer_email,
      address: [order.delivery_address, order.delivery_city].filter(Boolean).join(", "),
    },
    receiptDate: receipt.generated_at || receipt.created_at,
    paymentDate:
      order.payments?.find((payment) => payment.status === "confirmed")?.updated_at ||
      order.created_at,
    orderNumber: order.order_number,
    currency,
    paymentMethod: order.payment_method,
    paymentStatus: "PAID / CONFIRMED",
    reference:
      order.payments?.find((payment) => payment.status === "confirmed")?.transaction_id || null,
    items,
    subtotal,
    discount: 0,
    tax: 0,
    shipping,
    total,
    amountReceived: total,
    balance: 0,
    showDiscount: false,
    showTax: false,
    showShipping: shipping > 0,
    showReceived: false,
    notes: order.delivery_notes || null,
    footerText: "Thank you for shopping with United 42.",
  };
}

export function standaloneReceiptToDoc(
  receipt: StandaloneReceiptRow,
  items: ReceiptItemRow[],
): ReceiptDoc {
  return {
    title: receipt.receipt_title || "Payment Receipt",
    receiptNumber: receipt.receipt_number,
    business: {
      name: receipt.business_name,
      logoUrl: receipt.business_logo_url,
      address: receipt.business_address,
      phone: receipt.business_phone,
      email: receipt.business_email,
      website: receipt.business_website,
      taxId: receipt.business_tax_id,
    },
    customer: {
      name: receipt.customer_name,
      company: receipt.customer_company,
      phone: receipt.customer_phone,
      email: receipt.customer_email,
      address: receipt.customer_address,
    },
    receiptDate: receipt.receipt_date,
    paymentDate: receipt.payment_date,
    orderNumber: null,
    currency: receipt.currency,
    paymentMethod: receipt.payment_method,
    paymentStatus: receipt.payment_status,
    reference: null,
    items: (items || []).map((item) => ({
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unit_price,
      amount: item.amount,
      imageUrl: null,
    })),
    subtotal: receipt.subtotal,
    discount: receipt.discount,
    tax: receipt.tax,
    shipping: receipt.shipping,
    total: receipt.total_amount,
    amountReceived: receipt.amount_received,
    balance: receipt.balance,
    showDiscount: receipt.discount > 0,
    showTax: receipt.tax > 0,
    showShipping: receipt.shipping > 0,
    showReceived: receipt.amount_received > 0,
    notes: receipt.notes,
    footerText: receipt.footer_text || "Thank you for your payment.",
  };
}
