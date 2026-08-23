import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { calculateAndValidateItem } from "./commerce.server";
import { getCurrentExchangeRate } from "./commerce.server";

export const getAddresses = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("addresses")
      .select("*")
      .eq("user_id", context.userId)
      .order("is_default", { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  });

export const createOrder = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    addressId: z.string(),
    paymentMethod: z.enum(["kbz_pay", "bank_transfer"]),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
  }).parse)
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { data: userProfile } = await context.supabase
      .from("profiles")
      .select("*")
      .eq("id", context.userId)
      .single();

    const { data: address } = await context.supabase
      .from("addresses")
      .select("*")
      .eq("id", data.addressId)
      .eq("user_id", context.userId)
      .single();

    if (!address) throw new Error("Delivery address not found");

    // 1. Fetch Cart
    const { data: cart } = await context.supabase
      .from("carts")
      .select("id, cart_items(id, product_id, quantity, purchasing_mode, product:products(*))")
      .eq("user_id", context.userId)
      .single();

    if (!cart || !cart.cart_items.length) throw new Error("Cart is empty");

    // 2. Validate Items & Calculate Totals
    const rate = await getCurrentExchangeRate();
    let totalUsd = 0;
    const validatedItems = [];

    for (const item of cart.cart_items) {
      const pricing = await calculateAndValidateItem(item.product_id, item.purchasing_mode as any, item.quantity);
      validatedItems.push({ ...pricing, ...item });
      totalUsd += pricing.subtotal;
    }

    // 3. Create Order
    const orderNumber = `ORD-${Date.now()}`;
    const { data: order, error: orderError } = await context.supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_name: userProfile?.full_name || "Guest",
        customer_phone: address.phone || "000",
        customer_email: context.claims.email || null,
        delivery_address: address.address_line1,
        delivery_city: address.city,
        delivery_notes: null,
        total_amount_usd: totalUsd,
        total_amount_mmk: totalUsd * rate,
        usd_mmk_rate: rate,
        payment_method: data.paymentMethod,
        status: "pending",
        payment_status: "pending",
        latitude: data.latitude || null,
        longitude: data.longitude || null,
        user_id: context.userId
      } as any)
      .select()
      .single();

    if (orderError) throw new Error("Failed to create order: " + orderError.message);

    // 4. Record Initial History
    await context.supabase.from("order_status_history").insert({
      order_id: order.id,
      status: "pending",
      notes: "Order placed by customer",
      created_by: context.userId
    } as any);

    // 5. Create Order Items & Update Inventory
    for (const item of validatedItems) {
      await context.supabase.from("order_items").insert({
        order_id: order.id,
        product_id: item.product_id,
        product_name: item.name,
        sku: item.sku,
        brand_name: item.brandName,
        quantity: item.quantity,
        purchasing_mode: item.mode,
        unit_price_usd: item.unitPrice,
        total_price_usd: item.subtotal,
        currency: "USD",
        exchange_rate: rate,
        mmk_equivalent: item.subtotal * rate,
      });

      // Update Inventory with safe decrement
      const { data: p } = await context.supabase
        .from("products")
        .select("stock_quantity")
        .eq("id", item.product_id)
        .single();
      
      const newStock = Math.max(0, (p?.stock_quantity || 0) - item.quantity);
      
      await context.supabase.from("products").update({
        stock_quantity: newStock,
        inventory_count: newStock
      } as any).eq("id", item.product_id);

      // Record inventory transaction
      await context.supabase.from("inventory_transactions").insert({
        product_id: item.product_id,
        quantity: item.quantity,
        type: "out",
        previous_quantity: p?.stock_quantity || 0,
        notes: `Order ${orderNumber}`,
        created_by: context.userId
      } as any);
    }

    // 6. Clear Cart
    await context.supabase.from("cart_items").delete().eq("cart_id", cart.id);

    return { orderId: order.id, orderNumber, id: order.id };
  });
