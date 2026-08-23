import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const getPublicClient = () => createClient<Database>(
  process.env['SUPABASE_URL']!,
  process.env['SUPABASE_PUBLISHABLE_KEY']!,
  {
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  },
);

export const getSettings = createServerFn({ method: "GET" })
  .handler(async () => {
    const supabase = getPublicClient();
    const { data, error } = await supabase.from("settings").select("*");
    if (error) throw error;
    
    const settings: Record<string, any> = {};
    data.forEach(s => {
      settings[s.key] = s.value;
    });
    return settings;
  });

export const getCategories = createServerFn({ method: "GET" })
  .handler(async () => {
    const supabase = getPublicClient();
    const { data, error } = await supabase.from("categories").select("*").order("name");
    if (error) throw error;
    return data;
  });

export const getProducts = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({
    categorySlug: z.string().optional(),
    brandSlug: z.string().optional(),
    featured: z.boolean().optional(),
    limit: z.number().optional().default(20),
  }).parse(d))
  .handler(async ({ data: filter }) => {
    const supabase = getPublicClient();
    let query = supabase.from("products").select("*, categories!inner(slug), brands!inner(name, slug)");
    
    if (filter.categorySlug) query = query.eq("categories.slug", filter.categorySlug);
    if (filter.brandSlug) query = query.eq("brands.slug", filter.brandSlug);
    if (filter.featured) query = query.eq("featured", true);
    
    const { data, error } = await query.limit(filter.limit);
    if (error) throw error;
    return data;
  });
