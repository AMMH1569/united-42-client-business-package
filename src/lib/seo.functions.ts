import { cache } from "react";
import { createServerFn } from "@tanstack/react-start";
import { 
  getProductSlugs, 
  getBrands, 
  getCategories 
} from "./catalog.functions";
import { 
  getArticles, 
  getCollections,
  getPromotions
} from "./content.functions";

export const generateSitemap = cache(async function generateSitemap() {
  const handler = async () => {
    const baseUrl = "https://united42.shop";

    
    // Static routes
    const staticRoutes = [
      "",
      "/shop",
      "/wholesale",
      "/articles",
      "/promotions",
      "/categories",
      "/brands",
      "/contact",
      "/about"
    ];

    // Fetch dynamic content in parallel
    const [
      products,
      brands,
      categories,
      articles,
      collections
    ] = await Promise.all([
      getProductSlugs(),
      getBrands(),
      getCategories(),
      getArticles({ data: { limit: 1000 } }),
      getCollections()
    ]);

    const urls: Array<{ url: string; lastmod?: string | null; changefreq: string; priority: number }> = [
      ...staticRoutes.map(route => ({
        url: `${baseUrl}${route}`,
        changefreq: 'daily',
        priority: route === "" ? 1.0 : 0.8
      })),
      ...products.map((p: any) => ({
        url: `${baseUrl}/products/${p.slug}`,
        lastmod: p.updated_at || p.created_at,
        changefreq: 'weekly',
        priority: 0.7
      })),
      ...brands.map((b: any) => ({
        url: `${baseUrl}/brands/${b.slug}`,
        lastmod: b.updated_at || b.created_at,
        changefreq: 'weekly',
        priority: 0.6
      })),
      ...categories.map((c: any) => ({
        url: `${baseUrl}/categories/${c.slug}`,
        lastmod: c.updated_at || c.created_at,
        changefreq: 'weekly',
        priority: 0.6
      })),
      ...articles.map((a: any) => ({
        url: `${baseUrl}/articles/${a.slug}`,
        lastmod: a.published_at || a.created_at,
        changefreq: 'monthly',
        priority: 0.5
      })),
      ...collections.map((col: any) => ({
        url: `${baseUrl}/collections/${col.slug}`,
        lastmod: col.updated_at || col.created_at,
        changefreq: 'weekly',
        priority: 0.6
      }))
    ];

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => [
  `  <url>`,
  `    <loc>${u.url}</loc>`,
  u.lastmod ? `    <lastmod>${new Date(u.lastmod).toISOString().split('T')[0]}</lastmod>` : null,
  `    <changefreq>${u.changefreq}</changefreq>`,
  `    <priority>${u.priority}</priority>`,
  `  </url>`,
].filter(Boolean).join('\n')).join('\n')}
</urlset>`;


    return sitemap;
  };
  return handler();
});

export const generateSitemapFn = createServerFn({ method: "GET" }).handler(() => generateSitemap());
