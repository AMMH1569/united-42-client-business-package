import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

const productFilterSchema = z.object({
  searchTerm: z.string().optional(),
  brandId: z.string().optional(),
  categoryId: z.string().optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  origin: z.string().optional(),
  isFeatured: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  sortBy: z.enum(['featured', 'newest', 'price_low', 'price_high', 'name_asc', 'name_desc']).default('featured'),
  page: z.number().default(1),
  pageSize: z.number().default(20),
});

export const getProducts = createServerFn({ method: "GET" })
  .inputValidator((data) => productFilterSchema.parse(data))
  .handler(async ({ data: filters }) => {
    let query = supabase
      .from('products')
      .select(`
        *,
        brand:brands(name, slug),
        category:categories(name, slug),
        images:product_images(*)
      `, { count: 'exact' });

    if (filters.searchTerm) {
      query = query.or(`name.ilike.%${filters.searchTerm}%,sku.ilike.%${filters.searchTerm}%,search_keywords.cs.{${filters.searchTerm}}`);
    }
    if (filters.brandId) query = query.eq('brand_id', filters.brandId);
    if (filters.categoryId) query = query.eq('category_id', filters.categoryId);
    // Note: 'price' is a placeholder, actual field might be price_usd or similar
    // Using 'price' as requested for the catalog logic
    if (filters.minPrice) query = query.gte('price' as any, filters.minPrice);
    if (filters.maxPrice) query = query.lte('price' as any, filters.maxPrice);
    if (filters.origin) query = query.eq('origin' as any, filters.origin);
    
    // Casting to any to bypass temporary type mismatches while migrations sync
    if (filters.isFeatured) query = query.eq('is_featured' as any, true);
    if (filters.isNewArrival) query = query.eq('is_new_arrival' as any, true);

    const from = (filters.page - 1) * filters.pageSize;
    const to = from + filters.pageSize - 1;
    query = query.range(from, to);

    switch (filters.sortBy) {
      case 'newest': query = query.order('created_at', { ascending: false }); break;
      case 'price_low': query = query.order('price' as any, { ascending: true }); break;
      case 'price_high': query = query.order('price' as any, { ascending: false }); break;
      case 'name_asc': query = query.order('name', { ascending: true }); break;
      case 'name_desc': query = query.order('name', { ascending: false }); break;
      default: query = query.order('is_featured' as any, { ascending: false });
    }

    const { data, count, error } = await query;
    if (error) throw new Error(error.message);
    return { products: data as any[], total: count || 0 };
  });

export const getProductBySlug = createServerFn({ method: "GET" })
  .inputValidator((data) => z.string().parse(data))
  .handler(async ({ data: slug }) => {
    const { data: product, error } = await supabase
      .from('products')
      .select(`
        *,
        brand:brands(*),
        category:categories(*),
        images:product_images(*),
        specifications:product_specifications(*)
      `)
      .eq('slug', slug)
      .single();

    if (error) throw new Error(error.message);

    // Fetch related products (same category)
    const { data: related } = await supabase
      .from('products')
      .select('*, brand:brands(name), images:product_images(*)')
      .eq('category_id' as any, product.category_id as any)
      .neq('id', product.id)
      .limit(4);

    return { product, related };
  });

export const getBrands = createServerFn({ method: "GET" })
  .handler(async () => {
    const { data, error } = await supabase.from('brands').select('*').order('name');
    if (error) throw new Error(error.message);
    return data;
  });

export const getCategories = createServerFn({ method: "GET" })
  .handler(async () => {
    const { data, error } = await supabase.from('categories').select('*').order('name');
    if (error) throw new Error(error.message);
    return data;
  });
