import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export async function fetchOrderByNumber(
  supabase: SupabaseClient<Database>,
  userId: string,
  orderNumber: string,
) {
  const { data, error } = await supabase
    .from("orders")
    .select("*, payments(*)")
    .eq("order_number", orderNumber)
    .eq("user_id", userId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}