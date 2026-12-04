import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";
import type { Database, Json } from "@/integrations/supabase/types";

type AdminSettingRow = Database["public"]["Tables"]["admin_settings"]["Row"];

const jsonValueSchema: z.ZodType<Json> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ]),
);

export const getAdminSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("admin_settings").select("*");

    if (error) throw new Error(error.message);

    // Return as a key-value object
    return (data || []).reduce<Record<string, Json | null>>((acc, setting: AdminSettingRow) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {});
  });

export const updateAdminSetting = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        key: z.string(),
        value: jsonValueSchema,
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("admin_settings").upsert({
      key: data.key,
      value: data.value,
      updated_at: new Date().toISOString(),
      updated_by: context.userId,
    });

    if (error) throw new Error(error.message);
    return { success: true };
  });
