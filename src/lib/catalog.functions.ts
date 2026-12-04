import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { cache } from "react";
import { getCurrentExchangeRate } from "./commerce.server";
import { PRODUCT_PRICE_FIXED_FEE_MMK } from "./pricing";

const productFilterSchema = z.object({
  searchTerm: z.string().optional(),
  brandId: z.string().optional(),
  categoryId: z.string().optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  origin: z.string().optional(),
  isFeatured: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  sortBy: z
    .enum(["featured", "newest", "price_low", "price_high", "name_asc", "name_desc"])
    .default("featured"),
  page: z.number().int().min(1).max(10000).default(1),
  // Hard cap keeps a single request cheap even with thousands of products
  pageSize: z.number().int().min(1).max(60).default(20),
  size: z.string().optional(),
  abv: z.number().optional(),
  availability: z.enum(["in_stock", "out_of_stock", "all"]).optional(),
});

export const getProducts = createServerFn({ method: "GET" })
  .validator((data) => productFilterSchema.parse(data))
  .handler(async ({ data: filters }) => {
    let query = supabase
      .from("products")
      .select(
        `
        *,
        brand:brands(name, slug),
        category:categories(name, slug),
        product_images(id, url, alt_text, is_main, sort_order)
      `,
        { count: "exact" },
      )
      // Grid cards only render one image: fetch the main one instead of every row
      .order("is_main", { referencedTable: "product_images", ascending: false, nullsFirst: false })
      .limit(1, { referencedTable: "product_images" });

    if (filters.searchTerm) {
      // Sanitize: commas/parens/braces would break the PostgREST `or` filter grammar
      const term = filters.searchTerm
        .slice(0, 80)
        .replace(/[,()"{}\\]/g, " ")
        .trim();
      if (term) {
        query = query.or(
          `name.ilike.%${term}%,sku.ilike.%${term}%,origin.ilike.%${term}%,search_keywords.cs.{${term}}`,
        );
      }
    }
    if (filters.brandId) query = query.eq("brand_id", filters.brandId);
    if (filters.categoryId) query = query.eq("category_id", filters.categoryId);

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const rate = await getCurrentExchangeRate();
      const minMmk = filters.minPrice ?? 0;
      const maxMmk = filters.maxPrice ?? Number.MAX_SAFE_INTEGER;
      const minCost = Math.max(0, (minMmk - PRODUCT_PRICE_FIXED_FEE_MMK) / rate);
      const maxCost = (maxMmk - PRODUCT_PRICE_FIXED_FEE_MMK) / rate;
      const legacyMinUsd = minMmk / rate;
      const legacyMaxUsd = maxMmk / rate;
      const noCost = "or(bottle_price_sgd.is.null,bottle_price_sgd.lte.0)";

      query = query.or(
        [
          `and(bottle_price_sgd.gt.0,bottle_price_sgd.gte.${minCost},bottle_price_sgd.lte.${maxCost})`,
          `and(${noCost},final_price_mmk.gte.${minMmk},final_price_mmk.lte.${maxMmk})`,
          `and(${noCost},final_price_mmk.is.null,base_price_usd.gte.${legacyMinUsd},base_price_usd.lte.${legacyMaxUsd})`,
        ].join(","),
      );
    }

    if (filters.origin) query = query.eq("origin", filters.origin);
    if (filters.size) query = query.eq("size", filters.size);
    if (filters.abv) query = query.gte("abv", filters.abv);

    if (filters.availability === "in_stock") {
      query = query.gt("stock_quantity", 0);
    } else if (filters.availability === "out_of_stock") {
      query = query.or("stock_quantity.is.null,stock_quantity.eq.0");
    }

    if (filters.isFeatured) query = query.eq("featured", true);
    if (filters.isNewArrival) query = query.eq("is_new_arrival", true);

    const from = (filters.page - 1) * filters.pageSize;
    const to = from + filters.pageSize - 1;
    query = query.range(from, to);

    switch (filters.sortBy) {
      case "newest":
        query = query.order("created_at", { ascending: false });
        break;
      case "price_low":
        query = query.order("base_price_usd", { ascending: true });
        break;
      case "price_high":
        query = query.order("base_price_usd", { ascending: false });
        break;
      case "name_asc":
        query = query.order("name", { ascending: true });
        break;
      case "name_desc":
        query = query.order("name", { ascending: false });
        break;
      default:
        query = query.order("featured", { ascending: false });
    }

    const { data, count, error } = await query;
    if (error) throw new Error(error.message);

    // Map product_images to 'images' for component consistency
    const products = data.map((p) => ({
      ...p,
      images: p.product_images,
    }));

    return { products, total: count || 0 };
  });

export const getProductBySlug = createServerFn({ method: "GET" })
  .validator((data) => z.string().parse(data))
  .handler(async ({ data: slug }) => {
    const { data: product, error } = await supabase
      .from("products")
      .select(
        `
        *,
        brand:brands(*),
        category:categories(*),
        product_images(*),
        product_specifications(*)
      `,
      )
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!product) return { product: null, related: [] };

    if (!product.category_id) {
      return {
        product: {
          ...product,
          images: product.product_images,
          specifications: product.product_specifications,
        },
        related: [],
      };
    }

    // Fetch related products (same category)
    const { data: related } = await supabase
      .from("products")
      .select("*, brand:brands(name, slug), product_images(id, url, alt_text, is_main, sort_order)")
      .eq("category_id", product.category_id)
      .neq("id", product.id)
      .order("is_main", { referencedTable: "product_images", ascending: false, nullsFirst: false })
      .limit(1, { referencedTable: "product_images" })
      .limit(4);

    const mappedProduct = {
      ...product,
      images: product.product_images,
      specifications: product.product_specifications,
    };

    const mappedRelated =
      related?.map((r) => ({
        ...r,
        images: r.product_images,
      })) || [];

    return { product: mappedProduct, related: mappedRelated };
  });

