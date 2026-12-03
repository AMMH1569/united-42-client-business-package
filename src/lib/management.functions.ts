import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";
import { Database } from "@/integrations/supabase/types";
import { applyBottlePricePricing } from "./pricing.server";

// --- Stats & Overview ---

export const getDashboardStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    // 1. Total Revenue: sum of order totals where the owner has confirmed payment
    // (orders whose payment_status is 'confirmed'). This covers payment_confirmed
    // through delivered and excludes pending/review/rejected/cancelled orders.
    const { data: revenueResult, error: revError } = await context.supabase
      .from("orders")
      .select("total_amount_usd")
      .eq("payment_status", "confirmed")
      .not("status", "eq", "cancelled");
    
    if (revError) console.error("Revenue fetch error:", revError);
    const totalRevenue = revenueResult?.reduce((sum: number, order: any) => sum + (Number(order.total_amount_usd) || 0), 0) || 0;

    // 2. Active Orders: Not delivered, cancelled, or rejected
    const { count: activeOrdersCount, error: activeError } = await context.supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .not("status", "in", "(delivered,cancelled,rejected)");
    
    if (activeError) console.error("Active orders fetch error:", activeError);

    // 3. Total Products: Head count of all products
    const { count: productsCount, error: prodError } = await context.supabase
      .from("products")
      .select("id", { count: "exact", head: true });
      
    if (prodError) console.error("Products count fetch error:", prodError);

    // 4. Total Customers: Head count of all profiles
    const { count: customersCount, error: custError } = await context.supabase
      .from("profiles")
      .select("id", { count: "exact", head: true });
    
    if (custError) console.error("Customers count fetch error:", custError);
    
    // 5. Inventory Alerts: Low stock and Out of stock
    // Fetch low stock threshold from settings or default to 10
    const { data: settingsData } = await context.supabase
      .from("admin_settings" as any)
      .select("value")
      .eq("key", "low_stock_threshold")
      .maybeSingle();
    
    const threshold = settingsData?.value ? parseInt(settingsData.value) : 10;
    
    const { count: lowStockCount } = await context.supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .lt("stock_quantity", threshold)
      .gt("stock_quantity", 0);
      
    const { count: outOfStockCount } = await context.supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("stock_quantity", 0);
    
    // 6. Recent Orders: Detailed information for the table
    const { data: recentOrders, error: recentError } = await context.supabase
      .from("orders")
      .select(`
        id, 
        order_number, 
        status, 
        total_amount_usd, 
        total_amount_mmk, 
        created_at, 
        profiles(full_name)
      `)
      .order("created_at", { ascending: false })
      .limit(5);

    if (recentError) console.error("Recent orders fetch error:", recentError);

    const { data: pendingPayments } = await context.supabase.from("orders")
      .select("id")
      .eq("payment_status", "pending");

    return {
      totalOrders: activeOrdersCount || 0,
      totalRevenue,
      productsCount: productsCount || 0,
      customersCount: customersCount || 0,
      lowStockCount: lowStockCount || 0,
      outOfStockCount: outOfStockCount || 0,
      recentOrders: recentOrders || [],
      pendingPaymentsCount: pendingPayments?.length || 0,
      lowStockThreshold: threshold
    };
  });

export const deleteArticle = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("articles")
      .delete()
      .eq("id", data.id);

    if (error) throw new Error(error.message);
    return { success: true };
  });

export const deleteCollection = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("collections")
      .delete()
      .eq("id", data.id);

    if (error) throw new Error(error.message);
    return { success: true };
  });

export const deletePromotion = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("promotions")
      .delete()
      .eq("id", data.id);

    if (error) throw new Error(error.message);
    return { success: true };
  });


export const deleteProduct = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("products")
      .delete()
      .eq("id", data.id);

    if (error) throw new Error(error.message);
    return { success: true };
  });

export const createBrand = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({
    name: z.string().min(1),
    slug: z.string().min(1),
    description: z.string().optional(),
    logo_url: z.string().optional(),
    origin: z.string().optional(),
    featured: z.boolean().default(false),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: brand, error } = await context.supabase
      .from("brands")
      .insert(data as any)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return brand;
  });

