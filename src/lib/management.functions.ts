import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";
import type { Database, Json } from "@/integrations/supabase/types";
import { applyBottlePricePricing } from "./pricing.server";
import type { SupabaseClient } from "@supabase/supabase-js";

type AppSupabaseClient = SupabaseClient<Database>;
type BrandUpdate = Database["public"]["Tables"]["brands"]["Update"];
type CategoryUpdate = Database["public"]["Tables"]["categories"]["Update"];
type PromotionUpdate = Database["public"]["Tables"]["promotions"]["Update"];
type ArticleUpdate = Database["public"]["Tables"]["articles"]["Update"];
type ProductInsert = Database["public"]["Tables"]["products"]["Insert"];
type ProductUpdate = Database["public"]["Tables"]["products"]["Update"];
type OrderStatus = Database["public"]["Enums"]["order_status"];

const orderStatuses = [
  "placed",
  "verified",
  "shipping",
  "delivered",
  "cancelled",
  "pending",
  "payment_review",
  "payment_confirmed",
  "preparing",
  "dispatched",
  "rejected",
] as const satisfies readonly OrderStatus[];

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

const brandUpdateSchema = z.object({
  name: z.string().optional(),
  slug: z.string().optional(),
  description: z.string().nullable().optional(),
  logo_url: z.string().nullable().optional(),
  origin: z.string().nullable().optional(),
  featured: z.boolean().nullable().optional(),
  country: z.string().nullable().optional(),
  seo_title: z.string().nullable().optional(),
  seo_description: z.string().nullable().optional(),
});

const categoryUpdateSchema = z.object({
  name: z.string().optional(),
  slug: z.string().optional(),
  description: z.string().nullable().optional(),
  image_url: z.string().nullable().optional(),
  seo_title: z.string().nullable().optional(),
  seo_description: z.string().nullable().optional(),
});

const productUpdateSchema = z.object({
  name: z.string().optional(),
  slug: z.string().optional(),
  description: z.string().nullable().optional(),
  brand_id: z.string().nullable().optional(),
  category_id: z.string().nullable().optional(),
  volume_ml: z.number().nullable().optional(),
  abv: z.number().nullable().optional(),
  origin: z.string().nullable().optional(),
  featured: z.boolean().nullable().optional(),
  is_featured: z.boolean().nullable().optional(),
  is_new_arrival: z.boolean().nullable().optional(),
  sku: z.string().nullable().optional(),
  base_price_usd: z.number().optional(),
  bottle_price_sgd: z.number().nullable().optional(),
  final_price_mmk: z.number().nullable().optional(),
  retail_price_usd: z.number().nullable().optional(),
  wholesale_price_usd: z.number().nullable().optional(),
  min_wholesale_qty: z.number().nullable().optional(),
  stock_quantity: z.number().nullable().optional(),
  inventory_count: z.number().nullable().optional(),
  size: z.string().nullable().optional(),
  seo_title: z.string().nullable().optional(),
  seo_description: z.string().nullable().optional(),
  search_keywords: z.array(z.string()).nullable().optional(),
  available_retail: z.boolean().nullable().optional(),
  available_wholesale: z.boolean().nullable().optional(),
  image_url: z.string().nullable().optional(),
  image_urls: z.array(z.string()).optional(),
});

const promotionUpdateSchema = z.object({
  title: z.string().optional(),
  description: z.string().nullable().optional(),
  code: z.string().nullable().optional(),
  discount_percent: z.number().nullable().optional(),
  is_active: z.boolean().nullable().optional(),
});

const articleUpdateSchema = z.object({
  title: z.string().optional(),
  slug: z.string().optional(),
  content: z.string().nullable().optional(),
  excerpt: z.string().nullable().optional(),
  featured_image: z.string().nullable().optional(),
  published: z.boolean().nullable().optional(),
  published_at: z.string().nullable().optional(),
  article_type: z.string().nullable().optional(),
  author_name: z.string().nullable().optional(),
  seo_title: z.string().nullable().optional(),
  seo_description: z.string().nullable().optional(),
  keywords: z.array(z.string()).nullable().optional(),
});

// --- Stats & Overview ---

