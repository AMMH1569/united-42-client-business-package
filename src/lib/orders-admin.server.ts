import { supabaseAdmin } from "@/integrations/supabase/client.server";

/** Hard-delete orders and all dependent rows (admin only, RLS bypassed). */
export async function purgeOrders(orderIds: string[]) {
  if (!orderIds.length) return 0;

  const { data: pays } = await supabaseAdmin
    .from("payments")
    .select("id")
    .in("order_id", orderIds);

  const paymentIds = (pays || []).map((p: any) => p.id);
  if (paymentIds.length) {
    await supabaseAdmin.from("payment_proofs").delete().in("payment_id", paymentIds);
    await supabaseAdmin.from("payments").delete().in("id", paymentIds);
  }

  await supabaseAdmin.from("order_status_history").delete().in("order_id", orderIds);
  await supabaseAdmin.from("order_items").delete().in("order_id", orderIds);

  const { error } = await supabaseAdmin.from("orders").delete().in("id", orderIds);
  if (error) throw new Error(error.message);
  return orderIds.length;
}

export async function listAllOrderIds() {
  const { data, error } = await supabaseAdmin.from("orders").select("id");
  if (error) throw new Error(error.message);
  return (data || []).map((o: any) => o.id as string);
}
