import { ReceiptDoc } from "./receipt-doc";

const SITE_LOGO = "/favicon.png";
const SITE_NAME = "United 42";
const SITE_ADDRESS = "Myanmar";

export function orderToReceiptDoc(order: any, receipt: any): ReceiptDoc {
  const rate = order.exchange_rate_used || order.usd_mmk_rate || 3500;
  const currency = "MMK";

  const items = (order.order_items || []).map((item: any) => {
    const product = item.product;
    const imageUrl = product?.images?.[0] || product?.product_images?.[0]?.url || null;
    const mmkUnit = item.mmk_equivalent && item.quantity
      ? item.mmk_equivalent / item.quantity
      : item.unit_price_usd * rate;
    const mmkAmount = item.mmk_equivalent || item.total_price_usd * rate;

    return {
      description: item.product_name,
      quantity: item.quantity,
      unitPrice: Math.round(mmkUnit),
      amount: Math.round(mmkAmount),
      imageUrl,
    };
  });

  const subtotal = items.reduce((sum: number, i: any) => sum + i.amount, 0);
  const total = Math.round(order.total_amount_mmk || subtotal);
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
    paymentDate: order.payments?.find((p: any) => p.status === "confirmed")?.updated_at || order.created_at,
    orderNumber: order.order_number,
    currency,
    paymentMethod: order.payment_method,
    paymentStatus: "PAID / CONFIRMED",
    reference: order.payments?.find((p: any) => p.status === "confirmed")?.transaction_id || null,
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

export function standaloneReceiptToDoc(receipt: any, items: any[]): ReceiptDoc {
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
