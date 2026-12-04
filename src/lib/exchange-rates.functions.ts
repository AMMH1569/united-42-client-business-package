import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";

const rateSchema = z.object({
  rate: z.number().positive().min(1).max(10000), // reasonable bounds
});

export const getExchangeRateHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data: rates, error } = await context.supabase
      .from("exchange_rates")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) throw new Error(error.message);
    const userIds = [...new Set(rates.map((rate) => rate.updated_by).filter((id) => id !== null))];
    const { data: profiles, error: profilesError } = userIds.length
      ? await context.supabase.from("profiles").select("id, full_name").in("id", userIds)
      : { data: [], error: null };
    if (profilesError)
      throw new Error(`Exchange rate admin lookup failed: ${profilesError.message}`);

    const profilesById = new Map(profiles.map((profile) => [profile.id, profile]));
    return rates.map((rate) => ({
      ...rate,
      profiles: rate.updated_by ? (profilesById.get(rate.updated_by) ?? null) : null,
    }));
  });

export const createExchangeRate = createServerFn({ method: "POST" })
  .validator((data) => rateSchema.parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: newRate, error } = await context.supabase
      .from("exchange_rates")
      .insert({
        from_currency: "USD",
        to_currency: "MMK",
        rate: data.rate,
        updated_by: context.userId,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return newRate;
  });
