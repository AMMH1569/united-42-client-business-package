import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";

export const getAdminSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("admin_settings" as any)
      .select("*");

    if (error) throw new Error(error.message);
    
    // Return as a key-value object
    return (data || []).reduce((acc: any, curr: any) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});
  });

export const updateAdminSetting = createServerFn({ method: "POST" })
  .inputValidator((data: any) => z.object({
    key: z.string(),
    value: z.any(),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("admin_settings" as any)
      .upsert({
        key: data.key,
        value: data.value,
        updated_at: new Date().toISOString(),
        updated_by: context.userId
      } as any);

    if (error) throw new Error(error.message);
    return { success: true };
  });
