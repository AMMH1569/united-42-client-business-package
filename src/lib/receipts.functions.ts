import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";
import { Database } from "@/integrations/supabase/types";

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];

function formatDateForDb(date?: Date | string | null): string {
  const d = date ? new Date(date) : new Date();
  return d.toISOString().split("T")[0] ?? "";
}

// --- System 1: United 42 Automatic Order Receipts ---

export const getOrCreateOrderReceipt = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({ orderId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { ensureOrderReceipt } = await import("./receipts.server");
    return await ensureOrderReceipt(context.supabase as any, input.orderId, context.userId);
  });

export const getOrderReceipt = createServerFn({ method: "GET" })
  .validator((data: any) => z.object({ orderId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const { data: receipt, error } = await context.supabase
      .from("order_receipts")
      .select("*")
      .eq("order_id", input.orderId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return receipt;
  });

export const getOrderReceiptWithData = createServerFn({ method: "GET" })
  .validator((data: any) => z.object({ orderId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    // The caller must be able to see the order (RLS: owner or admin).
    const { data: order, error: orderError } = await context.supabase
      .from("orders")
      .select(`
        *,
        order_items (*, product:products (id, name, images, product_images (url, alt_text, is_main, sort_order, display_order))),
        payments (*, payment_proofs (*))
      `)
      .eq("id", input.orderId)
      .maybeSingle();

    if (orderError) throw new Error(orderError.message);
    if (!order) return null;

    let { data: receipt, error: receiptError } = await context.supabase
      .from("order_receipts")
      .select("*")
      .eq("order_id", input.orderId)
      .maybeSingle();

    if (receiptError) throw new Error(receiptError.message);

    // Self-heal: payment confirmed but receipt missing -> generate it now.
    if (!receipt) {
      // Only an actually confirmed payment may produce a "PAID" receipt.
      const confirmed = (order as any).payment_status === "confirmed";
      if (confirmed) {
        const { ensureOrderReceiptPrivileged } = await import("./receipts.server");
        receipt = await ensureOrderReceiptPrivileged(input.orderId);
      }
    }

    if (!receipt) return null;

    return { receipt, order };
  });
