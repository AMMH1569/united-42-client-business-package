import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { fetchOrderByNumber } from "./order-lookup.server";

export const getOrderById = createServerFn({ method: "GET" })
  .validator((data) => z.string().parse(data))
  .middleware([requireSupabaseAuth])
  .handler(({ data, context }) => fetchOrderByNumber(context.supabase, context.userId, data));