export const getDashboardStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    // 1. Total Revenue: sum of order totals where the owner has confirmed payment
    // (orders whose payment_status is 'confirmed'). This covers payment_confirmed
    // through delivered and excludes pending/review/rejected/cancelled orders.
    const { data: revenueResult, error: revError } = await context.supabase
      .from("orders")
      .select("total_amount_mmk")
      .eq("payment_status", "confirmed")
      .not("status", "eq", "cancelled");

    if (revError) throw new Error(`Revenue fetch failed: ${revError.message}`);
    const totalRevenue = (revenueResult || []).reduce(
      (sum: number, order) => sum + (Number(order.total_amount_mmk) || 0),
      0,
    );

    // 2. Active Orders: Not delivered, cancelled, or rejected
    const { count: activeOrdersCount, error: activeError } = await context.supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .not("status", "in", "(delivered,cancelled,rejected)");

    if (activeError) throw new Error(`Active orders fetch failed: ${activeError.message}`);

    // 3. Total Products: Head count of all products
    const { count: productsCount, error: prodError } = await context.supabase
      .from("products")
      .select("id", { count: "exact", head: true });

    if (prodError) throw new Error(`Products count fetch failed: ${prodError.message}`);

    // 4. Total Customers: Head count of all profiles
    const { count: customersCount, error: custError } = await context.supabase
      .from("profiles")
      .select("id", { count: "exact", head: true });

    if (custError) throw new Error(`Customer count fetch failed: ${custError.message}`);

    // 5. Inventory Alerts: Low stock and Out of stock
    // Include out-of-stock products in the alert total, using the configured threshold.
    const { data: settingsData, error: settingsError } = await context.supabase
      .from("admin_settings")
      .select("value")
      .eq("key", "low_stock_threshold")
      .maybeSingle();

    if (settingsError)
      throw new Error(`Inventory threshold fetch failed: ${settingsError.message}`);
    const thresholdValue = settingsData?.value;
    const threshold =
      typeof thresholdValue === "number"
        ? thresholdValue
        : typeof thresholdValue === "string"
          ? Number.parseInt(thresholdValue, 10)
          : 5;

    const { count: lowStockCount, error: lowStockError } = await context.supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .or(`stock_quantity.is.null,stock_quantity.lt.${threshold}`);

    if (lowStockError) throw new Error(`Low stock count fetch failed: ${lowStockError.message}`);

    const { count: outOfStockCount, error: outOfStockError } = await context.supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .or("stock_quantity.is.null,stock_quantity.eq.0");

    if (outOfStockError)
      throw new Error(`Out of stock count fetch failed: ${outOfStockError.message}`);

    // 6. Recent Orders: Detailed information for the table
    const { data: recentOrderRows, error: recentError } = await context.supabase
      .from("orders")
      .select(
        `
        id, 
        order_number, 
        status, 
        total_amount_usd, 
        total_amount_mmk, 
        created_at, 
        user_id
      `,
      )
      .order("created_at", { ascending: false })
      .limit(5);

    if (recentError) throw new Error(`Recent orders fetch failed: ${recentError.message}`);

    const recentUserIds = [
      ...new Set(recentOrderRows.map((order) => order.user_id).filter((id) => id !== null)),
    ];
    const { data: recentProfiles, error: recentProfilesError } = recentUserIds.length
      ? await context.supabase.from("profiles").select("id, full_name").in("id", recentUserIds)
      : { data: [], error: null };
    if (recentProfilesError)
      throw new Error(`Recent order customer fetch failed: ${recentProfilesError.message}`);
    const recentProfilesById = new Map(recentProfiles.map((profile) => [profile.id, profile]));
    const recentOrders = recentOrderRows.map((order) => ({
      ...order,
      profiles: order.user_id ? (recentProfilesById.get(order.user_id) ?? null) : null,
    }));

    const { data: pendingPayments, error: pendingPaymentsError } = await context.supabase
      .from("orders")
      .select("id")
      .eq("payment_status", "pending")
      .eq("status", "pending");

    if (pendingPaymentsError)
      throw new Error(`Pending payment count fetch failed: ${pendingPaymentsError.message}`);

    return {
      totalOrders: activeOrdersCount || 0,
      totalRevenue,
      productsCount: productsCount || 0,
      customersCount: customersCount || 0,
      lowStockCount: lowStockCount || 0,
      outOfStockCount: outOfStockCount || 0,
      recentOrders: recentOrders || [],
      pendingPaymentsCount: pendingPayments?.length || 0,
      lowStockThreshold: threshold,
    };
  });

export const deleteArticle = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("articles").delete().eq("id", data.id);

    if (error) throw new Error(error.message);
    return { success: true };
  });

export const deleteCollection = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("collections").delete().eq("id", data.id);

    if (error) throw new Error(error.message);
    return { success: true };
  });

export const deletePromotion = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("promotions").delete().eq("id", data.id);

    if (error) throw new Error(error.message);
    return { success: true };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("products").delete().eq("id", data.id);

    if (error) throw new Error(error.message);
    return { success: true };
  });

export const createBrand = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        name: z.string().min(1),
        slug: z.string().min(1),
        description: z.string().optional(),
        logo_url: z.string().optional(),
        origin: z.string().optional(),
        featured: z.boolean().default(false),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: brand, error } = await context.supabase
      .from("brands")
      .insert({
        name: data.name,
        slug: data.slug,
        description: data.description ?? null,
        logo_url: data.logo_url ?? null,
        origin: data.origin ?? null,
        featured: data.featured,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return brand;
  });

