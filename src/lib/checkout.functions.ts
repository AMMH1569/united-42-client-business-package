import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { calculateAndValidateItem } from "./commerce.server";
import { getCurrentExchangeRate } from "./commerce.server";

const addressSchema = z.object({
  full_name: z.string(),
  phone: z.string(),
  city: z.string(),
  address_line1: z.string(),
  address_line2: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export const getAddresses = createServerFn({ method: "GET" }).handler(async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false });

  return data || [];
});

export const createOrder = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    addressId: z.string(),
    paymentMethod: z.enum(["kbz_pay", "bank_transfer"]),
  }).parse)
  .handler(async ({ data }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Unauthorized");

    // 1. Fetch Cart
    const { data: cart } = await supabase
      .from("carts")
      .select("id, cart_items(id, product_id, quantity, purchasing_mode, product:products(*))")
      .eq("user_id", user.id)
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
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_name: (user.user_metadata as any)?.full_name || "Guest",
        customer_phone: "000",
        customer_email: user.email || null,
        delivery_address: "Selected Address",
        delivery_city: "Selected City",
        total_amount_usd: totalUsd,
        total_amount_mmk: totalUsd * rate,
        usd_mmk_rate: rate,
        payment_method: data.paymentMethod,
        status: "placed",
      })
      .select()
      .single();

    if (orderError) throw new Error("Failed to create order");

    // 4. Create Order Items & Update Inventory
    for (const item of validatedItems) {
      await supabase.from("order_items").insert({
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

      // Update Inventory
      await supabase.from("products").update({
        inventory_count: (item.inventoryCount || 0) - item.quantity
      }).eq("id", item.product_id);
    }

    // 5. Clear Cart
    await supabase.from("cart_items").delete().eq("cart_id", cart.id);

    return { orderId: order.id, orderNumber, id: order.id }; // Added 'id' for compatibility with success route param if needed
  });
