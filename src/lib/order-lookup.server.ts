import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export async function fetchOrderByNumber(
  supabase: SupabaseClient<Database>,
  userId: string,
  orderNumber: string,
) {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("order_number", orderNumber)
    .eq("user_id", userId)
    .single();

  if (error) throw new Error(error.message);

  const { data: payments, error: paymentsError } = await supabase
    .from("payments")
    .select("*")
    .eq("order_id", data.id);

  if (paymentsError) throw new Error(paymentsError.message);
  if (payments.length === 0) {
    return {
      ...data,
      payments: payments.map((payment) => ({ ...payment, payment_proofs: [] })),
    };
  }

  const { data: proofs, error: proofsError } = await supabase
    .from("payment_proofs")
    .select("id, payment_id, image_url, created_at")
    .in(
      "payment_id",
      payments.map((payment) => payment.id),
    );

  if (proofsError) throw new Error(proofsError.message);
  return {
    ...data,
    payments: payments.map((payment) => ({
      ...payment,
      payment_proofs: proofs.filter((proof) => proof.payment_id === payment.id),
    })),
  };
}
