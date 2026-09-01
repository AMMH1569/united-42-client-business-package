import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";
import { Database } from "@/integrations/supabase/types";

type ReceiptRow = Database["public"]["Tables"]["receipts"]["Row"];
type ReceiptItemRow = Database["public"]["Tables"]["receipt_items"]["Row"];
type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];

// --- Helpers ---

function orderNumberToReceiptNumber(orderNumber: string): string {
  // U42-2026-000123 -> U42-R-2026-000123
  const parts = orderNumber.split("-");
  if (parts.length >= 2) {
    return `${parts[0]}-R-${parts.slice(1).join("-")}`;
  }
  return `U42-R-${orderNumber}`;
}

function formatDateForDb(date?: Date | string | null): string {
  const d = date ? new Date(date) : new Date();
  return d.toISOString().split("T")[0] ?? "";
}

// --- System 1: United 42 Automatic Order Receipts ---

export const getOrCreateOrderReceipt = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({ orderId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    // 1. Look for existing receipt (idempotent)
    const { data: existing, error: findError } = await context.supabase
      .from("order_receipts")
      .select("*")
      .eq("order_id", input.orderId)
      .maybeSingle();

    if (findError) throw new Error(findError.message);
    if (existing) return existing;

    // 2. Fetch order details
    const { data: order, error: orderError } = await context.supabase
      .from("orders")
      .select("order_number, created_at, customer_name, customer_phone, customer_email, delivery_address, delivery_city, total_amount_usd, total_amount_mmk, usd_mmk_rate, payment_status, payment_method, user_id")
      .eq("id", input.orderId)
      .single();

    if (orderError || !order) throw new Error(orderError?.message || "Order not found");

    // 3. Only create a receipt when payment is confirmed
    if (order.payment_status !== "confirmed") {
      throw new Error("Receipt is only available after payment is confirmed");
    }

    // 4. Create receipt record
    const receiptNumber = orderNumberToReceiptNumber(order.order_number);
    const { data: receipt, error: insertError } = await context.supabase
      .from("order_receipts")
      .insert({
        order_id: input.orderId,
        receipt_number: receiptNumber,
        generated_at: new Date().toISOString(),
        created_by: context.userId,
      })
      .select()
      .single();

    if (insertError) throw new Error(insertError.message);
    return receipt;
  });

export const getOrderReceipt = createServerFn({ method: "GET" })
  .validator((data: any) => z.object({ orderId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const { data: receipt, error } = await context.supabase
      .from("order_receipts")
      .select("*")
      .eq("order_id", input.orderId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return receipt;
  });

export const getOrderReceiptWithData = createServerFn({ method: "GET" })
  .validator((data: any) => z.object({ orderId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const { data: receipt, error: receiptError } = await context.supabase
      .from("order_receipts")
      .select("*")
      .eq("order_id", input.orderId)
      .maybeSingle();

    if (receiptError) throw new Error(receiptError.message);
    if (!receipt) return null;

    const { data: order, error: orderError } = await context.supabase
      .from("orders")
      .select(`
        *,
        order_items (*, product:products (id, name, images, product_images (url, alt_text, is_main, sort_order, display_order))),
        payments (*, payment_proofs (*))
      `)
      .eq("id", input.orderId)
      .single();

    if (orderError) throw new Error(orderError.message);

    return { receipt, order };
  });

// --- System 2: Standalone Receipt Maker ---

const standaloneReceiptSchema = z.object({
  id: z.string().uuid().optional(),
  receipt_number: z.string().min(1).optional(),
  receipt_title: z.string().default("Payment Receipt"),
  business_name: z.string().min(1),
  business_logo_url: z.string().nullable().optional(),
  business_address: z.string().nullable().optional(),
  business_phone: z.string().nullable().optional(),
  business_email: z.string().nullable().optional(),
  business_website: z.string().nullable().optional(),
  business_tax_id: z.string().nullable().optional(),
  customer_name: z.string().min(1),
  customer_company: z.string().nullable().optional(),
  customer_phone: z.string().nullable().optional(),
  customer_email: z.string().nullable().optional(),
  customer_address: z.string().nullable().optional(),
  receipt_date: z.string().default(() => formatDateForDb()),
  payment_date: z.string().nullable().optional(),
  currency: z.string().default("MMK"),
  payment_method: z.string().min(1),
  payment_status: z.string().default("Paid"),
  notes: z.string().nullable().optional(),
  footer_text: z.string().nullable().optional(),
  subtotal: z.number().default(0),
  discount: z.number().default(0),
  tax: z.number().default(0),
  shipping: z.number().default(0),
  total_amount: z.number().default(0),
  amount_received: z.number().default(0),
  balance: z.number().default(0),
  source_type: z.string().default("standalone"),
  items: z.array(z.object({
    description: z.string().min(1),
    quantity: z.number().min(0),
    unit_price: z.number().min(0),
    amount: z.number().min(0),
  })).default([]),
});

export const getStandaloneReceipts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data: receipts, error } = await context.supabase
      .from("receipts")
      .select("*")
      .eq("source_type", "standalone")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    const ids = (receipts || []).map((r: ReceiptRow) => r.id);
    let items: ReceiptItemRow[] = [];
    if (ids.length > 0) {
      const { data: itemsData, error: itemsError } = await context.supabase
        .from("receipt_items")
        .select("*")
        .in("receipt_id", ids)
        .order("sort_order", { ascending: true });
      if (itemsError) throw new Error(itemsError.message);
      items = itemsData || [];
    }

    return (receipts || []).map((r: ReceiptRow) => ({
      ...r,
      receipt_items: items.filter((i) => i.receipt_id === r.id),
    }));
  });

