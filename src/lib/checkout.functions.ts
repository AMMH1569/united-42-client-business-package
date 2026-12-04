import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { calculateAndValidateItem, type PricingResult, type PurchaseMode } from "./commerce.server";
import { resolveMmk } from "./pricing";
import { getCurrentExchangeRate } from "./commerce.server";
import { isBankTransferDetails, isPaymentMethodConfigured } from "./payment-settings";

function isPurchaseMode(value: string | null): value is PurchaseMode {
  return value === "retail" || value === "wholesale";
}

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
  .validator(
    z.object({
      addressId: z.string(),
      paymentMethod: z.enum(["kbz_pay", "bank_transfer"]),
      latitude: z.number().optional(),
      longitude: z.number().optional(),
    }).parse,
  )
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: kbz, error: kbzError }, { data: bankRow, error: bankError }] = await Promise.all(
      [
        supabaseAdmin.from("kbz_pay_settings").select("*").eq("is_active", true).maybeSingle(),
        supabaseAdmin
          .from("admin_settings")
          .select("value")
          .eq("key", "bank_transfer")
          .maybeSingle(),
      ],
    );

    if (kbzError) throw new Error(kbzError.message);
    if (bankError) throw new Error(bankError.message);

    const { data: userProfile, error: profileError } = await context.supabase
      .from("profiles")
      .select("*")
      .eq("id", context.userId)
      .single();

    if (profileError) throw new Error(`Failed to load customer profile: ${profileError.message}`);

    const { data: address, error: addressError } = await context.supabase
      .from("addresses")
      .select("*")
      .eq("id", data.addressId)
      .eq("user_id", context.userId)
      .single();

    if (addressError) throw new Error(`Failed to load delivery address: ${addressError.message}`);
    if (!address) throw new Error("Delivery address not found");

    const paymentDetails = {
      kbz,
      bank: isBankTransferDetails(bankRow?.value) ? bankRow.value : null,
    };
    if (!isPaymentMethodConfigured(data.paymentMethod, paymentDetails)) {
      throw new Error(
        `${data.paymentMethod === "kbz_pay" ? "KBZ Pay" : "Bank transfer"} details are not configured. Please contact the store before placing an order.`,
      );
    }

    const customerName = address.full_name?.trim() || userProfile.full_name?.trim();
    const customerPhone = address.phone?.trim();
    if (!customerName) throw new Error("Please add your name to the delivery address");
    if (!customerPhone)
      throw new Error("Please add a contact phone number to the delivery address");
    if (!address.address_line1?.trim() || !address.city?.trim()) {
      throw new Error("Please complete the delivery address and city");
    }

    // 1. Fetch Cart
    const { data: cart, error: cartError } = await context.supabase
      .from("carts")
      .select("id, cart_items(id, product_id, quantity, purchasing_mode, product:products(*))")
      .eq("user_id", context.userId)
      .single();

    if (cartError) throw new Error(`Failed to load cart: ${cartError.message}`);
    if (!cart || !cart.cart_items.length) throw new Error("Cart is empty");

    // 2. Validate Items & Calculate Totals
    const rate = await getCurrentExchangeRate();
    let totalUsd = 0;
    let totalMmk = 0;
    const validatedItems: Array<PricingResult & { product_id: string; subtotalMmk: number }> = [];

    for (const item of cart.cart_items) {
      if (!item.product_id) throw new Error("Cart item is missing its product");
      if (!isPurchaseMode(item.purchasing_mode)) {
        throw new Error(`Cart item has an unsupported purchasing mode: ${item.purchasing_mode}`);
      }
      const pricing = await calculateAndValidateItem(
        item.product_id,
        item.purchasing_mode,
        item.quantity,
        rate,
      );
      // Formula-priced products charge their snapshot MMK price; others convert at the live rate.
      const subtotalMmk = resolveMmk(
        pricing.finalPriceMmk,
        pricing.subtotal,
        rate,
        pricing.quantity,
      );
      validatedItems.push({ ...pricing, product_id: item.product_id, subtotalMmk });
      totalUsd += pricing.subtotal;
      totalMmk += subtotalMmk;
    }

    // 3. Create Order
    const orderNumber = `ORD-${Date.now()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_name: customerName,
        customer_phone: customerPhone,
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
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        user_id: context.userId,
      })
      .select()
      .single();

    if (orderError) throw new Error("Failed to create order: " + orderError.message);

    // 4. Create all order items in one statement so a schema or validation error
    // cannot leave a partially populated order.
    const { error: itemsError } = await supabaseAdmin.from("order_items").insert(
      validatedItems.map((item) => ({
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
        mmk_equivalent: item.subtotalMmk,
      })),
    );

    const cancelOrder = async (reason: string): Promise<never> => {
      const { error: cancelError } = await supabaseAdmin
        .from("orders")
        .update({ status: "cancelled" })
        .eq("id", order.id);

      if (cancelError) {
        throw new Error(
          `${reason}. Also failed to cancel order ${order.order_number}: ${cancelError.message}`,
        );
      }
      throw new Error(reason);
    };

    if (itemsError) {
      await cancelOrder(`Failed to create order items: ${itemsError.message}`);
    }

    // 5. Process Inventory Atomically via RPC (privileged; not callable by clients)
    const { error: stockError } = await supabaseAdmin.rpc("process_order_inventory", {
      p_order_id: order.id,
      p_user_id: context.userId,
    });

    if (stockError) {
      await cancelOrder(`Stock validation failed: ${stockError.message}`);
    }

    // 6. Record Initial History (privileged — customers cannot write order_status_history directly)
    const warnings: string[] = [];
    const { error: historyError } = await supabaseAdmin.from("order_status_history").insert({
      order_id: order.id,
      status: "pending",
      notes: "Order placed by customer and inventory reserved",
      created_by: context.userId,
    });

    if (historyError) {
      console.error("[orders] initial status history failed", {
        orderId: order.id,
        error: historyError,
      });
      warnings.push("Order created, but its status history could not be recorded.");
    }

    // 6. Clear Cart
    const { error: clearCartError } = await context.supabase
      .from("cart_items")
      .delete()
      .eq("cart_id", cart.id);

    if (clearCartError) {
      console.error("[orders] cart cleanup failed", { orderId: order.id, error: clearCartError });
      warnings.push(
        "Order created, but your cart could not be cleared. Refresh your cart before ordering again.",
      );
    }

    // 7. Order confirmation email (never fails the order)
    try {
      const recipient = context.claims.email;
      if (recipient) {
        const { sendOrderConfirmationEmail } = await import("./email.server");
        await sendOrderConfirmationEmail({
          to: recipient,
          customerName: userProfile?.full_name ?? null,
          orderNumber,
          orderId: order.id,
          totalMmk: totalMmk,
          paymentMethod: data.paymentMethod === "kbz_pay" ? "KBZ Pay" : "Bank Transfer",
          items: validatedItems.map((item) => ({
            product_name: item.name,
            quantity: item.quantity,
            total_price_mmk: item.subtotalMmk,
          })),
        });
      }
    } catch (err) {
      console.error("[email] order confirmation failed:", err);
    }

    return {
      orderId: order.id,
      orderNumber,
      id: order.id,
      cartCleared: !clearCartError,
      warnings,
    };
  });
