import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { restrictToRole } from "./auth.server";

// --- Profiles ---

import { cache } from "react";

export const getProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const fetchProfile = cache(async (userId: string) => {
      const { data, error } = await context.supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      if (error) throw new Error(error.message);
      return data;
    });

    return fetchProfile(context.userId);
  });

export const updateProfile = createServerFn({ method: "POST" })
  .validator((data) =>
    z
      .object({
        full_name: z.string().nullable().optional(),
        avatar_url: z.string().nullable().optional(),
        phone: z.string().nullable().optional(),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const update = {
      ...(input.full_name === undefined ? {} : { full_name: input.full_name }),
      ...(input.avatar_url === undefined ? {} : { avatar_url: input.avatar_url }),
      ...(input.phone === undefined ? {} : { phone: input.phone }),
    };
    const { data, error } = await context.supabase
      .from("profiles")
      .update(update)
      .eq("id", context.userId)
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
      .from("addresses")
      .select("*")
      .eq("user_id", context.userId)
      .order("is_default", { ascending: false });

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
  country: z.string().default("Myanmar"),
  is_default: z.boolean().default(false),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
});

export const addAddress = createServerFn({ method: "POST" })
  .validator((data) => addressSchema.parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    // If setting as default, unset others first
    if (input.is_default) {
      await context.supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", context.userId);
    }

    const { data, error } = await context.supabase
      .from("addresses")
      .insert({
        label: input.label ?? null,
        full_name: input.full_name,
        phone: input.phone,
        address_line1: input.address_line1,
        address_line2: input.address_line2 ?? null,
        city: input.city,
        state: input.state ?? null,
        postal_code: input.postal_code ?? null,
        country: input.country,
        is_default: input.is_default,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
        user_id: context.userId,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  });

export const deleteAddress = createServerFn({ method: "POST" })
  .validator((data) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const { error } = await context.supabase
      .from("addresses")
      .delete()
      .eq("id", input.id)
      .eq("user_id", context.userId);

    if (error) throw new Error(error.message);
    return { success: true };
  });

// --- Orders ---

export const getOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const email = context.claims.email;
    const filter = email
      ? `user_id.eq.${context.userId},customer_email.eq.${email}`
      : `user_id.eq.${context.userId}`;

    const { data, error } = await context.supabase
      .from("orders")
      .select(
        `
        *,
        order_items (*)
      `,
      )
      .or(filter)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  });

export const getOrderDetails = createServerFn({ method: "GET" })
  .validator((data) => z.object({ orderNumber: z.string() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const email = context.claims.email;
    const filter = email
      ? `user_id.eq.${context.userId},customer_email.eq.${email}`
      : `user_id.eq.${context.userId}`;

    const { data, error } = await context.supabase
      .from("orders")
      .select(
        `
        *,
        order_items (
          *,
          product:products (id, slug, name, images, volume_ml, product_images (url, alt_text, is_main, sort_order, display_order))
        ),
        payments (*),
        order_status_history (
          *,
          changed_by_profile:profiles(full_name)
        )
      `,
      )
      .eq("order_number", input.orderNumber)
      .or(filter)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) throw new Error("Order not found");
    // Normalize images: many products store photos in product_images, not the images array.
    for (const item of data.order_items ?? []) {
      const p = item.product;
      if (!p) continue;
      const gallery = [...(p.product_images ?? [])]
        .sort(
          (a, b) =>
            Number(b.is_main) - Number(a.is_main) ||
            (a.sort_order ?? a.display_order ?? 0) - (b.sort_order ?? b.display_order ?? 0),
        )
        .map((pi) => pi.url);
      if (!p.images?.length && gallery.length) p.images = gallery;
    }
    return data;
  });

export const cancelOwnOrder = createServerFn({ method: "POST" })
  .validator((data) =>
    z
      .object({
        orderId: z.string().uuid(),
        reason: z.string().max(500).optional(),
      })
      .parse(data),
  )
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    const { error } = await context.supabase.rpc("cancel_own_order", {
      p_order_id: input.orderId,
      ...(input.reason === undefined ? {} : { p_reason: input.reason }),
    });

    if (error) throw new Error(error.message);
    return { success: true };
  });

// --- Wishlist ---

export const getWishlist = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // Ensure wishlist exists for user
    let { data: wishlist } = await context.supabase
      .from("wishlists")
      .select("id")
      .eq("user_id", context.userId)
      .maybeSingle();

    if (!wishlist) {
      const { data: newWishlist } = await context.supabase
        .from("wishlists")
        .insert({ user_id: context.userId })
        .select("id")
        .single();
      wishlist = newWishlist;
    }

    if (!wishlist) return [];

    const { data, error } = await context.supabase
      .from("wishlist_items")
      .select(
        `
        *,
        product:products (*, brands(*), images:product_images(*))
      `,
      )
      .eq("wishlist_id", wishlist.id);

    if (error) throw new Error(error.message);
    return data;
  });

export const toggleWishlist = createServerFn({ method: "POST" })
  .validator((data) => z.object({ product_id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    // Ensure wishlist exists
    let { data: wishlist } = await context.supabase
      .from("wishlists")
      .select("id")
      .eq("user_id", context.userId)
      .maybeSingle();

    if (!wishlist) {
      const { data: newWishlist } = await context.supabase
        .from("wishlists")
        .insert({ user_id: context.userId })
        .select("id")
        .single();
      wishlist = newWishlist;
    }

    if (!wishlist) throw new Error("Could not find or create wishlist");

    const { data: existing } = await context.supabase
      .from("wishlist_items")
      .select("id")
      .eq("wishlist_id", wishlist.id)
      .eq("product_id", input.product_id)
      .maybeSingle();

    if (existing) {
      await context.supabase.from("wishlist_items").delete().eq("id", existing.id);
      return { added: false };
    } else {
      await context.supabase.from("wishlist_items").insert({
        wishlist_id: wishlist.id,
        product_id: input.product_id,
      });
      return { added: true };
    }
  });

// --- Additional Account Actions ---

export const setDefaultAddress = createServerFn({ method: "POST" })
  .validator((data) => z.object({ id: z.string() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data: input, context }) => {
    // Unset current default
    await context.supabase
      .from("addresses")
      .update({ is_default: false })
      .eq("user_id", context.userId);

    // Set new default
    const { error } = await context.supabase
      .from("addresses")
      .update({ is_default: true })
      .eq("id", input.id)
      .eq("user_id", context.userId);

    if (error) throw new Error(error.message);
    return { success: true };
  });

// --- Admin ---

export const getUserRole = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);

    if (error) throw new Error(error.message);
    const hasAdmin = data?.some((r) => r.role === "admin");
    return hasAdmin ? "admin" : "user";
  });

export const getAdminStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth, restrictToRole(["admin", "super_admin"])])
  .handler(async ({ context }) => {
    // This is a privileged operation
    const [products, orders, customers] = await Promise.all([
      context.supabase.from("products").select("id", { count: "exact", head: true }),
      context.supabase.from("orders").select("id", { count: "exact", head: true }),
      context.supabase.from("profiles").select("id", { count: "exact", head: true }),
    ]);

    return {
      productsCount: products.count || 0,
      ordersCount: orders.count || 0,
      customersCount: customers.count || 0,
    };
  });
