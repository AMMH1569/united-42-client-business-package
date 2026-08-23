import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";

export const getInventoryHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // Check admin role
    const { data: roleData } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleData) throw new Error("Unauthorized: Admin access required");

    const { data, error } = await context.supabase
      .from("inventory_transactions")
      .select("*, product:products(name, sku)")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  });

export const adjustStock = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    productId: z.string(),
    quantity: z.number(),
    type: z.enum(["in", "out", "adjustment"]),
    notes: z.string().optional(),
  }).parse)
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    // Check admin role
    const { data: roleData } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleData) throw new Error("Unauthorized: Admin access required");

    // 1. Get current stock
    const { data: product, error: pError } = await context.supabase
      .from("products")
      .select("stock_quantity")
      .eq("id", data.productId)
      .single();

    if (pError || !product) throw new Error("Product not found");

    const currentStock = product.stock_quantity || 0;
    const newStock = data.type === "in" ? currentStock + data.quantity : 
                     data.type === "out" ? currentStock - data.quantity : 
                     currentStock + data.quantity; // Adjustment can be negative

    if (newStock < 0) throw new Error("Cannot reduce stock below zero");

    // 2. Perform updates
    const { error: updateError } = await context.supabase
      .from("products")
      .update({ stock_quantity: newStock, inventory_count: newStock } as any)
      .eq("id", data.productId);

    if (updateError) throw new Error("Failed to update stock");

    const { error: transError } = await context.supabase
      .from("inventory_transactions")
      .insert({
        product_id: data.productId,
        quantity: data.quantity,
        type: data.type,
        notes: data.notes || null,
        created_by: context.userId
      } as any);

    if (transError) throw new Error("Failed to record transaction");

    return { success: true, newStock };
  });

export const updateOrderStatus = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    orderId: z.string(),
    status: z.string(), // Database["public"]["Enums"]["order_status"]
    notes: z.string().optional(),
  }).parse)
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    // Check admin role
    const { data: roleData } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleData) throw new Error("Unauthorized: Admin access required");

    // 1. Get current status
    const { data: order, error: oError } = await context.supabase
      .from("orders")
      .select("status")
      .eq("id", data.orderId)
      .single();

    if (oError || !order) throw new Error("Order not found");

    // 2. Update status
    const { error: updateError } = await context.supabase
      .from("orders")
      .update({ status: data.status as any } as any)
      .eq("id", data.orderId);

    if (updateError) throw new Error("Failed to update status");

    // 3. Record history
    await context.supabase
      .from("order_status_history")
      .insert({
        order_id: data.orderId,
        status: data.status as any,
        notes: data.notes || null,
        created_by: context.userId
      } as any);

    // 4. Handle stock restoration if cancelled/rejected
    if (data.status === "cancelled" || data.status === "rejected") {
      const { data: items } = await context.supabase
        .from("order_items")
        .select("product_id, quantity")
        .eq("order_id", data.orderId);

      if (items) {
        for (const item of items) {
          if (item.product_id) {
            // Restore stock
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
              
              await context.supabase
                .from("inventory_transactions")
                .insert({
                  product_id: item.product_id,
                  quantity: item.quantity,
                  type: "in",
                  notes: `Restored from order ${data.status}: ${data.orderId}`,
                  created_by: context.userId
                } as any);
            }
          }
        }
      }
    }

    return { success: true };
  });