export const updateBrand = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({
    id: z.string().uuid(),
    data: z.record(z.any()),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    // Only allow valid columns to avoid PostgREST 400 errors
    const validColumns = ['name', 'slug', 'description', 'logo_url', 'origin', 'featured', 'country', 'seo_title', 'seo_description'];
    const filteredData: Record<string, any> = {};
    
    Object.keys(data.data).forEach(key => {
      if (validColumns.includes(key)) {
        filteredData[key] = data.data[key];
      }
    });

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
  .validator((data: any) => z.object({
    name: z.string().min(1),
    slug: z.string().min(1),
    description: z.string().optional(),
    image_url: z.string().optional(),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: category, error } = await context.supabase
      .from("categories")
      .insert(data as any)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return category;
  });

export const updateCategory = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({
    id: z.string().uuid(),
    data: z.record(z.any()),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    // Only allow valid columns to avoid PostgREST 400 errors
    const validColumns = ['name', 'slug', 'description', 'image_url', 'seo_title', 'seo_description'];
    const filteredData: Record<string, any> = {};
    
    Object.keys(data.data).forEach(key => {
      if (validColumns.includes(key)) {
        filteredData[key] = data.data[key];
      }
    });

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
async function syncProductImages(supabase: any, productId: string, urls: string[], altText?: string) {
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
  .validator((data: any) => z.object({ productId: z.string().uuid() }).parse(data))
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
  .validator((data: any) => z.object({
    productId: z.string().uuid(),
    urls: z.array(z.string()).max(20),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    return await syncProductImages(context.supabase, data.productId, data.urls);
  });

export const createProduct = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({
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
  }).parse(data))

  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    // Generate slug if not provided or empty
    const baseSlug = data.name.toLowerCase().trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    // Ensure SKU is unique before inserting (friendly error instead of a raw DB constraint failure)
    const { data: existingSku } = await context.supabase
      .from("products")
      .select("id, name")
      .eq("sku", data.sku)
      .maybeSingle();

    if (existingSku) {
      throw new Error(`SKU "${data.sku}" is already used by another product${(existingSku as any).name ? ` (${(existingSku as any).name})` : ""}. Please enter a unique SKU.`);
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
    const { image_urls, ...rest } = data as any;
    const productData = {
      ...rest,
      slug,
      retail_price_usd: rest.retail_price_usd && rest.retail_price_usd > 0 ? rest.retail_price_usd : data.base_price_usd,
      brand_id: data.brand_id && data.brand_id.trim() !== "" ? data.brand_id : null,
      category_id: data.category_id && data.category_id.trim() !== "" ? data.category_id : null,
    };

    // Automatic pricing: (product cost x current exchange rate) + 100000 MMK -> stored as USD equivalent
    await applyBottlePricePricing(context.supabase, productData);


    const { data: product, error } = await context.supabase
      .from("products")
      .insert(productData as any)
      .select()
      .maybeSingle();


    if (error) {
      if ((error as any).code === "23505") {
        if (error.message.includes("sku")) throw new Error(`SKU "${data.sku}" already exists. Please use a unique SKU.`);
        if (error.message.includes("slug")) throw new Error(`A product with a similar name already exists. Please rename it slightly.`);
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
        created_by: context.userId
      } as any);
      
      if (invError) console.error("Inventory transaction error:", invError);

      // Save all provided images (first one becomes the main image)
      if (Array.isArray(image_urls) && image_urls.length > 0) {
        await syncProductImages(context.supabase, product.id, image_urls, data.name);
      }
    }

    return product;
  });


export const updateProduct = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({
    id: z.string().uuid(),
    data: z.record(z.any()),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    // Only allow valid columns to avoid PostgREST 400 errors
    const validColumns = [
      'name', 'slug', 'description', 'brand_id', 'category_id', 'volume_ml', 
      'abv', 'origin', 'featured', 'is_featured', 'is_new_arrival', 'sku', 
      'base_price_usd', 'bottle_price_sgd', 'final_price_mmk', 'retail_price_usd', 'wholesale_price_usd', 
      'min_wholesale_qty', 'stock_quantity', 'inventory_count', 'size',
      'seo_title', 'seo_description', 'search_keywords', 'available_retail', 'available_wholesale'
    ];
    
    const filteredData: Record<string, any> = {};
    Object.keys(data.data).forEach(key => {
      if (validColumns.includes(key)) {
        filteredData[key] = data.data[key];
      }
    });

    // Normalise incoming images: accept a list (image_urls) or a single legacy image_url
    const incomingImages: string[] | null = Array.isArray(data.data['image_urls'])
      ? (data.data['image_urls'] as any[]).map((u) => String(u || "").trim()).filter(Boolean)
      : (typeof data.data['image_url'] === "string" && data.data['image_url'].trim() !== ""
        ? [data.data['image_url'].trim()]
        : null);

    // Convert empty strings for UUID fields to null
    const updatePayload = { ...filteredData };
    if (updatePayload['brand_id'] === "") updatePayload['brand_id'] = null;
    if (updatePayload['category_id'] === "") updatePayload['category_id'] = null;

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
      await syncProductImages(context.supabase, data.id, incomingImages, (product as any).name);
    }


    return product;
  });

// --- Inventory ---

export const getInventoryHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("inventory_transactions")
      .select("*, product:products(name, sku), profiles(full_name)")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  });

