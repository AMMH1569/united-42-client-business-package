import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  calculateAndValidateItem,
  getCurrentExchangeRate,
  type PurchaseMode,
} from "./commerce.server";
import { resolveMmk } from "./pricing";

const addToCartSchema = z.object({
  productId: z.string(),
  mode: z.enum(["retail", "wholesale"]),
  quantity: z.number().min(1),
});

const updateCartSchema = z.object({
  cartItemId: z.string(),
  quantity: z.number().min(1),
  mode: z.enum(["retail", "wholesale"]).optional(),
});

function isPurchaseMode(value: string | null): value is PurchaseMode {
  return value === "retail" || value === "wholesale";
}

export const getOrCreateCart = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const userId = context.userId;
    const supabase = context.supabase;

    // Use maybeSingle to avoid errors when no cart exists
    const { data: cart, error: fetchError } = await supabase
      .from("carts")
      .select("id, user_id")
      .eq("user_id", userId)
      .maybeSingle();

    if (fetchError) {
      console.error("Error fetching cart:", fetchError);
      throw new Error(`Failed to fetch cart: ${fetchError.message} (Code: ${fetchError.code})`);
    }

    if (!cart) {
      console.log(`Creating new cart for user: ${userId}`);
      // The requireSupabaseAuth middleware ensures userId is a valid UUID
      const { data: newCart, error: insertError } = await supabase
        .from("carts")
        .insert({ user_id: userId })
        .select()
        .single();

      if (insertError) {
        console.error("Error creating cart:", insertError);
        // Expose the specific RLS or database error for debugging
        throw new Error(
          `Failed to create cart: ${insertError.message} (Code: ${insertError.code})`,
        );
      }
      return newCart;
    }

    return cart;
  });

export const addToCart = createServerFn({ method: "POST" })
  .validator((data) => addToCartSchema.parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const supabase = context.supabase;
    const cart = await getOrCreateCart({ data: undefined });
    if (!cart) throw new Error("Could not retrieve or create a cart.");

    // 1. Server-side validation of price/stock/thresholds
    await calculateAndValidateItem(data.productId, data.mode, data.quantity);

    // 2. Check if item already exists with same mode
    const { data: existingItem } = await supabase
      .from("cart_items")
      .select("id, quantity")
      .eq("cart_id", cart.id)
      .eq("product_id", data.productId)
      .eq("purchasing_mode", data.mode)
      .maybeSingle();

    if (existingItem) {
      const newQty = existingItem.quantity + data.quantity;
      // Re-validate for new quantity
      await calculateAndValidateItem(data.productId, data.mode, newQty);

      const { error } = await supabase
        .from("cart_items")
        .update({ quantity: newQty })
        .eq("id", existingItem.id);

      if (error) {
        console.error("Failed to update cart item:", error);
        throw new Error(`Failed to update cart item: ${error.message} (Code: ${error.code})`);
      }
    } else {
      const { error } = await supabase.from("cart_items").insert({
        cart_id: cart.id,
        product_id: data.productId,
        purchasing_mode: data.mode,
        quantity: data.quantity,
      });

      if (error) {
        console.error("Failed to add to cart:", error);
        throw new Error(`Failed to add to cart: ${error.message} (Code: ${error.code})`);
      }
    }

    return { success: true };
  });

export const getCart = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const userId = context.userId;
    const supabase = context.supabase;

    const { data: cart, error: fetchError } = await supabase
      .from("carts")
      .select(
        `
        id,
        cart_items (
          id,
          product_id,
          quantity,
          purchasing_mode,
          product:products (
            id,
            name,
            sku,
            retail_price_usd,
            wholesale_price_usd,
            base_price_usd,
            final_price_mmk,
            bottle_price_sgd,
            inventory_count,
            min_wholesale_qty,
            product_images (
              url,
              is_main,
              display_order
            ),
            brand:brands (
              name
            )
          )
        )
      `,
      )
      .eq("user_id", userId)
      .maybeSingle();

    if (fetchError) {
      console.error("Error fetching full cart:", fetchError);
      throw new Error(`Failed to fetch cart: ${fetchError.message} (Code: ${fetchError.code})`);
    }

    if (!cart) return null;

    const rate = await getCurrentExchangeRate();

    // Calculate totals server-side for security and accuracy
    const items = cart.cart_items.flatMap((item) => {
      const product = item.product;
      if (!product) return [];
      if (!isPurchaseMode(item.purchasing_mode)) {
        throw new Error(`Cart item has an unsupported purchasing mode: ${item.purchasing_mode}`);
      }
      const mode = item.purchasing_mode;
      const unitPrice =
        mode === "wholesale"
          ? product.wholesale_price_usd && product.wholesale_price_usd > 0
            ? product.wholesale_price_usd
            : product.base_price_usd
          : product.retail_price_usd && product.retail_price_usd > 0
            ? product.retail_price_usd
            : product.base_price_usd;

      const subtotal = (unitPrice || 0) * item.quantity;
      const finalPriceMmk = mode === "retail" ? (product.final_price_mmk ?? null) : null;

      return [
        {
          ...item,
          unitPrice: unitPrice || 0,
          subtotal,
          finalPriceMmk,
          subtotalMmk: resolveMmk(
            finalPriceMmk,
            subtotal,
            rate,
            item.quantity,
            product.bottle_price_sgd,
          ),
        },
      ];
    });

    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    const totalMmk = items.reduce((sum, item) => sum + item.subtotalMmk, 0);

    return { ...cart, cart_items: items, total, totalMmk, rate };
  });

export const updateCartItem = createServerFn({ method: "POST" })
  .validator((data) => updateCartSchema.parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const supabase = context.supabase;
    const { data: item } = await supabase
      .from("cart_items")
      .select("product_id, purchasing_mode")
      .eq("id", data.cartItemId)
      .single();

    if (!item) throw new Error("Item not found");

    const mode = data.mode ?? item.purchasing_mode;
    if (!isPurchaseMode(mode)) {
      throw new Error(`Cart item has an unsupported purchasing mode: ${mode}`);
    }

    // Server-side validation
    await calculateAndValidateItem(item.product_id, mode, data.quantity);

    const { error } = await supabase
      .from("cart_items")
      .update({
        quantity: data.quantity,
        purchasing_mode: mode,
      })
      .eq("id", data.cartItemId);

    if (error) throw new Error("Failed to update cart");
    return { success: true };
  });

export const removeFromCart = createServerFn({ method: "POST" })
  .validator((data) => z.string().parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: cartItemId, context }) => {
    const supabase = context.supabase;
    const { error } = await supabase.from("cart_items").delete().eq("id", cartItemId);

    if (error) throw new Error("Failed to remove item");
    return { success: true };
  });
