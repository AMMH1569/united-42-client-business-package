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
      { property: "og:description", content: "Discover an exclusive selection of international spirits and luxury beverages in Myanmar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    script: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LiquorStore",
          "name": "UNITED 42",
          "description": "Premium international liquor merchant in Myanmar",
          "url": "https://united42.lovable.app",
          "address": {
            "@type": "PostalAddress",
            "addressLocality": "Yangon",
            "addressCountry": "MM"
          },
          "priceRange": "$$"
        })
      }
    ]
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

  const { data: brands } = useSuspenseQuery({
    queryKey: ["brands"],
    queryFn: () => getBrands(),
  });


  return (
    <div className="flex flex-col gap-20 pb-20">
      <Hero />

      {/* Search Section */}
      <section className="mx-auto max-w-7xl px-4 md:px-6 -mt-10 relative z-10 w-full">
        <div className="bg-card/40 backdrop-blur-xl border border-accent/20 rounded-2xl p-6 md:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex flex-col gap-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                <Search className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">Premium Selection</span>
                <h2 className="text-xl font-serif">Search our Collection</h2>
              </div>
            </div>
            
            <div className="relative w-full md:max-w-xl">
               <input 
                  type="text" 
                  placeholder="Whisky, Gin, Vodka, Wine..."
                  className="w-full bg-background/50 border border-border/40 rounded-xl py-4 pl-6 pr-16 text-lg focus:outline-none focus:border-accent transition-all"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      window.location.href = `/shop?searchTerm=${encodeURIComponent(e.currentTarget.value)}`;
                    }
                  }}
               />
               <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-accent p-2 rounded-lg text-white">
                  <ArrowRight className="h-5 w-5" />
               </button>
            </div>
          </div>

          <div className="h-px bg-border/20 w-full" />

          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-accent/70">Live Rate</span>
                <p className="text-sm font-serif">$1 USD = <span className="text-accent font-bold">{formatMMK(rate)}</span> MMK</p>

              </div>
            </div>

            <div className="flex items-center gap-12">
               <div className="text-center">
                  <p className="font-serif text-2xl font-bold text-primary">{stats.products}+</p>
                  <p className="text-[8px] font-bold tracking-[0.2em] text-muted-foreground uppercase">Spirits</p>
               </div>
               <div className="text-center border-l border-border/40 pl-12">
                  <p className="font-serif text-2xl font-bold text-primary">{stats.brands}</p>
                  <p className="text-[8px] font-bold tracking-[0.2em] text-muted-foreground uppercase">Brands</p>
               </div>
               <div className="hidden md:block text-center border-l border-border/40 pl-12">
                  <p className="font-serif text-2xl font-bold text-primary">24/7</p>
                  <p className="text-[8px] font-bold tracking-[0.2em] text-muted-foreground uppercase">Wholesale</p>
               </div>
            </div>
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
          <Link to="/shop" search={{}} className="text-xs font-bold uppercase tracking-widest text-accent underline underline-offset-4">View All</Link>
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

      {/* Wholesale Section */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="rounded-3xl border border-accent/20 bg-accent/5 p-12 md:p-20 overflow-hidden relative">
          <div className="relative z-10 max-w-2xl">
            <span className="text-[10px] font-bold tracking-[0.3em] text-accent uppercase mb-4 block">B2B Solutions</span>
            <h2 className="text-4xl md:text-6xl font-serif font-medium mb-6">Partner with UNITED 42</h2>
            <p className="text-lg text-muted-foreground mb-10 leading-relaxed italic">
              We provide comprehensive wholesale distribution for hotels, restaurants, and bars across Myanmar. 
              Benefit from quantity-based pricing, dedicated account management, and reliable Yangon logistics.
            </p>
            <Button asChild size="lg" className="h-14 px-10 text-xs font-bold uppercase tracking-widest">
              <Link to="/wholesale">Shop Wholesale <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
          {/* Subtle design element */}
          <div className="absolute right-[-10%] top-[-10%] w-96 h-96 rounded-full bg-accent/10 blur-3xl" />
        </div>
      </section>

      {/* Featured Brands */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground/60 mb-4">Premium Curated Brands</h2>
          <div className="h-px w-20 bg-accent/30 mx-auto" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-12 items-center">
           {/* @ts-ignore */}
           {brands.slice(0, 6).map(brand => (
             <Link key={brand.id} to="/brands/$slug" params={{ slug: brand.slug }} className="grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all flex flex-col items-center gap-2">
                <span className="font-serif font-bold text-xl">{brand.name}</span>
             </Link>
           ))}
        </div>
      </section>

      {/* Service Promises */}
      <section className="mx-auto max-w-7xl px-4 md:px-6 border-t border-border/20 pt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { title: "Quantity-Based Pricing", desc: "Competitive rates for both retail enthusiasts and high-volume business partners.", icon: <TrendingUp className="h-5 w-5" /> },
              { title: "Manual Verification", desc: "Every transaction is personally reviewed by our team to ensure security and order accuracy.", icon: <ShieldCheck className="h-5 w-5" /> },
              { title: "Yangon Delivery", desc: "Fast, temperature-controlled delivery across the city from our local inventory.", icon: <Truck className="h-5 w-5" /> }
            ].map(p => (
              <div key={p.title} className="flex gap-6">
                <div className="h-12 w-12 rounded-2xl bg-accent/5 border border-accent/10 flex items-center justify-center text-accent shrink-0">
                  {p.icon}
                </div>
                <div>
                  <h4 className="font-bold text-sm uppercase tracking-widest mb-2">{p.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed italic">{p.desc}</p>
                </div>
              </div>
            ))}
        </div>
      </section>


    </div>
  );
}
