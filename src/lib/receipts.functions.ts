import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";
import { Database } from "@/integrations/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";

type AppSupabaseClient = SupabaseClient<Database>;

type ReceiptRow = Database["public"]["Tables"]["receipts"]["Row"];
type ReceiptItemRow = Database["public"]["Tables"]["receipt_items"]["Row"];
type ReceiptInsert = Database["public"]["Tables"]["receipts"]["Insert"];
type ReceiptUpdate = Database["public"]["Tables"]["receipts"]["Update"];
type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];

function formatDateForDb(date?: Date | string | null): string {
  const d = date ? new Date(date) : new Date();
  return d.toISOString().split("T")[0] ?? "";
}

// --- System 1: United 42 Automatic Order Receipts ---

export const getOrCreateOrderReceipt = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { ensureOrderReceipt } = await import("./receipts.server");
    return await ensureOrderReceipt(context.supabase, input.orderId, context.userId);
  });

export const getOrderReceipt = createServerFn({ method: "GET" })
  .validator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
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
  .validator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    // The caller must be able to see the order (RLS: owner or admin).
    const { data: order, error: orderError } = await context.supabase
      .from("orders")
      .select("*")
      .eq("id", input.orderId)
      .maybeSingle();

    if (orderError) throw new Error(orderError.message);
    if (!order) return null;

    const [
      { data: orderItems, error: orderItemsError },
      { data: payments, error: paymentsError },
      { data: existingReceipt, error: receiptError },
    ] = await Promise.all([
      context.supabase.from("order_items").select("*").eq("order_id", input.orderId),
      context.supabase.from("payments").select("*").eq("order_id", input.orderId),
      context.supabase
        .from("order_receipts")
        .select("*")
        .eq("order_id", input.orderId)
        .maybeSingle(),
    ]);

    if (orderItemsError) throw new Error(orderItemsError.message);
    if (paymentsError) throw new Error(paymentsError.message);

    if (receiptError) throw new Error(receiptError.message);
    let receipt = existingReceipt;

    // Self-heal: payment confirmed but receipt missing -> generate it now.
    if (!receipt) {
      // Only an actually confirmed payment may produce a "PAID" receipt.
      const confirmed = order.payment_status === "confirmed";
      if (confirmed) {
        const { ensureOrderReceiptPrivileged } = await import("./receipts.server");
        receipt = await ensureOrderReceiptPrivileged(input.orderId);
      }
    }

    if (!receipt) return null;

    return {
      receipt,
      order: {
        ...order,
        order_items: orderItems,
        payments,
      },
    };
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
  items: z
    .array(
      z.object({
        description: z.string().min(1),
        quantity: z.number().min(0),
        unit_price: z.number().min(0),
        amount: z.number().min(0),
      }),
    )
    .default([]),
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
  .validator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { data: receipt, error } = await context.supabase
      .from("receipts")
      .select("*")
      .eq("id", input.id)
      .eq("source_type", "standalone")
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!receipt) return null;

    const { data: items, error: itemsError } = await context.supabase
      .from("receipt_items")
      .select("*")
      .eq("receipt_id", input.id)
      .order("sort_order", { ascending: true });

    if (itemsError) throw new Error(itemsError.message);

    return { ...receipt, receipt_items: (items || []) as ReceiptItemRow[] };
  });

export const createStandaloneReceipt = createServerFn({ method: "POST" })
  .validator((data: unknown) => standaloneReceiptSchema.parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const receiptNumber =
      input.receipt_number || (await nextStandaloneReceiptNumber(context.supabase));
    const { items, id: _id } = input;
    const receiptData: ReceiptInsert = {
      receipt_number: receiptNumber,
      receipt_title: input.receipt_title,
      business_name: input.business_name,
      business_logo_url: input.business_logo_url ?? null,
      business_address: input.business_address ?? null,
      business_phone: input.business_phone ?? null,
      business_email: input.business_email ?? null,
      business_website: input.business_website ?? null,
      business_tax_id: input.business_tax_id ?? null,
      customer_name: input.customer_name,
      customer_company: input.customer_company ?? null,
      customer_phone: input.customer_phone ?? null,
      customer_email: input.customer_email ?? null,
      customer_address: input.customer_address ?? null,
      receipt_date: input.receipt_date,
      payment_date: input.payment_date ?? null,
      currency: input.currency,
      payment_method: input.payment_method,
      payment_status: input.payment_status,
      notes: input.notes ?? null,
      footer_text: input.footer_text ?? null,
      subtotal: input.subtotal,
      discount: input.discount,
      tax: input.tax,
      shipping: input.shipping,
      total_amount: input.total_amount,
      amount_received: input.amount_received,
      balance: input.balance,
      source_type: "standalone",
      created_by: context.userId,
    };

    const { data: receipt, error: receiptError } = await context.supabase
      .from("receipts")
      .insert(receiptData)
      .select()
      .single();

    if (receiptError) throw new Error(receiptError.message);

    if (items.length > 0) {
      const { error: itemsError } = await context.supabase.from("receipt_items").insert(
        items.map((item, index) => ({
          receipt_id: receipt.id,
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          amount: item.amount,
          sort_order: index,
        })),
      );

      if (itemsError) throw new Error(itemsError.message);
    }

    return receipt;
  });

