import { products } from "@/data/products";
import { categories } from "@/data/categories";
import { brands } from "@/data/brands";

export const getProductBySlug = (slug: string) => products.find((p) => p.slug === slug);
export const getProductsByCategory = (categorySlug: string) => products.filter((p) => p.category === categorySlug);
export const getProductsByBrand = (brandSlug: string) => products.filter((p) => p.brand === brandSlug);
export const getFeaturedProducts = () => products.filter((p) => p.isFeatured);
export const getCategoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);
export const getBrandBySlug = (slug: string) => brands.find((b) => b.slug === slug);
