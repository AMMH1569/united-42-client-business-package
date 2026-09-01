import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";


// --- Settings ---

export const getKBZPaySettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // Merchant account details are admin-only at the table level.
    // Customers may only see them when they actually have an order to pay for.
    const { count, error: orderError } = await context.supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', context.userId);

    if (orderError) throw new Error(orderError.message);

    const { data: isAdminRows } = await context.supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', context.userId)
      .eq('role', 'admin');

    const isAdmin = (isAdminRows?.length ?? 0) > 0;
    if (!isAdmin && !count) return null;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from('kbz_pay_settings')
      .select('*')
      .eq('is_active', true)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  });


export const updateKBZPaySettings = createServerFn({ method: "POST" })
  .validator((data) => z.object({
    merchant_name: z.string().nullable().optional(),
    merchant_id: z.string().nullable().optional(),
    account_name: z.string().nullable().optional(),
    account_number: z.string().nullable().optional(),
    phone_number: z.string().nullable().optional(),
    instructions: z.string().nullable().optional(),
    qr_code_url: z.string().nullable().optional(),
    is_active: z.boolean().default(true),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { data: existing } = await context.supabase
      .from('kbz_pay_settings')
      .select('id')
      .limit(1)
      .maybeSingle();

    let result;
    if (existing) {
      result = await context.supabase
        .from('kbz_pay_settings')
        .update(input as any)
        .eq('id', existing.id)
        .select()
        .single();
    } else {
      result = await context.supabase
        .from('kbz_pay_settings')
        .insert(input as any)
        .select()
        .single();
    }
    
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });

const bankSchema = z.object({
  bank_name: z.string().nullable().optional(),
  account_name: z.string().nullable().optional(),
  account_number: z.string().nullable().optional(),
  branch: z.string().nullable().optional(),
  instructions: z.string().nullable().optional(),
  is_active: z.boolean().default(true),
});

export const getBankTransferSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("admin_settings" as any)
      .select("value")
      .eq("key", "bank_transfer")
      .maybeSingle();

    if (error) throw new Error(error.message);
    return ((data as any)?.value ?? null) as z.infer<typeof bankSchema> | null;
  });

export const updateBankTransferSettings = createServerFn({ method: "POST" })
  .validator((data) => bankSchema.parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { error } = await context.supabase
      .from("admin_settings" as any)
      .upsert({
        key: "bank_transfer",
        value: input,
        updated_at: new Date().toISOString(),
        updated_by: context.userId,
      } as any);

    if (error) throw new Error(error.message);
    return input;
  });

/**
 * Payment details the store owner wants customers to pay into.
 * Only returned to admins or to customers who actually have an order.
 */
export const getOwnerPaymentDetails = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { count } = await context.supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("user_id", context.userId);

    const { data: isAdminRows } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin");

    const isAdmin = (isAdminRows?.length ?? 0) > 0;
    if (!isAdmin && !count) return { kbz: null, bank: null };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [{ data: kbz }, { data: bankRow }] = await Promise.all([
      supabaseAdmin.from("kbz_pay_settings").select("*").eq("is_active", true).maybeSingle(),
      supabaseAdmin.from("admin_settings" as any).select("value").eq("key", "bank_transfer").maybeSingle(),
    ]);

    return { kbz: kbz ?? null, bank: ((bankRow as any)?.value ?? null) };
  });

// --- Payments ---


export const getPaymentDetails = createServerFn({ method: "GET" })
  .validator((data) => z.object({ orderId: z.string() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const { data, error } = await context.supabase
      .from('payments')
      .select(`
        *,
        payment_proofs (*)
      `)
      .eq('order_id', input.orderId)
      .maybeSingle();
      
    if (error) throw new Error(error.message);
    return data;
  });

export const submitPaymentProof = createServerFn({ method: "POST" })
  .validator((data) => z.object({
    paymentId: z.string(),
    orderId: z.string(),
    fileUrl: z.string(),
    filename: z.string(),
    originalFilename: z.string(),
    mimeType: z.string(),
    fileSize: z.number(),
  }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    // 1. Record the proof in DB
    const { data: proof, error: proofError } = await context.supabase
      .from('payment_proofs')
      .insert({
        payment_id: input.paymentId,
        image_url: input.fileUrl,
        filename: input.filename,
        original_filename: input.originalFilename,
        mime_type: input.mimeType,
        file_size: input.fileSize
      } as any)
      .select()
      .single();

    if (proofError) throw new Error(proofError.message);

    // 2. Update payment status to pending
    const { error: paymentError } = await context.supabase
      .from('payments')
      .update({ status: 'pending' } as any)
      .eq('id', input.paymentId);

    if (paymentError) throw new Error(paymentError.message);

    return proof;
  });

// --- Admin ---

export const adminGetPendingPayments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from('payments')
      .select(`
        *,
        order:orders (*),
        payment_proofs (*)
      `)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  });

// Signed URL for a private payment proof (admin only)
export const adminGetProofSignedUrl = createServerFn({ method: "POST" })
  .validator((data) => z.object({ path: z.string().min(1) }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    // Accept either a raw storage path or a stored public/absolute URL
    let path = input.path;
    const marker = '/payment-proofs/';
    const idx = path.indexOf(marker);
    if (idx !== -1) path = path.slice(idx + marker.length);
    path = path.replace(/^\/+/, '');

    const { data, error } = await context.supabase
      .storage
      .from('payment-proofs')
      .createSignedUrl(path, 60 * 10);

    if (error) return { url: null as string | null, error: error.message };
    return { url: data?.signedUrl ?? null, error: null as string | null };
  });