export const updateBrand = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        data: brandUpdateSchema,
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const filteredData: BrandUpdate = {};
    if (data.data.name !== undefined) filteredData.name = data.data.name;
    if (data.data.slug !== undefined) filteredData.slug = data.data.slug;
    if (data.data.description !== undefined) filteredData.description = data.data.description;
    if (data.data.logo_url !== undefined) filteredData.logo_url = data.data.logo_url;
    if (data.data.origin !== undefined) filteredData.origin = data.data.origin;
    if (data.data.featured !== undefined) filteredData.featured = data.data.featured;
    if (data.data.country !== undefined) filteredData.country = data.data.country;
    if (data.data.seo_title !== undefined) filteredData.seo_title = data.data.seo_title;
    if (data.data.seo_description !== undefined)
      filteredData.seo_description = data.data.seo_description;

    const { data: brand, error } = await context.supabase
      .from("brands")
      .update(filteredData)
      .eq("id", data.id)
      .select()
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!brand) throw new Error(`Brand with ID ${data.id} not found.`);
    return brand;
  });

export const createCategory = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        name: z.string().min(1),
        slug: z.string().min(1),
        description: z.string().optional(),
        image_url: z.string().optional(),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: category, error } = await context.supabase
      .from("categories")
      .insert({
        name: data.name,
        slug: data.slug,
        description: data.description ?? null,
        image_url: data.image_url ?? null,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return category;
  });

export const updateCategory = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        data: categoryUpdateSchema,
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const filteredData: CategoryUpdate = {};
    if (data.data.name !== undefined) filteredData.name = data.data.name;
    if (data.data.slug !== undefined) filteredData.slug = data.data.slug;
    if (data.data.description !== undefined) filteredData.description = data.data.description;
    if (data.data.image_url !== undefined) filteredData.image_url = data.data.image_url;
    if (data.data.seo_title !== undefined) filteredData.seo_title = data.data.seo_title;
    if (data.data.seo_description !== undefined)
      filteredData.seo_description = data.data.seo_description;

    const { data: category, error } = await context.supabase
      .from("categories")
      .update(filteredData)
      .eq("id", data.id)
      .select()
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!category) throw new Error(`Category with ID ${data.id} not found.`);
    return category;
  });

// --- Product Management ---

// Replace all images for a product with the given ordered list of URLs.
async function syncProductImages(
  supabase: AppSupabaseClient,
  productId: string,
  urls: string[],
  altText?: string,
) {
  const clean = urls.map((u) => (typeof u === "string" ? u.trim() : "")).filter(Boolean);

  await supabase.from("product_images").delete().eq("product_id", productId);

  if (clean.length > 0) {
    const rows = clean.map((url, index) => ({
      product_id: productId,
      url,
      alt_text: altText || null,
      is_main: index === 0,
      sort_order: index,
      display_order: index,
    }));
    const { error } = await supabase.from("product_images").insert(rows);
    if (error) throw new Error(`Failed to save product images: ${error.message}`);
  }

  // Keep the denormalised products.images array in sync
  await supabase.from("products").update({ images: clean }).eq("id", productId);

  return clean;
}

export const getProductImages = createServerFn({ method: "GET" })
  .validator((data: unknown) => z.object({ productId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: images, error } = await context.supabase
      .from("product_images")
      .select("id, url, alt_text, is_main, sort_order")
      .eq("product_id", data.productId)
      .order("is_main", { ascending: false })
      .order("sort_order", { ascending: true });

    if (error) throw new Error(error.message);
    return images || [];
  });

export const setProductImages = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        productId: z.string().uuid(),
        urls: z.array(z.string()).max(20),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    return await syncProductImages(context.supabase, data.productId, data.urls);
  });

