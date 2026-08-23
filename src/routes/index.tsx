import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/home/Hero";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentExchangeRate, formatMMK } from "@/lib/commerce.server";
import { TrendingUp, ShieldCheck, Truck, Clock, Search, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { ProductCard } from "@/components/catalog/ProductCard";
import { getFeaturedProducts, getNewArrivals, getActivePromotions, getBrands, getCategories } from "@/lib/catalog.functions";

const getStats = createServerFn({ method: "GET" }).handler(async () => {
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
    await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["stats"],
        queryFn: () => getStats(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["exchangeRate"],
        queryFn: () => getCurrentExchangeRate(),
      }),
    ]);
  },
});

function Index() {
  const { data: stats } = useSuspenseQuery({
    queryKey: ["stats"],
    queryFn: () => getStats(),
  });

  const { data: rate } = useSuspenseQuery({
    queryKey: ["exchangeRate"],
    queryFn: () => getCurrentExchangeRate(),
  });

  return (
    <div className="flex flex-col gap-20 pb-20">
      <Hero />

      {/* Live Exchange Rate Feature Bar */}
      <section className="mx-auto max-w-7xl px-4 md:px-6 -mt-10 relative z-10">
        <div className="bg-card/40 backdrop-blur-xl border border-accent/20 rounded-2xl p-6 md:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center text-accent">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">Real-time Conversion</span>
              <h2 className="text-xl font-serif">Today's Exchange Rate</h2>
            </div>
          </div>
          
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-serif text-muted-foreground">$1 USD =</span>
            <span className="text-5xl font-serif font-bold text-accent">{formatMMK(rate)}</span>
            <span className="text-2xl font-serif text-muted-foreground">MMK</span>
          </div>

          <div className="hidden md:block h-12 w-[1px] bg-border/40" />

          <div className="flex gap-8">
            <div className="text-center">
              <ShieldCheck className="h-5 w-5 text-accent mx-auto mb-1 opacity-60" />
              <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-bold">Guaranteed</p>
            </div>
            <div className="text-center">
              <Truck className="h-5 w-5 text-accent mx-auto mb-1 opacity-60" />
              <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-bold">Delivery</p>
            </div>
            <div className="text-center">
              <Clock className="h-5 w-5 text-accent mx-auto mb-1 opacity-60" />
              <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-bold">Support</p>
            </div>
          </div>
        </div>
      </section>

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