export const getStandaloneReceipt = createServerFn({ method: "GET" })
  .validator((data: any) => z.object({ id: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { data: receipt, error } = await context.supabase
      .from("receipts")
      .select("*")
      .eq("id", input.id)
      .eq("source_type", "standalone")
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!receipt) throw new Error("Receipt not found");

    const { data: items, error: itemsError } = await context.supabase
      .from("receipt_items")
      .select("*")
      .eq("receipt_id", input.id)
      .order("sort_order", { ascending: true });

    if (itemsError) throw new Error(itemsError.message);

    return { ...receipt, receipt_items: (items || []) as ReceiptItemRow[] };
  });

export const createStandaloneReceipt = createServerFn({ method: "POST" })
  .validator((data: any) => standaloneReceiptSchema.parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const receiptNumber = input.receipt_number || (await nextStandaloneReceiptNumber(context.supabase as any));
    const { items, id: _id, ...receiptData } = input;

    const { data: receipt, error: receiptError } = await context.supabase
      .from("receipts")
      .insert({
        ...receiptData,
        receipt_number: receiptNumber,
        source_type: "standalone",
        created_by: context.userId,
      })
      .select()
      .single();

    if (receiptError) throw new Error(receiptError.message);

    if (items.length > 0) {
      const { error: itemsError } = await context.supabase
        .from("receipt_items")
        .insert(
          items.map((item, index) => ({
            receipt_id: receipt.id,
            description: item.description,
            quantity: item.quantity,
            unit_price: item.unit_price,
            amount: item.amount,
            sort_order: index,
          }))
        );

      if (itemsError) throw new Error(itemsError.message);
    }

    return receipt;
  });

export const updateStandaloneReceipt = createServerFn({ method: "POST" })
  .validator((data: any) => standaloneReceiptSchema.merge(z.object({ id: z.string().uuid() })).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { id, items, ...receiptData } = input;

    const { data: receipt, error: receiptError } = await context.supabase
      .from("receipts")
      .update({
        ...receiptData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("source_type", "standalone")
      .select()
      .single();

    if (receiptError) throw new Error(receiptError.message);

    // Replace items
    await context.supabase.from("receipt_items").delete().eq("receipt_id", id);

    if (items.length > 0) {
      const { error: itemsError } = await context.supabase
        .from("receipt_items")
        .insert(
          items.map((item, index) => ({
            receipt_id: id,
            description: item.description,
            quantity: item.quantity,
            unit_price: item.unit_price,
            amount: item.amount,
            sort_order: index,
          }))
        );

      if (itemsError) throw new Error(itemsError.message);
    }

    return receipt;
  });

export const deleteStandaloneReceipt = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({ id: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    await context.supabase.from("receipt_items").delete().eq("receipt_id", input.id);
    const { error } = await context.supabase
      .from("receipts")
      .delete()
      .eq("id", input.id)
      .eq("source_type", "standalone");

    if (error) throw new Error(error.message);
    return { success: true };
  });

export const duplicateStandaloneReceipt = createServerFn({ method: "POST" })
  .validator((data: any) => z.object({ id: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { data: original, error } = await context.supabase
      .from("receipts")
      .select("*")
      .eq("id", input.id)
      .eq("source_type", "standalone")
      .single();

    if (error || !original) throw new Error(error?.message || "Receipt not found");

    const { data: originalItems, error: itemsError } = await context.supabase
      .from("receipt_items")
      .select("*")
      .eq("receipt_id", input.id)
      .order("sort_order", { ascending: true });

    if (itemsError) throw new Error(itemsError.message);

    const receiptNumber = await nextStandaloneReceiptNumber(context.supabase as any);
    const { id, created_at, updated_at, created_by, receipt_number, ...rest } = original as any;

    const { data: receipt, error: insertError } = await context.supabase
      .from("receipts")
      .insert({
        ...rest,
        receipt_number: receiptNumber,
        source_type: "standalone",
        created_by: context.userId,
      })
      .select()
      .single();

    if (insertError) throw new Error(insertError.message);

    const items = (originalItems || []) as ReceiptItemRow[];
    if (items.length > 0) {
      await context.supabase.from("receipt_items").insert(
        items.map((item, index) => ({
          receipt_id: receipt.id,
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          amount: item.amount,
          sort_order: index,
        }))
      );
    }

    return receipt;
  });

async function nextStandaloneReceiptNumber(supabase: any): Promise<string> {
  const { data, error } = await supabase.rpc("next_standalone_receipt_number");
  if (error) throw new Error(error.message);
  return String(data);
}