export const createProduct = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        name: z.string().min(1),
        sku: z.string().min(1),
        description: z.string().optional(),
        base_price_usd: z.number().min(0),
        bottle_price_sgd: z.number().min(0).optional(),
        retail_price_usd: z.number().min(0).optional(),
        wholesale_price_usd: z.number().min(0).optional(),
        min_wholesale_qty: z.number().min(1).optional(),
        stock_quantity: z.number().min(0),
        brand_id: z.string().optional(),
        category_id: z.string().optional(),
        featured: z.boolean().default(false),
        is_new_arrival: z.boolean().default(true),
        origin: z.string().optional(),
        volume_ml: z.number().optional(),
        abv: z.number().optional(),
        image_urls: z.array(z.string()).max(20).optional(),
      })
      .parse(data),
  )

  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    // Generate slug if not provided or empty
    const baseSlug = data.name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    // Ensure SKU is unique before inserting (friendly error instead of a raw DB constraint failure)
    const { data: existingSku } = await context.supabase
      .from("products")
      .select("id, name")
      .eq("sku", data.sku)
      .maybeSingle();

    if (existingSku) {
      throw new Error(
        `SKU "${data.sku}" is already used by another product${existingSku.name ? ` (${existingSku.name})` : ""}. Please enter a unique SKU.`,
      );
    }

    // Ensure slug is unique
    let slug = baseSlug || `product-${Date.now()}`;
    const { data: existingSlug } = await context.supabase
      .from("products")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (existingSlug) slug = `${slug}-${Date.now().toString(36)}`;

    // Convert empty strings for UUID fields to null to avoid "invalid input syntax for type uuid"
    const { image_urls } = data;
    const productData: ProductInsert = {
      name: data.name,
      sku: data.sku,
      description: data.description ?? null,
      base_price_usd: data.base_price_usd,
      bottle_price_sgd: data.bottle_price_sgd ?? null,
      wholesale_price_usd: data.wholesale_price_usd ?? null,
      min_wholesale_qty: data.min_wholesale_qty ?? null,
      stock_quantity: data.stock_quantity,
      volume_ml: data.volume_ml ?? null,
      abv: data.abv ?? null,
      origin: data.origin ?? null,
      featured: data.featured,
      is_new_arrival: data.is_new_arrival,
      slug,
      retail_price_usd:
        data.retail_price_usd && data.retail_price_usd > 0
          ? data.retail_price_usd
          : data.base_price_usd,
      brand_id: data.brand_id && data.brand_id.trim() !== "" ? data.brand_id : null,
      category_id: data.category_id && data.category_id.trim() !== "" ? data.category_id : null,
    };

    // Automatic pricing: (product cost x current exchange rate) + 100000 MMK -> stored as USD equivalent
    await applyBottlePricePricing(context.supabase, productData);

    const { data: product, error } = await context.supabase
      .from("products")
      .insert(productData)
      .select()
      .maybeSingle();

    if (error) {
      if (error.code === "23505") {
        if (error.message.includes("sku"))
          throw new Error(`SKU "${data.sku}" already exists. Please use a unique SKU.`);
        if (error.message.includes("slug"))
          throw new Error(
            `A product with a similar name already exists. Please rename it slightly.`,
          );
      }
      throw new Error(error.message);
    }

    // Record initial inventory
    if (product?.id) {
      const { error: invError } = await context.supabase.from("inventory_transactions").insert({
        product_id: product.id,
        quantity: data.stock_quantity,
        type: "adjustment",
        notes: "Initial stock upon creation",
        created_by: context.userId,
      });

      if (invError) console.error("Inventory transaction error:", invError);

      // Save all provided images (first one becomes the main image)
      if (image_urls && image_urls.length > 0) {
        await syncProductImages(context.supabase, product.id, image_urls, data.name);
      }
    }

    return product;
  });

export const updateProduct = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        data: productUpdateSchema,
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    // Normalise incoming images: accept a list (image_urls) or a single legacy image_url
    const { image_urls: imageUrls, image_url: imageUrl, ...productFields } = data.data;
    const incomingImages = imageUrls ?? (imageUrl?.trim() ? [imageUrl.trim()] : null);

    // Convert empty strings for UUID fields to null
    const updatePayload: ProductUpdate = {
      ...(productFields.name === undefined ? {} : { name: productFields.name }),
      ...(productFields.slug === undefined ? {} : { slug: productFields.slug }),
      ...(productFields.description === undefined
        ? {}
        : { description: productFields.description }),
      ...(productFields.brand_id === undefined
        ? {}
        : { brand_id: productFields.brand_id === "" ? null : productFields.brand_id }),
      ...(productFields.category_id === undefined
        ? {}
        : { category_id: productFields.category_id === "" ? null : productFields.category_id }),
      ...(productFields.volume_ml === undefined ? {} : { volume_ml: productFields.volume_ml }),
      ...(productFields.abv === undefined ? {} : { abv: productFields.abv }),
      ...(productFields.origin === undefined ? {} : { origin: productFields.origin }),
      ...(productFields.featured === undefined ? {} : { featured: productFields.featured }),
      ...(productFields.is_featured === undefined
        ? {}
        : { is_featured: productFields.is_featured }),
      ...(productFields.is_new_arrival === undefined
        ? {}
        : { is_new_arrival: productFields.is_new_arrival }),
      ...(productFields.sku === undefined ? {} : { sku: productFields.sku }),
      ...(productFields.base_price_usd === undefined
        ? {}
        : { base_price_usd: productFields.base_price_usd }),
      ...(productFields.bottle_price_sgd === undefined
        ? {}
        : { bottle_price_sgd: productFields.bottle_price_sgd }),
      ...(productFields.final_price_mmk === undefined
        ? {}
        : { final_price_mmk: productFields.final_price_mmk }),
      ...(productFields.retail_price_usd === undefined
        ? {}
        : { retail_price_usd: productFields.retail_price_usd }),
      ...(productFields.wholesale_price_usd === undefined
        ? {}
        : { wholesale_price_usd: productFields.wholesale_price_usd }),
      ...(productFields.min_wholesale_qty === undefined
        ? {}
        : { min_wholesale_qty: productFields.min_wholesale_qty }),
      ...(productFields.stock_quantity === undefined
        ? {}
        : { stock_quantity: productFields.stock_quantity }),
      ...(productFields.inventory_count === undefined
        ? {}
        : { inventory_count: productFields.inventory_count }),
      ...(productFields.size === undefined ? {} : { size: productFields.size }),
      ...(productFields.seo_title === undefined ? {} : { seo_title: productFields.seo_title }),
      ...(productFields.seo_description === undefined
        ? {}
        : { seo_description: productFields.seo_description }),
      ...(productFields.search_keywords === undefined
        ? {}
        : { search_keywords: productFields.search_keywords }),
      ...(productFields.available_retail === undefined
        ? {}
        : { available_retail: productFields.available_retail }),
      ...(productFields.available_wholesale === undefined
        ? {}
        : { available_wholesale: productFields.available_wholesale }),
    };

    // Recalculate the selling price whenever the bottle price is provided/changed
    await applyBottlePricePricing(context.supabase, updatePayload);

    const { data: product, error } = await context.supabase
      .from("products")
      .update(updatePayload)
      .eq("id", data.id)
      .select()
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!product) throw new Error(`Product with ID ${data.id} not found.`);

    // Replace the product's gallery when images were supplied
    if (incomingImages) {
      await syncProductImages(context.supabase, data.id, incomingImages, product.name);
    }

    return product;
  });

