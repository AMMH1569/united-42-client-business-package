import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";
import type { Database } from "@/integrations/supabase/types";

type OrderReceiptRow = Database["public"]["Tables"]["order_receipts"]["Row"];
type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];
type PaymentRow = Database["public"]["Tables"]["payments"]["Row"];
type ReceiptWithOrder = OrderReceiptRow & {
  order: (OrderRow & { order_items: OrderItemRow[]; payments: PaymentRow[] }) | null;
};

/**
 * Invoice history: every automatic receipt generated from a confirmed order.
 * Returns the receipt together with the full order data needed to render or
 * export the receipt document (PDF / print).
 */
export const getOrderReceiptHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data: receipts, error: receiptsError } = await context.supabase
      .from("order_receipts")
      .select("*")
      .order("generated_at", { ascending: false });

    if (receiptsError) throw new Error(receiptsError.message);

    const orderIds = [...new Set((receipts || []).map((receipt) => receipt.order_id))];
    if (!orderIds.length) return [];

    const [ordersResult, itemsResult, paymentsResult] = await Promise.all([
      context.supabase.from("orders").select("*").in("id", orderIds),
      context.supabase.from("order_items").select("*").in("order_id", orderIds),
      context.supabase.from("payments").select("*").in("order_id", orderIds),
    ]);

    if (ordersResult.error) throw new Error(ordersResult.error.message);
    if (itemsResult.error) throw new Error(itemsResult.error.message);
    if (paymentsResult.error) throw new Error(paymentsResult.error.message);

    const ordersById = new Map((ordersResult.data || []).map((order) => [order.id, order]));
    const itemsByOrderId = new Map<string, OrderItemRow[]>();
    for (const item of itemsResult.data || []) {
      if (!item.order_id) continue;
      const items = itemsByOrderId.get(item.order_id) || [];
      items.push(item);
      itemsByOrderId.set(item.order_id, items);
    }

    const paymentsByOrderId = new Map<string, PaymentRow[]>();
    for (const payment of paymentsResult.data || []) {
      if (!payment.order_id) continue;
      const payments = paymentsByOrderId.get(payment.order_id) || [];
      payments.push(payment);
      paymentsByOrderId.set(payment.order_id, payments);
    }

    return (receipts || []).flatMap((receipt): ReceiptWithOrder[] => {
      const order = ordersById.get(receipt.order_id);
      if (!order) return [];

      return [
        {
          ...receipt,
          order: {
            ...order,
            order_items: itemsByOrderId.get(order.id) || [],
            payments: paymentsByOrderId.get(order.id) || [],
          },
        },
      ];
    });
  });
