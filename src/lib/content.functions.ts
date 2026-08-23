import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

// --- Promotions ---

export const getPromotions = createServerFn({ method: "GET" })
  .handler(async () => {
    const { data, error } = await supabase
      .from("promotions" as any)
      .select(`
        *,
        promotion_products(product:products(*, brand:brands(name), product_images(*))),
        promotion_categories(category:categories(*))
      `)
      .eq("active", true)
      .gte("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false });
    
    if (error) throw new Error(error.message);
    return data || [];
  });

export const getPromotionBySlug = createServerFn({ method: "GET" })
  .inputValidator(z.string().parse)
  .handler(async ({ data: slug }) => {
    const { data, error } = await supabase
      .from("promotions" as any)
      .select(`
        *,
        promotion_products(product:products(*, brand:brands(name), product_images(*))),
        promotion_categories(category:categories(*))
      `)
      .eq("link_url", `/promotions/${slug}`)
      .single();
    
    if (error) throw new Error(error.message);
    return data;
  });

// --- Collections ---

export const getCollections = createServerFn({ method: "GET" })
  .handler(async () => {
    const { data, error } = await supabase
      .from("collections" as any)
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false });
    
    if (error) throw new Error(error.message);
    return data || [];
  });

export const getCollectionBySlug = createServerFn({ method: "GET" })
  .inputValidator(z.string().parse)
  .handler(async ({ data: slug }) => {
    const { data, error } = await supabase
      .from("collections" as any)
      .select(`
        *,
        collection_products(
          sort_order,
          product:products(
            *,
            brand:brands(name),
            product_images(*)
          )
        )
      `)
      .eq("slug", slug)
      .eq("is_published", true)
      .single();
    
    if (error) throw new Error(error.message);
    
    const collectionData = data as any;
    // Sort products by sort_order
    if (collectionData && collectionData.collection_products) {
      collectionData.collection_products.sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0));
    }
    
    return collectionData;
  });

// --- Articles ---

export const getArticles = createServerFn({ method: "GET" })
  .inputValidator(z.object({
    type: z.string().optional(),
    limit: z.number().optional().default(10)
  }).parse)
  .handler(async ({ data: filters }) => {
    let query = supabase
      .from("articles" as any)
      .select("*")
      .eq("published", true)
      .order("published_at", { ascending: false })
      .limit(filters.limit);
    
    if (filters.type) {
      query = query.eq("article_type", filters.type);
    }
    
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  });

export const getArticleBySlug = createServerFn({ method: "GET" })
  .inputValidator(z.string().parse)
  .handler(async ({ data: slug }) => {
    const { data, error } = await supabase
      .from("articles" as any)
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .single();
    
    if (error) throw new Error(error.message);
    return data;
  });
