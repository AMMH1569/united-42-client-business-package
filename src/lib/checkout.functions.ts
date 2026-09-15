import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { calculateAndValidateItem } from "./commerce.server";
import { resolveMmk } from "./pricing";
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
  .validator(z.object({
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
    let totalMmk = 0;
    const validatedItems = [];

    for (const item of cart.cart_items) {
      const pricing = await calculateAndValidateItem(item.product_id, item.purchasing_mode as any, item.quantity);
      // Formula-priced products charge their snapshot MMK price; others convert at the live rate.
      const subtotalMmk = resolveMmk(pricing.finalPriceMmk, pricing.subtotal, rate, pricing.quantity);
      validatedItems.push({ ...pricing, ...item, subtotalMmk });
      totalUsd += pricing.subtotal;
      totalMmk += subtotalMmk;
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
        total_amount_mmk: totalMmk,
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

    // 4. Create Order Items and prepare for stock processing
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
        mmk_equivalent: (item as any).subtotalMmk,
      } as any);
    }

    // 5. Process Inventory Atomically via RPC (privileged; not callable by clients)
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: stockError } = await (supabaseAdmin.rpc as any)('process_order_inventory', {
      p_order_id: order.id,
      p_user_id: context.userId
    });


    if (stockError) {
      // If stock fails, we should ideally mark order as cancelled or use a DB transaction
      // For now, we update the status to cancelled since order was already inserted
      await context.supabase.from("orders").update({ status: 'cancelled' } as any).eq('id', order.id);
      throw new Error("Stock validation failed: " + stockError.message);
    }

    // 6. Record Initial History (privileged — customers cannot write order_status_history directly)
    await supabaseAdmin.from("order_status_history").insert({
      order_id: order.id,
      status: "pending",
      notes: "Order placed by customer and inventory reserved",
      created_by: context.userId
    } as any);



    // 6. Clear Cart
    await context.supabase.from("cart_items").delete().eq("cart_id", cart.id);

    // 7. Order confirmation email (never fails the order)
    try {
      const recipient = context.claims.email as string | undefined;
      if (recipient) {
        const { sendOrderConfirmationEmail } = await import("./email.server");
        await sendOrderConfirmationEmail({
          to: recipient,
          customerName: userProfile?.full_name ?? null,
          orderNumber,
          orderId: order.id,
          totalUsd: totalUsd,
          totalMmk: totalMmk,
          paymentMethod: data.paymentMethod === "kbz_pay" ? "KBZ Pay" : "Bank Transfer",
          items: validatedItems.map((i: any) => ({
            product_name: i.name,
            quantity: i.quantity,
            total_price_usd: i.subtotal,
          })),
        });
      }
    } catch (err) {
      console.error("[email] order confirmation failed:", err);
    }

    return { orderId: order.id, orderNumber, id: order.id };
  });

