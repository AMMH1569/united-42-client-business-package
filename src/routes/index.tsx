import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/home/Hero";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";

const getStats = createServerFn({ method: "GET" }).handler(async () => {
  const [products, brands, categories] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("brands").select("id", { count: "exact", head: true }),
    supabase.from("categories").select("id", { count: "exact", head: true }),
  ]);

  return {
    products: products.count || 0,
    brands: brands.count || 0,
    categories: categories.count || 0,
  };
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "UNITED 42 | Premium International Liquor Merchant Myanmar" },
      { name: "description", content: "Myanmar's premier international liquor merchant. We supply premium spirits, whiskies, and fine wines for retail and wholesale customers across Yangon." },
      { property: "og:title", content: "UNITED 42 | Premium International Liquor Merchant" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["stats"],
      queryFn: () => getStats(),
    });
  },
});

function Index() {
  const { data: stats } = useSuspenseQuery({
    queryKey: ["stats"],
    queryFn: () => getStats(),
  });

  return (
    <div className="flex flex-col gap-20 pb-20">
      <Hero />

      {/* Stats Section */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="grid grid-cols-2 gap-8 border-y border-border/50 py-12 md:grid-cols-4 lg:gap-16">
          <div className="text-center">
            <p className="font-serif text-3xl font-medium text-primary md:text-4xl">{stats.products}+</p>
            <p className="mt-2 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">Products</p>
          </div>
          <div className="text-center">
            <p className="font-serif text-3xl font-medium text-primary md:text-4xl">{stats.brands}</p>
            <p className="mt-2 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">Premium Brands</p>
          </div>
          <div className="text-center">
            <p className="font-serif text-3xl font-medium text-primary md:text-4xl">{stats.categories}</p>
            <p className="mt-2 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">Categories</p>
          </div>
          <div className="text-center">
            <p className="font-serif text-3xl font-medium text-primary md:text-4xl">24/7</p>
            <p className="mt-2 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">Wholesale Access</p>
          </div>
        </div>
      </section>

      {/* Category Section Placeholder */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-medium md:text-5xl">Every aisle, one invoice</h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Combine products from all categories into a single order. Retail or wholesale, we handle the logistics.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Categories will be mapped here */}
          <div className="group relative aspect-4/5 overflow-hidden rounded-lg bg-accent/20">
            <div className="absolute inset-0 z-10 flex flex-col justify-end p-8 transition-transform duration-500 group-hover:translate-y-[-8px]">
              <h3 className="mb-2 text-2xl font-bold">Spirits</h3>
              <p className="text-sm text-muted-foreground">Premium whiskies, vodkas, and gins.</p>
            </div>
            <div className="absolute inset-0 bg-linear-to-t from-background/90 via-background/20 to-transparent z-0" />
          </div>
          <div className="group relative aspect-4/5 overflow-hidden rounded-lg bg-accent/20">
            <div className="absolute inset-0 z-10 flex flex-col justify-end p-8 transition-transform duration-500 group-hover:translate-y-[-8px]">
              <h3 className="mb-2 text-2xl font-bold">Wines</h3>
              <p className="text-sm text-muted-foreground">Curated selection from global vineyards.</p>
            </div>
            <div className="absolute inset-0 bg-linear-to-t from-background/90 via-background/20 to-transparent z-0" />
          </div>
          <div className="group relative aspect-4/5 overflow-hidden rounded-lg bg-accent/20">
            <div className="absolute inset-0 z-10 flex flex-col justify-end p-8 transition-transform duration-500 group-hover:translate-y-[-8px]">
              <h3 className="mb-2 text-2xl font-bold">Beverages</h3>
              <p className="text-sm text-muted-foreground">Soft drinks, mixers, and essentials.</p>
            </div>
            <div className="absolute inset-0 bg-linear-to-t from-background/90 via-background/20 to-transparent z-0" />
          </div>
        </div>
      </section>
    </div>
  );
}