export const updateStandaloneReceipt = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    standaloneReceiptSchema.merge(z.object({ id: z.string().uuid() })).parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { id, items, ...receiptData } = input;
    const update: ReceiptUpdate = {
      ...(receiptData.receipt_number === undefined
        ? {}
        : { receipt_number: receiptData.receipt_number }),
      receipt_title: receiptData.receipt_title,
      business_name: receiptData.business_name,
      ...(receiptData.business_logo_url === undefined
        ? {}
        : { business_logo_url: receiptData.business_logo_url }),
      ...(receiptData.business_address === undefined
        ? {}
        : { business_address: receiptData.business_address }),
      ...(receiptData.business_phone === undefined
        ? {}
        : { business_phone: receiptData.business_phone }),
      ...(receiptData.business_email === undefined
        ? {}
        : { business_email: receiptData.business_email }),
      ...(receiptData.business_website === undefined
        ? {}
        : { business_website: receiptData.business_website }),
      ...(receiptData.business_tax_id === undefined
        ? {}
        : { business_tax_id: receiptData.business_tax_id }),
      customer_name: receiptData.customer_name,
      ...(receiptData.customer_company === undefined
        ? {}
        : { customer_company: receiptData.customer_company }),
      ...(receiptData.customer_phone === undefined
        ? {}
        : { customer_phone: receiptData.customer_phone }),
      ...(receiptData.customer_email === undefined
        ? {}
        : { customer_email: receiptData.customer_email }),
      ...(receiptData.customer_address === undefined
        ? {}
        : { customer_address: receiptData.customer_address }),
      receipt_date: receiptData.receipt_date,
      ...(receiptData.payment_date === undefined ? {} : { payment_date: receiptData.payment_date }),
      currency: receiptData.currency,
      payment_method: receiptData.payment_method,
      payment_status: receiptData.payment_status,
      ...(receiptData.notes === undefined ? {} : { notes: receiptData.notes }),
      ...(receiptData.footer_text === undefined ? {} : { footer_text: receiptData.footer_text }),
      subtotal: receiptData.subtotal,
      discount: receiptData.discount,
      tax: receiptData.tax,
      shipping: receiptData.shipping,
      total_amount: receiptData.total_amount,
      amount_received: receiptData.amount_received,
      balance: receiptData.balance,
      source_type: receiptData.source_type,
    };

    const { data: receipt, error: receiptError } = await context.supabase
      .from("receipts")
      .update({ ...update, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("source_type", "standalone")
      .select()
      .single();

    if (receiptError) throw new Error(receiptError.message);

    // Replace items
    await context.supabase.from("receipt_items").delete().eq("receipt_id", id);

    if (items.length > 0) {
      const { error: itemsError } = await context.supabase.from("receipt_items").insert(
        items.map((item, index) => ({
          receipt_id: id,
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          amount: item.amount,
          sort_order: index,
        })),
      );

      if (itemsError) throw new Error(itemsError.message);
    }

    return receipt;
  });

export const deleteStandaloneReceipt = createServerFn({ method: "POST" })
  .validator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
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
  .validator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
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

    const receiptNumber = await nextStandaloneReceiptNumber(context.supabase);
    const { id, created_at, updated_at, created_by, receipt_number, ...rest } = original;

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

    const items = originalItems || [];
    if (items.length > 0) {
      await context.supabase.from("receipt_items").insert(
        items.map((item: ReceiptItemRow, index: number) => ({
          receipt_id: receipt.id,
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          amount: item.amount,
          sort_order: index,
        })),
      );
    }

    return receipt;
  });

async function nextStandaloneReceiptNumber(supabase: AppSupabaseClient): Promise<string> {
  const { data, error } = await supabase.rpc("next_standalone_receipt_number");
  if (error) throw new Error(error.message);
  return String(data);
}