// --- Inventory ---

export const getInventoryHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data: transactions, error } = await context.supabase
      .from("inventory_transactions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    const productIds = [...new Set(transactions.map((transaction) => transaction.product_id))];
    const { data: products, error: productsError } = productIds.length
      ? await context.supabase.from("products").select("id, name, sku").in("id", productIds)
      : { data: [], error: null };
    if (productsError) throw new Error(`Inventory product lookup failed: ${productsError.message}`);

    const productsById = new Map(products.map((product) => [product.id, product]));
    return transactions.map((transaction) => ({
      ...transaction,
      product: productsById.get(transaction.product_id) ?? null,
    }));
  });

export const adjustStock = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        productId: z.string(),
        quantity: z.number(),
        type: z.enum(["in", "out", "adjustment"]),
        notes: z.string().optional(),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: product, error: pError } = await context.supabase
      .from("products")
      .select("stock_quantity")
      .eq("id", data.productId)
      .single();

    if (pError || !product) throw new Error("Product not found");

    const currentStock = product.stock_quantity || 0;
    const newStock =
      data.type === "in"
        ? currentStock + data.quantity
        : data.type === "out"
          ? currentStock - data.quantity
          : currentStock + data.quantity;

    if (newStock < 0) throw new Error("Cannot reduce stock below zero");

    await context.supabase
      .from("products")
      .update({ stock_quantity: newStock, inventory_count: newStock })
      .eq("id", data.productId);

    await context.supabase.from("inventory_transactions").insert({
      product_id: data.productId,
      quantity: data.quantity,
      type: data.type,
      notes: data.notes || null,
      created_by: context.userId,
    });

    return { success: true, newStock };
  });

// --- Order Management ---

export const getAdminOrders = createServerFn({ method: "GET" })
  .validator((data: unknown) =>
    z
      .object({
        status: z.enum(orderStatuses).optional(),
        search: z.string().optional(),
      })
      .optional()
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    let query = context.supabase.from("orders").select("*");

    if (data?.status) query = query.eq("status", data.status);
    if (data?.search)
      query = query.or(`order_number.ilike.%${data.search}%,customer_email.ilike.%${data.search}%`);

    const { data: orders, error } = await query.order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    const orderIds = orders.map((order) => order.id);
    const userIds = [...new Set(orders.map((order) => order.user_id).filter((id) => id !== null))];
    const [{ data: profiles, error: profilesError }, { data: history, error: historyError }] =
      await Promise.all([
        userIds.length
          ? context.supabase.from("profiles").select("id, full_name").in("id", userIds)
          : Promise.resolve({ data: [], error: null }),
        orderIds.length
          ? context.supabase
              .from("order_status_history")
              .select("order_id, status, previous_status, notes, created_by, created_at")
              .in("order_id", orderIds)
          : Promise.resolve({ data: [], error: null }),
      ]);
    if (profilesError) throw new Error(`Order customer lookup failed: ${profilesError.message}`);
    if (historyError) throw new Error(`Order status history fetch failed: ${historyError.message}`);

    const profilesById = new Map(profiles.map((profile) => [profile.id, profile]));
    const historyByOrderId = new Map<string, typeof history>();
    for (const entry of history) {
      const entries = historyByOrderId.get(entry.order_id) ?? [];
      entries.push(entry);
      historyByOrderId.set(entry.order_id, entries);
    }

    return orders.map((order) => ({
      ...order,
      profiles: order.user_id ? (profilesById.get(order.user_id) ?? null) : null,
      order_status_history: historyByOrderId.get(order.id) ?? [],
    }));
  });