export const adjustStock = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({
    productId: z.string(),
    quantity: z.number(),
    type: z.enum(["in", "out", "adjustment"]),
    notes: z.string().optional(),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: product, error: pError } = await context.supabase
      .from("products")
      .select("stock_quantity")
      .eq("id", data.productId)
      .single();

    if (pError || !product) throw new Error("Product not found");

    const currentStock = product.stock_quantity || 0;
    const newStock = data.type === "in" ? currentStock + data.quantity : 
                     data.type === "out" ? currentStock - data.quantity : 
                     currentStock + data.quantity;

    if (newStock < 0) throw new Error("Cannot reduce stock below zero");

    await context.supabase
      .from("products")
      .update({ stock_quantity: newStock, inventory_count: newStock } as any)
      .eq("id", data.productId);

    await context.supabase.from("inventory_transactions").insert({
      product_id: data.productId,
      quantity: data.quantity,
      type: data.type,
      previous_quantity: currentStock,
      notes: data.notes || null,
      created_by: context.userId
    } as any);

    return { success: true, newStock };
  });

// --- Order Management ---

export const getAdminOrders = createServerFn({ method: "GET" })
  .validator((data: any) => z.object({
    status: z.string().optional(),
    search: z.string().optional(),
  }).optional().parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    let query = context.supabase.from("orders").select("*, order_items(*), profiles(full_name, phone, email), payments(*, payment_proofs(*)), order_status_history(status, previous_status, notes, created_by, created_at)");
    
    if (data?.status) query = query.eq("status", data.status);
    if (data?.search) query = query.or(`order_number.ilike.%${data.search}%,customer_email.ilike.%${data.search}%`);
    
    const { data: orders, error } = await query.order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return orders || [];
  });

export const getAdminOrder = createServerFn({ method: "GET" })
  .validator((data: any) => z.object({ orderId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: order, error } = await context.supabase
      .from("orders")
      .select("*, order_items(*), profiles(full_name, phone, email), payments(*, payment_proofs(*)), order_status_history(status, previous_status, notes, created_by, created_at)")
      .eq("id", data.orderId)
      .single();

    if (error) throw new Error(error.message);
    return order;
  });

export const updateOrderStatus = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({
    orderId: z.string(),
    status: z.string(),
    notes: z.string().optional(),
  }).parse(data))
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
        p_notes: data.notes,
      });
      if (processError) throw new Error(processError.message);
    } else {
      const { error: updateError } = await context.supabase
        .from("orders")
        .update({ status: data.status as any } as any)
        .eq("id", data.orderId);
      if (updateError) throw new Error(updateError.message);

      const { error: historyError } = await context.supabase.from("order_status_history").insert({
        order_id: data.orderId,
        status: data.status as any,
        previous_status: order.status as any,
        notes: data.notes || null,
        created_by: context.userId
      } as any);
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
                .update({ stock_quantity: currentStock + item.quantity, inventory_count: currentStock + item.quantity } as any)
                .eq("id", item.product_id);
              
              await context.supabase.from("inventory_transactions").insert({
                product_id: item.product_id,
                quantity: item.quantity,
                type: "in",
                previous_quantity: currentStock,
                notes: `Restored from order ${data.status}: ${data.orderId}`,
                created_by: context.userId
              } as any);
            }
          }
        }
      }
    }

    // Self-heal legacy PAID orders when advancing them beyond confirmation.
    // Fulfilment status is never treated as proof of payment: an order whose
    // payment is not confirmed must not receive a "PAID" receipt.
    if (
      (order as any).payment_status === "confirmed" &&
      ["preparing", "dispatched", "shipping", "delivered", "verified"].includes(data.status)
    ) {
      try {
        const { ensureOrderReceipt } = await import("./receipts.server");
        await ensureOrderReceipt(context.supabase as any, data.orderId, context.userId);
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
  .validator((data: any) =>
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
      .select(
        `
        *,
        orders(total_amount_usd, status)
      `,
        { count: "exact" },
      )
      .order("created_at", { ascending: false });

    const term = (params.search || "").replace(/[,()"{}\\]/g, " ").trim();
    if (term) {
      query = query.or(
        `full_name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`,
      );
    }

    const from = (params.page - 1) * params.pageSize;
    const { data, count, error } = await query.range(from, from + params.pageSize - 1);

    if (error) throw new Error(error.message);

    // user_roles references auth.users (not profiles), so PostgREST cannot embed it.
    const ids = (data || []).map((p: any) => p.id);
    const rolesByUser: Record<string, { role: string }[]> = {};
    if (ids.length) {
      const { data: roleRows } = await context.supabase
        .from("user_roles")
        .select("user_id, role")
        .in("user_id", ids);
      for (const r of roleRows || []) {
        (rolesByUser[r.user_id] ||= []).push({ role: r.role });
      }
    }

    const customers = (data || []).map((profile: any) => {
      const orders = profile.orders || [];
      const confirmedOrders = orders.filter((o: any) => o.status === 'delivered' || o.status === 'payment_confirmed');
      const totalSpent = confirmedOrders.reduce((sum: number, o: any) => sum + (o.total_amount_usd || 0), 0);

      return {
        ...profile,
        user_roles: rolesByUser[profile.id] || [],
        total_orders: orders.length,
        total_spent: totalSpent
      };
    });

    return { customers, total: count || 0 };

  });


// --- Promotions Management ---

export const createPromotion = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    image_url: z.string().optional(),
    link_url: z.string().optional(),
    starts_at: z.string().optional(),
    expires_at: z.string().optional(),
    active: z.boolean().default(true),
    discount_config: z.record(z.any()).optional(),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: promotion, error } = await context.supabase
      .from("promotions" as any)
      .insert(data as any)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return promotion;
  });

