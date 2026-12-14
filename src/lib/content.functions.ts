import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

// --- Promotions ---

async function addPromotionRelations(promotions: { id: string }[]) {
  if (promotions.length === 0) return [];

  const promotionIds = promotions.map((promotion) => promotion.id);
  const [productRows, categoryRows] = await Promise.all([
    supabase
      .from("promotion_products")
      .select("promotion_id, product_id")
      .in("promotion_id", promotionIds),
    supabase
      .from("promotion_categories")
      .select("promotion_id, category_id")
      .in("promotion_id", promotionIds),
  ]);

  if (productRows.error) throw new Error(productRows.error.message);
  if (categoryRows.error) throw new Error(categoryRows.error.message);

  const productIds = [...new Set((productRows.data || []).map((row) => row.product_id))];
  const categoryIds = [...new Set((categoryRows.data || []).map((row) => row.category_id))];
  const [productsResult, categoriesResult] = await Promise.all([
    productIds.length
      ? supabase
          .from("products")
          .select(
            "*, brand:brands(name, slug), product_images(id, url, alt_text, is_main, sort_order)",
          )
          .in("id", productIds)
      : Promise.resolve({ data: [], error: null }),
    categoryIds.length
      ? supabase.from("categories").select("*").in("id", categoryIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (productsResult.error) throw new Error(productsResult.error.message);
  if (categoriesResult.error) throw new Error(categoriesResult.error.message);

  const productsById = new Map(
    (productsResult.data || []).map((product) => [
      product.id,
      { ...product, images: product.product_images },
    ]),
  );
  const categoriesById = new Map(
    (categoriesResult.data || []).map((category) => [category.id, category]),
  );

  return promotions.map((promotion) => ({
    ...promotion,
    promotion_products: (productRows.data || [])
      .filter((row) => row.promotion_id === promotion.id)
      .flatMap((row) => {
        const product = productsById.get(row.product_id);
        return product ? [{ product }] : [];
      }),
    promotion_categories: (categoryRows.data || [])
      .filter((row) => row.promotion_id === promotion.id)
      .flatMap((row) => {
        const category = categoriesById.get(row.category_id);
        return category ? [{ category }] : [];
      }),
  }));
}

export const getPromotions = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabase
    .from("promotions")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return addPromotionRelations(data || []);
});

// --- Collections ---

export const getCollections = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabase
    .from("collections")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
});

export const getCollectionBySlug = createServerFn({ method: "GET" })
  .validator(z.string().parse)
  .handler(async ({ data: slug }) => {
    const { data, error } = await supabase
      .from("collections")
      .select(
        `
        *,
        collection_products(
          sort_order,
          product:products(
            *,
            brand:brands(name),
            product_images(*)
          )
        )
      `,
      )
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return null;

    // Sort products by sort_order
    if (data.collection_products) {
      data.collection_products.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    }

    return data;
  });

// --- Articles ---

export const getArticles = createServerFn({ method: "GET" })
  .validator(
    z.object({
      type: z.string().optional(),
      limit: z.number().optional().default(10),
    }).parse,
  )
  .handler(async ({ data: filters }) => {
    let query = supabase
      .from("articles")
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
  .validator(z.string().parse)
  .handler(async ({ data: slug }) => {
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  });