export const getAdminOrder = createServerFn({ method: "GET" })
  .validator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: order, error: orderError } = await context.supabase
      .from("orders")
      .select("*")
      .eq("id", data.orderId)
      .single();
    if (orderError) throw new Error(orderError.message);

    const [
      { data: items, error: itemsError },
      { data: payments, error: paymentsError },
      { data: history, error: historyError },
      { data: profile, error: profileError },
    ] = await Promise.all([
      context.supabase.from("order_items").select("*").eq("order_id", order.id),
      context.supabase.from("payments").select("*").eq("order_id", order.id),
      context.supabase
        .from("order_status_history")
        .select("status, previous_status, notes, created_by, created_at")
        .eq("order_id", order.id),
      order.user_id
        ? context.supabase
            .from("profiles")
            .select("full_name, phone, email")
            .eq("id", order.user_id)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
    ]);

    if (itemsError) throw new Error(`Order items fetch failed: ${itemsError.message}`);
    if (paymentsError) throw new Error(`Order payments fetch failed: ${paymentsError.message}`);
    if (historyError) throw new Error(`Order status history fetch failed: ${historyError.message}`);
    if (profileError) throw new Error(`Order customer fetch failed: ${profileError.message}`);

    const paymentIds = payments.map((payment) => payment.id);
    const { data: proofs, error: proofsError } = paymentIds.length
      ? await context.supabase.from("payment_proofs").select("*").in("payment_id", paymentIds)
      : { data: [], error: null };
    if (proofsError) throw new Error(`Order payment proof fetch failed: ${proofsError.message}`);

    const proofsByPaymentId = new Map<string, typeof proofs>();
    for (const proof of proofs) {
      const entries = proofsByPaymentId.get(proof.payment_id) ?? [];
      entries.push(proof);
      proofsByPaymentId.set(proof.payment_id, entries);
    }

    return {
      ...order,
      order_items: items,
      profiles: profile,
      payments: payments.map((payment) => ({
        ...payment,
        payment_proofs: proofsByPaymentId.get(payment.id) ?? [],
      })),
      order_status_history: history,
    };
  });

export const updateOrderStatus = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        orderId: z.string(),
        status: z.enum(orderStatuses),
        notes: z.string().optional(),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: order, error: oError } = await context.supabase
      .from("orders")
      .select("status, order_number, customer_email, customer_name, payment_status")
      .eq("id", data.orderId)
      .single();

    if (oError || !order) throw new Error("Order not found");

    // A manual move to payment-confirmed must use the same atomic path as the
    // payment screen so an order can never be confirmed without its receipt.
    if (data.status === "payment_confirmed") {
      const { data: payment, error: paymentError } = await context.supabase
        .from("payments")
        .select("id")
        .eq("order_id", data.orderId)
        .limit(1)
        .maybeSingle();

      if (paymentError) throw new Error(paymentError.message);
      if (!payment) throw new Error("This order has no payment record to confirm");

      const { error: processError } = await context.supabase.rpc("process_order_payment", {
        p_payment_id: payment.id,
        p_status: "confirmed",
        ...(data.notes === undefined ? {} : { p_notes: data.notes }),
      });
      if (processError) throw new Error(processError.message);
    } else {
      const { error: updateError } = await context.supabase
        .from("orders")
        .update({ status: data.status })
        .eq("id", data.orderId);
      if (updateError) throw new Error(updateError.message);

      const { error: historyError } = await context.supabase.from("order_status_history").insert({
        order_id: data.orderId,
        status: data.status,
        previous_status: order.status,
        notes: data.notes || null,
        created_by: context.userId,
      });
      if (historyError) throw new Error(historyError.message);
    }

    if (data.status === "cancelled" || data.status === "rejected") {
      const { data: items } = await context.supabase
        .from("order_items")
        .select("product_id, quantity")
        .eq("order_id", data.orderId);

      if (items) {
        for (const item of items) {
          if (item.product_id) {
            const { data: p } = await context.supabase
              .from("products")
              .select("stock_quantity")
              .eq("id", item.product_id)
              .single();

            if (p) {
              const currentStock = p.stock_quantity || 0;
              await context.supabase
                .from("products")
                .update({
                  stock_quantity: currentStock + item.quantity,
                  inventory_count: currentStock + item.quantity,
                })
                .eq("id", item.product_id);

              await context.supabase.from("inventory_transactions").insert({
                product_id: item.product_id,
                quantity: item.quantity,
                type: "in",
                notes: `Restored from order ${data.status}: ${data.orderId}`,
                created_by: context.userId,
              });
            }
          }
        }
      }
    }

    // Self-heal legacy PAID orders when advancing them beyond confirmation.
    // Fulfilment status is never treated as proof of payment: an order whose
    // payment is not confirmed must not receive a "PAID" receipt.
    if (
      order.payment_status === "confirmed" &&
      ["preparing", "dispatched", "shipping", "delivered", "verified"].includes(data.status)
    ) {
      try {
        const { ensureOrderReceipt } = await import("./receipts.server");
        await ensureOrderReceipt(context.supabase, data.orderId, context.userId);
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : "Receipt generation failed");
      }
    }

    // Notify the customer of the new status (never fails the update)
    if (order.status !== data.status) {
      try {
        if (order.customer_email) {
          const { sendOrderStatusEmail } = await import("./email.server");
          await sendOrderStatusEmail({
            to: order.customer_email,
            customerName: order.customer_name,
            orderNumber: order.order_number,
            status: data.status,
            notes: data.notes ?? null,
          });
        }
      } catch (err) {
        console.error("[email] order status notification failed:", err);
      }
    }

    return { success: true };
  });