export const updatePromotion = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({
    id: z.string(),
    data: z.record(z.any()),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: promotion, error } = await context.supabase
      .from("promotions" as any)
      .update(data.data as any)
      .eq("id", data.id)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return promotion;
  });

// --- Collections Management ---

export const createCollection = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({
    name: z.string().min(1),
    slug: z.string().min(1),
    description: z.string().optional(),
    image_url: z.string().optional(),
    is_published: z.boolean().default(false),
    type: z.string().default('custom'),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: collection, error } = await context.supabase
      .from("collections" as any)
      .insert(data as any)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return collection;
  });

export const updateCollectionProducts = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({
    collectionId: z.string(),
    productIds: z.array(z.string()),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    // Delete existing
    await context.supabase
      .from("collection_products" as any)
      .delete()
      .eq("collection_id", data.collectionId);
    
    // Insert new
    if (data.productIds.length > 0) {
      const inserts = data.productIds.map((pid, index) => ({
        collection_id: data.collectionId,
        product_id: pid,
        sort_order: index
      }));
      
      const { error } = await context.supabase
        .from("collection_products" as any)
        .insert(inserts as any);
      
      if (error) throw new Error(error.message);
    }
    
    return { success: true };
  });

// --- Articles Management ---

export const getAdminArticles = createServerFn({ method: "GET" })
  .validator((data: any) => z.object({
    limit: z.number().int().positive().max(100).optional().default(50),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: articles, error } = await context.supabase
      .from("articles" as any)
      .select("*")
      .order("created_at", { ascending: false })
      .limit(data.limit);

    if (error) throw new Error(error.message);
    return articles || [];
  });

export const createArticle = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({
    title: z.string().min(1),
    slug: z.string().min(1),
    content: z.string().optional(),
    excerpt: z.string().optional(),
    featured_image: z.string().optional(),
    published: z.boolean().default(false),
    article_type: z.string().default('general'),
    author_name: z.string().optional(),
    seo_title: z.string().optional(),
    seo_description: z.string().optional(),
    keywords: z.array(z.string()).optional(),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { data: article, error } = await context.supabase
      .from("articles" as any)
      .insert({
        ...data,
        published_at: data.published ? new Date().toISOString() : null
      } as any)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return article;
  });

export const updateArticle = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({
    id: z.string(),
    data: z.record(z.any()),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const updateData = { ...data.data };
    if (updateData["published"] && !updateData["published_at"]) {
      updateData["published_at"] = new Date().toISOString();
    }

    const { data: article, error } = await context.supabase
      .from("articles" as any)
      .update(updateData as any)
      .eq("id", data.id)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return article;
  });

export const deleteBrand = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { count } = await context.supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("brand_id", data.id);

    if (count && count > 0) {
      throw new Error(
        `This brand is used by ${count} product${count > 1 ? "s" : ""}. Reassign those products to another brand before deleting it.`
      );
    }

    const { error } = await context.supabase
      .from("brands")
      .delete()
      .eq("id", data.id);

    if (error) throw new Error(error.message);
    return { success: true };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data, context }) => {
    const { count } = await context.supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", data.id);

    if (count && count > 0) {
      throw new Error(
        `This category is used by ${count} product${count > 1 ? "s" : ""}. Reassign those products to another category before deleting it.`
      );
    }

    const { error } = await context.supabase
      .from("categories")
      .delete()
      .eq("id", data.id);

    if (error) throw new Error(error.message);
    return { success: true };
  });


// --- Order deletion (admin) ---

export const deleteOrder = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({ orderId: z.string().uuid() }).parse(data))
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
      .from("collections" as any)
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []) as any[];
  });