export const getBrandBySlug = createServerFn({ method: "GET" })
  .validator((data) => z.string().parse(data))
  .handler(async ({ data: slug }) => {
    const { data: brand, error } = await supabase
      .from("brands")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!brand) return { brand: null, products: [] };

    const { data: products } = await supabase
      .from("products")
      .select("*, brand:brands(name, slug), product_images(id, url, alt_text, is_main, sort_order)")
      .eq("brand_id", brand.id)
      .order("featured", { ascending: false })
      .order("is_main", { referencedTable: "product_images", ascending: false, nullsFirst: false })
      .limit(1, { referencedTable: "product_images" })
      .limit(48);

    const mappedProducts =
      products?.map((p) => ({
        ...p,
        images: p.product_images,
      })) || [];

    return { brand, products: mappedProducts };
  });

export const getCategoryBySlug = createServerFn({ method: "GET" })
  .validator((data) => z.string().parse(data))
  .handler(async ({ data: slug }) => {
    const { data: category, error } = await supabase
      .from("categories")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!category) return { category: null, products: [] };

    const { data: products } = await supabase
      .from("products")
      .select("*, brand:brands(name, slug), product_images(id, url, alt_text, is_main, sort_order)")
      .eq("category_id", category.id)
      .order("featured", { ascending: false })
      .order("is_main", { referencedTable: "product_images", ascending: false, nullsFirst: false })
      .limit(1, { referencedTable: "product_images" })
      .limit(48);

    const mappedProducts =
      products?.map((p) => ({
        ...p,
        images: p.product_images,
      })) || [];

    return { category, products: mappedProducts };
  });

export const getBrands = cache(async function getBrands() {
  const { data, error } = await supabase
    .from("brands")
    .select("*")
    .order("featured", { ascending: false })
    .order("name");
  if (error) throw new Error(error.message);
  return data;
});

// Wrap the cached version in a server function for the client
export const getBrandsFn = createServerFn({ method: "GET" }).handler(() => getBrands());

export const getCategories = cache(async function getCategories() {
  const { data, error } = await supabase.from("categories").select("*").order("name");
  if (error) throw new Error(error.message);
  return data;
});

export const getCategoriesFn = createServerFn({ method: "GET" }).handler(() => getCategories());

export const getFeaturedProducts = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabase
    .from("products")
    .select(
      `
        *,
        brand:brands(name, slug),
        category:categories(name, slug),
        product_images(id, url, alt_text, is_main, sort_order)
      `,
    )
    .eq("featured", true)
    .order("is_main", { referencedTable: "product_images", ascending: false, nullsFirst: false })
    .limit(1, { referencedTable: "product_images" })
    .limit(8);

  if (error) throw new Error(error.message);

  return data.map((p) => ({
    ...p,
    images: p.product_images,
  }));
});

export const getNewArrivals = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabase
    .from("products")
    .select(
      `
        *,
        brand:brands(name, slug),
        category:categories(name, slug),
        product_images(id, url, alt_text, is_main, sort_order)
      `,
    )
    .order("created_at", { ascending: false })
    .order("is_main", { referencedTable: "product_images", ascending: false, nullsFirst: false })
    .limit(1, { referencedTable: "product_images" })
    .limit(8);

  if (error) throw new Error(error.message);

  return data.map((p) => ({
    ...p,
    images: p.product_images,
  }));
});

export const getActivePromotions = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabase
    .from("promotions")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
});

/**
 * Slug-only product feed for the sitemap. Selects two columns so it stays cheap
 * even with thousands of products, and is capped to keep the sitemap bounded.
 */
export const getProductSlugs = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabase
    .from("products")
    .select("slug, created_at")
    .order("created_at", { ascending: false })
    .limit(5000);

  if (error) throw new Error(error.message);
  return data || [];
});