// --- Customer Management ---

export const getAdminCustomers = createServerFn({ method: "GET" })
  .validator((data: unknown) =>
    z
      .object({
        page: z.number().int().min(1).max(100000).default(1),
        pageSize: z.number().int().min(1).max(50).default(25),
        search: z.string().max(80).optional(),
      })
      .parse(data ?? {}),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: params, context }) => {
    // Paginated: the customer base can grow to tens of thousands of accounts
    let query = context.supabase
      .from("profiles")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false });

    const term = (params.search || "").replace(/[,()"{}\\]/g, " ").trim();
    if (term) {
      query = query.or(`full_name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`);
    }

    const from = (params.page - 1) * params.pageSize;
    const { data, count, error } = await query.range(from, from + params.pageSize - 1);

    if (error) throw new Error(error.message);

    const ids = (data || []).map((profile) => profile.id);
    const rolesByUser: Record<string, { role: string }[]> = {};
    if (ids.length) {
      const { data: roleRows, error: rolesError } = await context.supabase
        .from("user_roles")
        .select("user_id, role")
        .in("user_id", ids);
      if (rolesError) throw new Error(`Customer roles fetch failed: ${rolesError.message}`);
      for (const r of roleRows || []) {
        (rolesByUser[r.user_id] ||= []).push({ role: r.role });
      }
    }

    const { data: customerOrders, error: ordersError } = ids.length
      ? await context.supabase
          .from("orders")
          .select("user_id, total_amount_mmk, status")
          .in("user_id", ids)
      : { data: [], error: null };
    if (ordersError) throw new Error(`Customer order totals fetch failed: ${ordersError.message}`);

    const ordersByUser = new Map<string, typeof customerOrders>();
    for (const order of customerOrders) {
      if (!order.user_id) continue;
      const orders = ordersByUser.get(order.user_id) ?? [];
      orders.push(order);
      ordersByUser.set(order.user_id, orders);
    }

    const customers = (data || []).map((profile) => {
      const orders = ordersByUser.get(profile.id) ?? [];
      const totalSpent = orders.reduce(
        (sum, order) =>
          order.status === "delivered" || order.status === "payment_confirmed"
            ? sum + (Number(order.total_amount_mmk) || 0)
            : sum,
        0,
      );

      return {
        ...profile,
        user_roles: rolesByUser[profile.id] || [],
        total_orders: orders.length,
        total_spent: totalSpent,
      };
    });

    return { customers, total: count || 0 };
  });

// --- Promotions Management ---

export const getAdminPromotions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("promotions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  });

export const createPromotion = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        title: z.string().min(1),
        description: z.string().optional(),
        code: z.string().nullable().optional(),
        discount_percent: z.number().nullable().optional(),
        is_active: z.boolean().default(true),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: promotion, error } = await context.supabase
      .from("promotions")
      .insert({
        title: data.title,
        description: data.description ?? null,
        code: data.code ?? null,
        discount_percent: data.discount_percent ?? null,
        is_active: data.is_active,
        active: data.is_active,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return promotion;
  });

export const updatePromotion = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        id: z.string(),
        data: promotionUpdateSchema,
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const update: PromotionUpdate = {
      ...(data.data.title === undefined ? {} : { title: data.data.title }),
      ...(data.data.description === undefined ? {} : { description: data.data.description }),
      ...(data.data.code === undefined ? {} : { code: data.data.code }),
      ...(data.data.discount_percent === undefined
        ? {}
        : { discount_percent: data.data.discount_percent }),
      ...(data.data.is_active === undefined
        ? {}
        : { is_active: data.data.is_active, active: data.data.is_active }),
    };
    const { data: promotion, error } = await context.supabase
      .from("promotions")
      .update(update)
      .eq("id", data.id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return promotion;
  });

// --- Collections Management ---

