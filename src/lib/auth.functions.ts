import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { restrictToRole } from "./auth.server";
import { supabase } from "@/integrations/supabase/client";

// Helper to handle exactOptionalPropertyTypes and null vs undefined
const cleanForDb = <T extends object>(obj: T): T => {
  const newObj = { ...obj } as any;
  Object.keys(newObj).forEach(key => {
    if (newObj[key] === undefined) {
      delete newObj[key];
    }
  });
  return newObj;
};


// --- Profiles ---

export const getProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from('profiles')
      .select('*')
      .eq('id', context.userId)
      .single();
      
    if (error) throw new Error(error.message);
    return data;
  });

export const updateProfile = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({
    full_name: z.string().nullable().optional(),
    avatar_url: z.string().nullable().optional(),
    phone: z.string().nullable().optional(),
  }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const cleanedInput = cleanForDb(input);
    const { data, error } = await context.supabase
      .from('profiles')
      .update(cleanedInput as any)
      .eq('id', context.userId)
      .select()
      .single();
      
    if (error) throw new Error(error.message);
    return data;
  });

// --- Addresses ---

export const getAddresses = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from('addresses')
      .select('*')
      .eq('user_id', context.userId)
      .order('is_default', { ascending: false });
      
    if (error) throw new Error(error.message);
    return data;
  });

const addressSchema = z.object({
  label: z.string().nullable().optional(),
  full_name: z.string().min(1),
  phone: z.string().min(1),
  address_line1: z.string().min(1),
  address_line2: z.string().nullable().optional(),
  city: z.string().min(1),
  state: z.string().nullable().optional(),
  postal_code: z.string().nullable().optional(),
  country: z.string().default('Myanmar'),
  is_default: z.boolean().default(false),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
});

export const addAddress = createServerFn({ method: "POST" })
  .inputValidator((data) => addressSchema.parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    // If setting as default, unset others first
    if (input.is_default) {
      await context.supabase
        .from('addresses')
        .update({ is_default: false } as any)
        .eq('user_id', context.userId);
    }

    const cleanedInput = cleanForDb(input);
    const { data, error } = await context.supabase
      .from('addresses')
      .insert({ ...cleanedInput, user_id: context.userId } as any)
      .select()
      .single();
      
    if (error) throw new Error(error.message);
    return data;
  });

export const deleteAddress = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const { error } = await context.supabase
      .from('addresses')
      .delete()
      .eq('id', input.id)
      .eq('user_id', context.userId);
      
    if (error) throw new Error(error.message);
    return { success: true };
  });

// --- Orders ---

export const getOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (!context.claims.email) {
      throw new Error('Unauthorized: No email associated with account');
    }
    // We filter by customer_email which is tied to the auth user
    const { data, error } = await context.supabase
      .from('orders')
      .select(`
        *,
        order_items (*)
      `)
      .eq('customer_email', context.claims.email)
      .order('created_at', { ascending: false });
      
    if (error) throw new Error(error.message);
    return data;
  });

// --- Wishlist ---

export const getWishlist = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from('wishlist')
      .select(`
        *,
        product:products (*)
      `)
      .eq('user_id', context.userId);
      
    if (error) throw new Error(error.message);
    return data;
  });

export const toggleWishlist = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ product_id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const { data: existing } = await context.supabase
      .from('wishlist')
      .select('id')
      .eq('user_id', context.userId)
      .eq('product_id', input.product_id)
      .maybeSingle();

    if (existing) {
      await context.supabase
        .from('wishlist')
        .delete()
        .eq('id', existing.id);
      return { added: false };
    } else {
      await context.supabase
        .from('wishlist')
        .insert({
          user_id: context.userId,
          product_id: input.product_id
        } as any);
      return { added: true };
    }
  });

// --- Admin ---

export const getAdminStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, restrictToRole(['admin', 'super_admin'])])
  .handler(async ({ context }) => {
    // This is a privileged operation
    const [products, orders, customers] = await Promise.all([
      context.supabase.from('products').select('id', { count: 'exact', head: true }),
      context.supabase.from('orders').select('id', { count: 'exact', head: true }),
      context.supabase.from('profiles').select('id', { count: 'exact', head: true }),
    ]);

    return {
      productsCount: products.count || 0,
      ordersCount: orders.count || 0,
      customersCount: customers.count || 0,
    };
  });

// --- Public / Utilities ---

export const getExchangeRate = createServerFn({ method: "GET" })
  .handler(async () => {
    const { data, error } = await supabase
      .from('exchange_rates')
      .select('rate')
      .eq('from_currency', 'USD')
      .eq('to_currency', 'MMK')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();
      
    if (error) throw new Error(error.message);
    return data?.rate || 3500; // Fallback rate
  });

