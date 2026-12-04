import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/**
 * Shared server-only helper: creates (or returns) the United 42 automatic
 * payment receipt for a confirmed order. Idempotent thanks to the UNIQUE
 * constraint on order_receipts.order_id.
 */

// A receipt states "PAID / CONFIRMED", so it may only exist once the payment
// itself is confirmed. Fulfilment status alone (delivered, shipping, ...) is
// NOT proof of payment.

export function orderNumberToReceiptNumber(orderNumber: string): string {
  // U42-2026-000123 -> U42-R-2026-000123
  const parts = orderNumber.split("-");
  if (parts.length >= 2) {
    return `${parts[0]}-R-${parts.slice(1).join("-")}`;
  }
  return `U42-R-${orderNumber}`;
}

export async function ensureOrderReceipt(
  supabase: SupabaseClient<Database>,
  orderId: string,
  createdBy?: string | null,
): Promise<Database["public"]["Tables"]["order_receipts"]["Row"]> {
  // 1. Existing receipt wins (idempotent)
  const { data: existing, error: findError } = await supabase
    .from("order_receipts")
    .select("*")
    .eq("order_id", orderId)
    .maybeSingle();

  if (findError) throw new Error(findError.message);
  if (existing) return existing;

  // 2. Order must exist and be payment-confirmed
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("order_number, payment_status, status")
    .eq("id", orderId)
    .maybeSingle();

  if (orderError) throw new Error(orderError.message);
  if (!order) throw new Error("Order not found");

  const confirmed = order.payment_status === "confirmed";
  if (!confirmed) {
    throw new Error("Receipt is only available after payment is confirmed");
  }

  // 3. Insert
  const { data: receipt, error: insertError } = await supabase
    .from("order_receipts")
    .insert({
      order_id: orderId,
      receipt_number: orderNumberToReceiptNumber(order.order_number),
      generated_at: new Date().toISOString(),
      created_by: createdBy ?? null,
    })
    .select()
    .single();

  if (insertError) {
    // Race: another request created it first (unique violation) — reuse it.
    const { data: raced } = await supabase
      .from("order_receipts")
      .select("*")
      .eq("order_id", orderId)
      .maybeSingle();
    if (raced) return raced;
    throw new Error(insertError.message);
  }

  return receipt;
}

/**
 * Read path self-heal: used by customer/admin receipt fetchers. If payment is
 * confirmed but the receipt row is missing (e.g. it failed at confirmation
 * time), create it with the service-role client since customers cannot insert.
 */
export async function ensureOrderReceiptPrivileged(
  orderId: string,
): Promise<Database["public"]["Tables"]["order_receipts"]["Row"] | null> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return await ensureOrderReceipt(supabaseAdmin, orderId, null);
  } catch (err) {
    console.error("[receipt] privileged ensure failed:", err);
    return null;
  }
}
