import { createFileRoute } from "@tanstack/react-query";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const Route = createFileRoute("/_authenticated/account/orders/$orderId")({
  component: () => <div className="p-8">Order Details (WIP)</div>,
});
