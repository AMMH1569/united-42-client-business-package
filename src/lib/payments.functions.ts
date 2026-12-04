import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminOnly } from "./auth.server";
import { getPaymentMethodMissingFields } from "./payment-settings";

// --- Settings ---

export const getKBZPaySettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // Merchant account details are admin-only at the table level.
    // Customers may only see them when they actually have an order to pay for.
    const { count, error: orderError } = await context.supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("user_id", context.userId);

    if (orderError) throw new Error(orderError.message);

    const { data: isAdminRows, error: roleError } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .in("role", ["admin", "super_admin"]);

    if (roleError) throw new Error(roleError.message);
    const isAdmin = (isAdminRows?.length ?? 0) > 0;
    if (!isAdmin && !count) return null;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.from("kbz_pay_settings").select("*").maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  });

const kbzSettingsSchema = z
  .object({
    merchant_name: z.string().nullable().optional(),
    merchant_id: z.string().nullable().optional(),
    account_name: z.string().nullable().optional(),
    account_number: z.string().nullable().optional(),
    phone_number: z.string().nullable().optional(),
    instructions: z.string().nullable().optional(),
    qr_code_url: z.string().nullable().optional(),
    is_active: z.boolean().default(true),
  })
  .superRefine((settings, ctx) => {
    const missing = getPaymentMethodMissingFields("kbz_pay", { kbz: settings, bank: null });
    if (settings.is_active && missing.length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `To activate KBZ Pay, provide: ${missing.join(", ")}.`,
      });
    }
  });

export const updateKBZPaySettings = createServerFn({ method: "POST" })
  .validator((data) => kbzSettingsSchema.parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { data: existing, error: lookupError } = await context.supabase
      .from("kbz_pay_settings")
      .select("id")
      .limit(1)
      .maybeSingle();

    if (lookupError) throw new Error(lookupError.message);

    let result;
    const settings = {
      merchant_name: input.merchant_name ?? null,
      merchant_id: input.merchant_id ?? null,
      account_name: input.account_name ?? null,
      account_number: input.account_number ?? null,
      phone_number: input.phone_number ?? null,
      instructions: input.instructions ?? null,
      qr_code_url: input.qr_code_url ?? null,
      is_active: input.is_active,
    };
    if (existing) {
      result = await context.supabase
        .from("kbz_pay_settings")
        .update(settings)
        .eq("id", existing.id)
        .select()
        .single();
    } else {
      result = await context.supabase.from("kbz_pay_settings").insert(settings).select().single();
    }

    if (result.error) throw new Error(result.error.message);
    return result.data;
  });

const bankSchema = z
  .object({
    bank_name: z.string().nullable().optional(),
    account_name: z.string().nullable().optional(),
    account_number: z.string().nullable().optional(),
    branch: z.string().nullable().optional(),
    instructions: z.string().nullable().optional(),
    is_active: z.boolean().default(true),
  })
  .superRefine((settings, ctx) => {
    const missing = getPaymentMethodMissingFields("bank_transfer", { kbz: null, bank: settings });
    if (settings.is_active && missing.length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `To activate bank transfer, provide: ${missing.join(", ")}.`,
      });
    }
  });

export const getBankTransferSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("admin_settings")
      .select("value")
      .eq("key", "bank_transfer")
      .maybeSingle();

    if (error) throw new Error(error.message);
    const parsed = bankSchema.safeParse(data?.value);
    return parsed.success ? parsed.data : null;
  });

export const updateBankTransferSettings = createServerFn({ method: "POST" })
  .validator((data) => bankSchema.parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { error } = await context.supabase.from("admin_settings").upsert({
      key: "bank_transfer",
      value: input,
      updated_at: new Date().toISOString(),
      updated_by: context.userId,
    });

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

    const parsedBank = bankSchema.safeParse(bankRow?.value);
    const bank = parsedBank.success ? parsedBank.data : null;
    return {
      kbz: kbz
        ? {
            is_active: kbz.is_active ?? null,
            merchant_name: kbz.merchant_name ?? null,
            merchant_id: kbz.merchant_id ?? null,
            account_name: kbz.account_name ?? null,
            account_number: kbz.account_number ?? null,
            phone_number: kbz.phone_number ?? null,
            instructions: kbz.instructions ?? null,
            qr_code_url: kbz.qr_code_url ?? null,
          }
        : null,
      bank:
        bank?.is_active === true
          ? {
              is_active: bank.is_active,
              bank_name: bank.bank_name ?? null,
              account_name: bank.account_name ?? null,
              account_number: bank.account_number ?? null,
              branch: bank.branch ?? null,
              instructions: bank.instructions ?? null,
            }
          : null,
    };
  });

// --- Payments ---