// Admin-only edit of legitimate payment information
export const adminUpdatePaymentInfo = createServerFn({ method: "POST" })
  .validator((data) => z.object({
    paymentId: z.string().uuid(),
    method: z.string().min(1).optional(),
    amount: z.number().nonnegative().optional(),
    currency: z.string().min(1).optional(),
    transaction_id: z.string().nullable().optional(),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { paymentId, ...fields } = input;
    const patch = Object.fromEntries(
      Object.entries(fields).filter(([, v]) => v !== undefined)
    );
    if (Object.keys(patch).length === 0) return { success: true };

    const { error } = await context.supabase
      .from('payments')
      .update({ ...patch, updated_at: new Date().toISOString() } as any)
      .eq('id', paymentId);

    if (error) throw new Error(error.message);
    return { success: true };
  });


export const adminProcessPayment = createServerFn({ method: "POST" })
  .validator((data) => z.object({
    paymentId: z.string(),
    status: z.enum(['confirmed', 'rejected']),
    notes: z.string().optional(),
  }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    // We use context.supabase (which is authenticated as admin) 
    // but for status changes that might trigger triggers or history, 
    // it's good to be explicit.
    
    // 1. Get payment and order info
    const { data: payment, error: getError } = await context.supabase
      .from('payments')
      .select('order_id, amount')
      .eq('id', input.paymentId)
      .single();

    if (getError) throw new Error(getError.message);

    // 2. Update payment status
    const { error: paymentError } = await context.supabase
      .from('payments')
      .update({ 
        status: input.status,
        updated_at: new Date().toISOString()
      } as any)
      .eq('id', input.paymentId);

    if (paymentError) throw new Error(paymentError.message);

    // 3. Update order status
    const orderStatus = input.status === 'confirmed' ? 'payment_confirmed' : 'rejected';
    
    const { error: orderError } = await context.supabase
      .from('orders')
      .update({ 
        status: orderStatus as any,
        payment_status: input.status as any
      } as any)
      .eq('id', payment.order_id);

    if (orderError) throw new Error(orderError.message);

    // 4. Record history
    const { error: historyError } = await context.supabase
      .from('order_status_history')
      .insert({
        order_id: payment.order_id,
        status: orderStatus,
        notes: input.notes || `Payment ${input.status}`,
        created_by: context.userId
      } as any);

    if (historyError) throw new Error(historyError.message);

    // 5. Generate order receipt when payment is confirmed (idempotent)
    let receiptNumber: string | null = null;
    let receiptError: string | null = null;
    if (input.status === 'confirmed') {
      try {
        const { ensureOrderReceipt } = await import("./receipts.server");
        const receipt = await ensureOrderReceipt(context.supabase as any, payment.order_id, context.userId);
        receiptNumber = receipt?.receipt_number ?? null;
      } catch (receiptErr: any) {
        receiptError = receiptErr?.message || "Receipt generation failed";
        console.error("[receipt] order receipt generation failed:", receiptErr);
      }
    }


    // 6. Notify the customer (never fails the verification)
    try {
      const { data: order } = await context.supabase
        .from('orders')
        .select('order_number, customer_email, customer_name')
        .eq('id', payment.order_id)
        .maybeSingle();

      if (order?.customer_email) {
        const { sendPaymentResultEmail } = await import("./email.server");
        await sendPaymentResultEmail({
          to: order.customer_email,
          customerName: order.customer_name,
          orderNumber: order.order_number,
          orderId: payment.order_id,
          confirmed: input.status === 'confirmed',
          notes: input.notes ?? null,
        });
      }
    } catch (err) {
      console.error("[email] payment result notification failed:", err);
    }

    return { success: true, receiptNumber, receiptError };
  });


// Ensure a payment record exists for an order (customer, after placing order)
export const ensureOrderPayment = createServerFn({ method: "POST" })
  .validator((data) => z.object({ orderId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const { data: order, error: orderError } = await context.supabase
      .from('orders')
      .select('id, total_amount_usd, payment_method, user_id')
      .eq('id', input.orderId)
      .maybeSingle();

    if (orderError) throw new Error(orderError.message);
    if (!order) throw new Error("Order not found");

    const { data: existing } = await context.supabase
      .from('payments')
      .select('id')
      .eq('order_id', order.id)
      .maybeSingle();

    if (existing) return { paymentId: existing.id };

    const { data: created, error: createError } = await context.supabase
      .from('payments')
      .insert({
        order_id: order.id,
        amount: order.total_amount_usd,
        currency: 'USD',
        method: order.payment_method,
        status: 'pending',
      } as any)
      .select('id')
      .single();

    if (createError) throw new Error(createError.message);
    return { paymentId: created.id };
  });

// --- Admin deletion ---

export const adminDeletePayment = createServerFn({ method: "POST" })
  .validator((data) => z.object({ paymentId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("payment_proofs").delete().eq("payment_id", input.paymentId);
    const { error } = await supabaseAdmin.from("payments").delete().eq("id", input.paymentId);
    if (error) throw new Error(error.message);
    return { success: true };
  });
