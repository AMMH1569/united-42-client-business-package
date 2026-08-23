import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/home/Hero";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentExchangeRate, formatMMK } from "@/lib/commerce.server";
import { TrendingUp, ShieldCheck, Truck, Clock, Search, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Button } from "@/components/ui/button";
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
      context.queryClient.ensureQueryData({
        queryKey: ["featuredProducts"],
        queryFn: () => getFeaturedProducts(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["newArrivals"],
        queryFn: () => getNewArrivals(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["promotions"],
        queryFn: () => getActivePromotions(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["brands"],
        queryFn: () => getBrands(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["categories"],
        queryFn: () => getCategories(),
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

  const { data: featured } = useSuspenseQuery({
    queryKey: ["featuredProducts"],
    queryFn: () => getFeaturedProducts(),
  });

  const { data: arrivals } = useSuspenseQuery({
    queryKey: ["newArrivals"],
    queryFn: () => getNewArrivals(),
  });

  const { data: promotions } = useSuspenseQuery({
    queryKey: ["promotions"],
    queryFn: () => getActivePromotions(),
  });

  const { data: categories } = useSuspenseQuery({
    queryKey: ["categories"],
    queryFn: () => getCategories(),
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

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-12 flex items-end justify-between">
          <h2 className="text-3xl font-serif font-medium md:text-5xl">Shop by Category</h2>
          <Link to="/categories" className="text-xs font-bold uppercase tracking-widest text-accent underline underline-offset-4">View All</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {/* @ts-ignore */}
          {categories.map(cat => (
             <Link key={cat.id} to="/categories/$slug" params={{ slug: cat.slug }} className="group relative aspect-square overflow-hidden rounded-xl bg-accent/10">
               <div className="absolute inset-0 bg-linear-to-t from-black/80 to-transparent z-10 p-6 flex flex-col justify-end">
                  <h3 className="text-white font-serif font-bold text-lg">{cat.name}</h3>
               </div>
             </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-12 flex items-end justify-between">
          <h2 className="text-3xl font-serif font-medium md:text-5xl">Featured Selection</h2>
          <Link to="/shop" className="text-xs font-bold uppercase tracking-widest text-accent underline underline-offset-4">View All</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {/* @ts-ignore */}
          {featured.map(product => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      {/* Promotions Section */}
      {promotions.length > 0 && (
         <section className="mx-auto max-w-7xl px-4 md:px-6">
            <div className="rounded-3xl bg-accent p-12 text-white">
              <h2 className="font-serif text-4xl mb-4">{promotions[0]?.title}</h2>
              <p className="opacity-90 max-w-lg mb-8">{promotions[0]?.description}</p>
              <Button asChild variant="secondary">
                <Link to="/promotions">View Offer</Link>
              </Button>
            </div>
         </section>
      )}

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-12 flex items-end justify-between">
          <h2 className="text-3xl font-serif font-medium md:text-5xl">New Arrivals</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {/* @ts-ignore */}
          {arrivals.map(product => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      {/* Service Promises */}
      <section className="mx-auto max-w-7xl px-4 md:px-6 border-t border-border/20 pt-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {[
              { title: "Manual Verification", desc: "For all payments" },
              { title: "Yangon Delivery", desc: "Reliable & Fast" },
              { title: "Local Stock", desc: "Ready for Dispatch" },
              { title: "Premium Spirits", desc: "International Quality" },
              { title: "Support", desc: "Expert Assistance" }
            ].map(p => (
              <div key={p.title} className="text-center">
                <h4 className="font-bold text-sm uppercase tracking-widest">{p.title}</h4>
                <p className="text-xs text-muted-foreground mt-1">{p.desc}</p>
              </div>
            ))}
        </div>
      </section>

    </div>
  );
}