export const createCollection = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        name: z.string().min(1),
        slug: z.string().min(1),
        description: z.string().optional(),
        image_url: z.string().optional(),
        is_published: z.boolean().default(false),
        type: z.string().default("custom"),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: collection, error } = await context.supabase
      .from("collections")
      .insert({
        name: data.name,
        slug: data.slug,
        description: data.description ?? null,
        image_url: data.image_url ?? null,
        is_published: data.is_published,
        type: data.type,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return collection;
  });

export const updateCollectionProducts = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        collectionId: z.string(),
        productIds: z.array(z.string()),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    // Delete existing
    await context.supabase
      .from("collection_products")
      .delete()
      .eq("collection_id", data.collectionId);

    // Insert new
    if (data.productIds.length > 0) {
      const inserts = data.productIds.map((pid, index) => ({
        collection_id: data.collectionId,
        product_id: pid,
        sort_order: index,
      }));

      const { error } = await context.supabase.from("collection_products").insert(inserts);

      if (error) throw new Error(error.message);
    }

    return { success: true };
  });

// --- Articles Management ---

export const getAdminArticles = createServerFn({ method: "GET" })
  .validator((data: unknown) =>
    z
      .object({
        limit: z.number().int().positive().max(100).optional().default(50),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: articles, error } = await context.supabase
      .from("articles")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(data.limit);

    if (error) throw new Error(error.message);
    return articles || [];
  });

export const createArticle = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        title: z.string().min(1),
        slug: z.string().min(1),
        content: z.string().optional(),
        excerpt: z.string().optional(),
        featured_image: z.string().optional(),
        published: z.boolean().default(false),
        article_type: z.string().default("general"),
        author_name: z.string().optional(),
        seo_title: z.string().optional(),
        seo_description: z.string().optional(),
        keywords: z.array(z.string()).optional(),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: article, error } = await context.supabase
      .from("articles")
      .insert({
        title: data.title,
        slug: data.slug,
        content: data.content ?? null,
        excerpt: data.excerpt ?? null,
        featured_image: data.featured_image ?? null,
        published: data.published,
        article_type: data.article_type,
        author_name: data.author_name ?? null,
        seo_title: data.seo_title ?? null,
        seo_description: data.seo_description ?? null,
        keywords: data.keywords ?? null,
        published_at: data.published ? new Date().toISOString() : null,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return article;
  });

export const updateArticle = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        id: z.string(),
        data: articleUpdateSchema,
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const updateData: ArticleUpdate = {
      ...(data.data.title === undefined ? {} : { title: data.data.title }),
      ...(data.data.slug === undefined ? {} : { slug: data.data.slug }),
      ...(data.data.content === undefined ? {} : { content: data.data.content }),
      ...(data.data.excerpt === undefined ? {} : { excerpt: data.data.excerpt }),
      ...(data.data.featured_image === undefined
        ? {}
        : { featured_image: data.data.featured_image }),
      ...(data.data.published === undefined ? {} : { published: data.data.published }),
      ...(data.data.published_at === undefined
        ? data.data.published
          ? { published_at: new Date().toISOString() }
          : {}
        : { published_at: data.data.published_at }),
      ...(data.data.article_type === undefined ? {} : { article_type: data.data.article_type }),
      ...(data.data.author_name === undefined ? {} : { author_name: data.data.author_name }),
      ...(data.data.seo_title === undefined ? {} : { seo_title: data.data.seo_title }),
      ...(data.data.seo_description === undefined
        ? {}
        : { seo_description: data.data.seo_description }),
      ...(data.data.keywords === undefined ? {} : { keywords: data.data.keywords }),
    };

    const { data: article, error } = await context.supabase
      .from("articles")
      .update(updateData)
      .eq("id", data.id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return article;
  });

export const deleteBrand = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { count } = await context.supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("brand_id", data.id);

    if (count && count > 0) {
      throw new Error(
        `This brand is used by ${count} product${count > 1 ? "s" : ""}. Reassign those products to another brand before deleting it.`,
      );
    }

    const { error } = await context.supabase.from("brands").delete().eq("id", data.id);

    if (error) throw new Error(error.message);
    return { success: true };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { count } = await context.supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", data.id);

    if (count && count > 0) {
      throw new Error(
        `This category is used by ${count} product${count > 1 ? "s" : ""}. Reassign those products to another category before deleting it.`,
      );
    }

    const { error } = await context.supabase.from("categories").delete().eq("id", data.id);

    if (error) throw new Error(error.message);
    return { success: true };
  });

// --- Order deletion (admin) ---

export const deleteOrder = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input }) => {
    const { purgeOrders } = await import("./orders-admin.server");
    await purgeOrders([input.orderId]);
    return { success: true };
  });

export const deleteAllOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async () => {
    const { purgeOrders, listAllOrderIds } = await import("./orders-admin.server");
    const deleted = await purgeOrders(await listAllOrderIds());
    return { success: true, deleted };
  });

export const getAdminCollections = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("collections")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  });