export const getPaymentDetails = createServerFn({ method: "GET" })
  .validator((data) => z.object({ orderId: z.string() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const { data: order, error: orderError } = await context.supabase
      .from("orders")
      .select("id")
      .eq("id", input.orderId)
      .eq("user_id", context.userId)
      .maybeSingle();

    if (orderError) throw new Error(orderError.message);
    if (!order) throw new Error("Order not found");

    const { data, error } = await context.supabase
      .from("payments")
      .select(
        `
        *,
        payment_proofs (*)
      `,
      )
      .eq("order_id", input.orderId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  });

export const submitPaymentProof = createServerFn({ method: "POST" })
  .validator((data) =>
    z
      .object({
        paymentId: z.string().uuid(),
        orderId: z.string().uuid(),
        fileUrl: z.string().min(1),
        filename: z.string().min(1),
        originalFilename: z.string().min(1),
        mimeType: z.string().startsWith("image/"),
        fileSize: z
          .number()
          .int()
          .positive()
          .max(5 * 1024 * 1024),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const expectedPrefix = `${context.userId}/${input.orderId}/`;
    if (!input.fileUrl.startsWith(expectedPrefix)) {
      throw new Error("Payment proof must be uploaded to your order's folder");
    }

    const { data: order, error: orderError } = await context.supabase
      .from("orders")
      .select("id")
      .eq("id", input.orderId)
      .eq("user_id", context.userId)
      .maybeSingle();

    if (orderError) throw new Error(orderError.message);
    if (!order) throw new Error("Order not found");

    const { data: payment, error: paymentLookupError } = await context.supabase
      .from("payments")
      .select("id")
      .eq("id", input.paymentId)
      .eq("order_id", input.orderId)
      .maybeSingle();

    if (paymentLookupError) throw new Error(paymentLookupError.message);
    if (!payment) throw new Error("Payment does not belong to this order");

    // 1. Record the proof in DB
    const { data: proof, error: proofError } = await context.supabase
      .from("payment_proofs")
      .insert({
        payment_id: input.paymentId,
        image_url: input.fileUrl,
        filename: input.filename,
        original_filename: input.originalFilename,
        mime_type: input.mimeType,
        file_size: input.fileSize,
      })
      .select()
      .single();

    if (proofError) throw new Error(proofError.message);

    // 2. Update payment status to pending
    const { error: paymentError } = await context.supabase
      .from("payments")
      .update({ status: "pending" })
      .eq("id", input.paymentId);

    if (paymentError) throw new Error(paymentError.message);

    return proof;
  });

// --- Admin ---

export const adminGetPendingPayments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ context }) => {
    const { data: payments, error: paymentsError } = await context.supabase
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false });

    if (paymentsError) throw new Error(paymentsError.message);
    if (payments.length === 0) return [];

    const paymentIds = payments.map((payment) => payment.id);
    const orderIds = [...new Set(payments.map((payment) => payment.order_id))];
    const [
      { data: orders, error: ordersError },
      { data: proofs, error: proofsError },
      { data: receipts, error: receiptsError },
    ] = await Promise.all([
      context.supabase
        .from("orders")
        .select("id, order_number, customer_name, usd_mmk_rate")
        .in("id", orderIds),
      context.supabase.from("payment_proofs").select("*").in("payment_id", paymentIds),
      context.supabase
        .from("order_receipts")
        .select("order_id, receipt_number")
        .in("order_id", orderIds),
    ]);

    if (ordersError) throw new Error(ordersError.message);
    if (proofsError) throw new Error(proofsError.message);
    if (receiptsError) throw new Error(receiptsError.message);

    const ordersById = new Map(orders.map((order) => [order.id, order]));
    const receiptNumbersByOrderId = new Map(
      receipts.map((receipt) => [receipt.order_id, receipt.receipt_number]),
    );
    const proofsByPaymentId = new Map<string, typeof proofs>();
    for (const proof of proofs) {
      const current = proofsByPaymentId.get(proof.payment_id) ?? [];
      current.push(proof);
      proofsByPaymentId.set(proof.payment_id, current);
    }

    return payments.map((payment) => ({
      ...payment,
      order: (() => {
        const order = ordersById.get(payment.order_id);
        return order
          ? {
              order_number: order.order_number,
              customer_name: order.customer_name,
              usd_mmk_rate: order.usd_mmk_rate,
              receiptNumber: receiptNumbersByOrderId.get(order.id) ?? null,
            }
          : null;
      })(),
      payment_proofs: proofsByPaymentId.get(payment.id) ?? [],
    }));
  });

