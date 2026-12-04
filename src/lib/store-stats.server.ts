export async function fetchStoreStats() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const [products, brands, categories] = await Promise.all([
    supabaseAdmin.from("products").select("id", { count: "exact", head: true }),
    supabaseAdmin.from("brands").select("id", { count: "exact", head: true }),
    supabaseAdmin.from("categories").select("id", { count: "exact", head: true }),
  ]);

  return {
    products: products.count || 0,
    brands: brands.count || 0,
    categories: categories.count || 0,
  };
}
