import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";

/**
 * Invoice history: every automatic receipt generated from a confirmed order.
 * Returns the receipt together with the full order data needed to render or
 * export the receipt document (PDF / print).
 */
export const getOrderReceiptHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("order_receipts")
      .select(`
        *,
        order:orders (
          *,
          order_items (*, product:products (id, name, images)),
          payments (*)
        )
      `)
      .order("generated_at", { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []).filter((r: any) => r.order);
  });