// Signed URL for a private payment proof (admin only)
export const adminGetProofSignedUrl = createServerFn({ method: "POST" })
  .validator((data) => z.object({ path: z.string().min(1) }).parse(data))
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    // Accept either a raw storage path or a stored public/absolute URL
    let path = input.path;
    const marker = "/payment-proofs/";
    const idx = path.indexOf(marker);
    if (idx !== -1) path = path.slice(idx + marker.length);
    path = path.replace(/^\/+/, "");

    const { data, error } = await context.supabase.storage
      .from("payment-proofs")
      .createSignedUrl(path, 60 * 10);

    if (error) return { url: null as string | null, error: error.message };
    return { url: data?.signedUrl ?? null, error: null as string | null };
  });

// Admin-only edit of legitimate payment information
export const adminUpdatePaymentInfo = createServerFn({ method: "POST" })
  .validator((data) =>
    z
      .object({
        paymentId: z.string().uuid(),
        method: z.string().min(1).optional(),
        amount: z.number().nonnegative().optional(),
        currency: z.string().min(1).optional(),
        transaction_id: z.string().nullable().optional(),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { paymentId, ...fields } = input;
    if (
      fields.method === undefined &&
      fields.amount === undefined &&
      fields.currency === undefined &&
      fields.transaction_id === undefined
    ) {
      return { success: true };
    }

    const patch = {
      ...(fields.method === undefined ? {} : { method: fields.method }),
      ...(fields.amount === undefined ? {} : { amount: fields.amount }),
      ...(fields.currency === undefined ? {} : { currency: fields.currency }),
      ...(fields.transaction_id === undefined ? {} : { transaction_id: fields.transaction_id }),
      updated_at: new Date().toISOString(),
    };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("payments").update(patch).eq("id", paymentId);

    if (error) throw new Error(error.message);
    return { success: true };
  });

export const adminProcessPayment = createServerFn({ method: "POST" })
  .validator((data) =>
    z
      .object({
        paymentId: z.string(),
        status: z.enum(["confirmed", "rejected"]),
        notes: z.string().optional(),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth, adminOnly])
  .handler(async ({ data: input, context }) => {
    const { data: payment, error: paymentError } = await context.supabase
      .from("payments")
      .select("order_id")
      .eq("id", input.paymentId)
      .maybeSingle();
    if (paymentError) throw new Error(paymentError.message);
    if (!payment) throw new Error("Payment not found");

    // Payment, order, history, and automatic receipt are committed together.
    // If receipt creation fails, the entire confirmation is rolled back.
    const { data: rows, error: processError } = await context.supabase.rpc(
      "process_order_payment",
      {
        p_payment_id: input.paymentId,
        p_status: input.status,
        ...(input.notes === undefined ? {} : { p_notes: input.notes }),
      },
    );

    if (processError) throw new Error(processError.message);
    const result = rows?.[0];
    if (!result) throw new Error("Payment processing returned no result");

    // Customer notification remains best-effort and runs after the transaction.
    try {
      const { data: order } = await context.supabase
        .from("orders")
        .select("order_number, customer_email, customer_name")
        .eq("id", result.order_id)
        .maybeSingle();

      if (order?.customer_email) {
        const { sendPaymentResultEmail } = await import("./email.server");
        await sendPaymentResultEmail({
          to: order.customer_email,
          customerName: order.customer_name,
          orderNumber: order.order_number,
          orderId: result.order_id,
          confirmed: input.status === "confirmed",
          notes: input.notes ?? null,
        });
      }
    } catch (err) {
      console.error("[email] payment result notification failed:", err);
    }

    return {
      success: true,
      orderId: result.order_id,
      receiptNumber: result.receipt_number ?? null,
    };
  });

// Ensure a payment record exists for an order (customer, after placing order)
export const ensureOrderPayment = createServerFn({ method: "POST" })
  .validator((data) => z.object({ orderId: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const { data: order, error: orderError } = await context.supabase
      .from("orders")
      .select("id, total_amount_mmk, payment_method, user_id")
      .eq("id", input.orderId)
      .eq("user_id", context.userId)
      .maybeSingle();

    if (orderError) throw new Error(orderError.message);
    if (!order) throw new Error("Order not found");

    const { data: existing, error: existingError } = await context.supabase
      .from("payments")
      .select("id")
      .eq("order_id", order.id)
      .maybeSingle();

    if (existingError) throw new Error(existingError.message);
    if (existing) return { paymentId: existing.id };

    const { data: created, error: createError } = await context.supabase
      .from("payments")
      .insert({
        order_id: order.id,
        amount: order.total_amount_mmk,
        currency: "MMK",
        method: order.payment_method,
        status: "pending",
      })
      .select("id")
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
    const { error: proofError } = await supabaseAdmin
      .from("payment_proofs")
      .delete()
      .eq("payment_id", input.paymentId);
    if (proofError) throw new Error(proofError.message);

    const { error } = await supabaseAdmin.from("payments").delete().eq("id", input.paymentId);
    if (error) throw new Error(error.message);
    return { success: true };
  });
