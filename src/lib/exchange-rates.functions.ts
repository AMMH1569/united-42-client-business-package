import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";
import { supabase } from "@/integrations/supabase/client";

const rateSchema = z.object({
  rate: z.number().positive().min(1).max(10000), // reasonable bounds
});

export const getExchangeRateHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("exchange_rates")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  });

export const createExchangeRate = createServerFn({ method: "POST" })
  .inputValidator(rateSchema.parse)
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("full_name")
      .eq("id", context.userId)
      .single();

    const { data: newRate, error } = await context.supabase
      .from("exchange_rates")
      .insert({
        from_currency: "USD",
        to_currency: "MMK",
        rate: data.rate,
        updated_by: profile?.full_name || "Admin",
      } as any)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return newRate;
  });
