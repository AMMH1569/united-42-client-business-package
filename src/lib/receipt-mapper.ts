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
