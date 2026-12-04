import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/home/Hero";
import { useSuspenseQuery } from "@tanstack/react-query";
import { TrendingUp, ShieldCheck, Truck, Clock, Search, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Button } from "@/components/ui/button";
import {
  getFeaturedProducts,
  getNewArrivals,
  getActivePromotions,
  getBrands,
  getCategories,
} from "@/lib/catalog.functions";
import { getStats } from "@/lib/store-stats.functions";
import { optimizedImage } from "@/lib/image";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "UNITED 42 | Premium International Liquor Merchant Myanmar" },
      {
        name: "description",
        content:
          "Myanmar's premier international liquor merchant. We supply premium spirits, whiskies, and fine wines for retail and wholesale customers across Yangon.",
      },
      { property: "og:title", content: "UNITED 42 | Premium International Liquor Merchant" },
      {
        property: "og:description",
        content:
          "Discover an exclusive selection of international spirits and luxury beverages in Myanmar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://united42.shop/" },
    ],
    links: [{ rel: "canonical", href: "https://united42.shop/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LiquorStore",
          name: "UNITED 42",
          description: "Premium international liquor merchant in Myanmar",
          url: "https://united42.shop",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Yangon",
            addressCountry: "MM",
          },
          priceRange: "$$",
        }),
      },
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
    <div className="flex flex-col gap-20 pb-24 md:gap-28">
      <Hero />

      {/* Search Section */}
      <section className="mx-auto max-w-7xl px-4 md:px-6 -mt-10 relative z-10 w-full">
        <div className="flex flex-col gap-8 rounded-2xl border border-border/60 bg-card/60 p-6 shadow-[var(--shadow-elegant)] backdrop-blur-xl md:p-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                <Search className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                  Premium Selection
                </span>
                <h2 className="text-xl font-serif">Search our Collection</h2>
              </div>
            </div>

            <div className="relative w-full md:max-w-xl">
              <input
                type="text"
                placeholder="Whisky, Gin, Vodka, Wine..."
                className="w-full rounded-xl border border-border/60 bg-background/60 py-4 pl-5 pr-16 text-base transition-all outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 md:text-lg"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    window.location.href = `/shop?searchTerm=${encodeURIComponent(e.currentTarget.value)}`;
                  }
                }}
              />
              <button
                aria-label="Search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-primary p-2.5 text-primary-foreground transition-transform hover:scale-105"
              >
                <ArrowRight className="h-5 w-5" aria-hidden />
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
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-accent/70">
                  Pricing
                </span>
                <p className="text-sm font-serif">
                  All prices shown in <span className="text-accent font-bold">MMK</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-12">
              <div className="text-center">
                <p className="font-serif text-2xl font-bold text-primary">{stats.products}+</p>
                <p className="text-[8px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                  Spirits
                </p>
              </div>
              <div className="text-center border-l border-border/40 pl-12">
                <p className="font-serif text-2xl font-bold text-primary">{stats.brands}</p>
                <p className="text-[8px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                  Brands
                </p>
              </div>
              <div className="hidden md:block text-center border-l border-border/40 pl-12">
                <p className="font-serif text-2xl font-bold text-primary">24/7</p>
                <p className="text-[8px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                  Wholesale
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-border/50 pb-5">
          <div>
            <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.28em] text-primary/80">
              Collections
            </span>
            <h2 className="font-serif text-3xl font-medium md:text-4xl">Shop by Category</h2>
          </div>
          <Link
            to="/categories"
            className="group flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-primary"
          >
            View All{" "}
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to="/categories/$slug"
              params={{ slug: cat.slug }}
              className="group relative aspect-4/5 overflow-hidden rounded-2xl border border-border/60 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[var(--shadow-elegant)]"
            >
              {cat.image_url ? (
                <img
                  src={optimizedImage(cat.image_url, 600)}
                  alt={cat.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-70 transition-transform duration-500 group-hover:scale-105"
                />
              ) : null}
              <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-transparent" />
              <div className="absolute inset-0 bg-linear-to-br from-primary/12 via-transparent to-transparent transition-opacity duration-300 group-hover:opacity-100 sm:opacity-70" />
              <div className="relative z-10 flex h-full flex-col justify-end gap-2 p-5">
                <h3 className="font-serif text-base font-medium md:text-lg">{cat.name}</h3>
                <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-primary/90">
                  Browse{" "}
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-border/50 pb-5">
          <div>
            <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.28em] text-primary/80">
              Handpicked
            </span>
            <h2 className="font-serif text-3xl font-medium md:text-4xl">Featured Selection</h2>
          </div>
          <Link
            to="/shop"
            search={{}}
            className="group flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-primary"
          >
            View All{" "}
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Promotions Section */}
      {promotions.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-primary p-8 text-primary-foreground md:p-12">
            <span className="mb-3 block text-[10px] font-bold uppercase tracking-[0.28em] opacity-70">
              Limited offer
            </span>
            <h2 className="mb-3 font-serif text-3xl md:text-4xl">{promotions[0]?.title}</h2>
            <p className="mb-8 max-w-lg text-sm leading-relaxed opacity-85 md:text-base">
              {promotions[0]?.description}
            </p>
            <Button
              asChild
              variant="secondary"
              className="h-12 px-8 text-[11px] font-bold uppercase tracking-[0.18em]"
            >
              <Link to="/promotions">View Offer</Link>
            </Button>
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          </div>
        </section>
      )}

      {/* Wholesale Section */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-card/50 p-8 md:p-16">
          <div className="relative z-10 max-w-2xl">
            <span className="text-[10px] font-bold tracking-[0.3em] text-accent uppercase mb-4 block">
              B2B Solutions
            </span>
            <h2 className="mb-5 font-serif text-3xl font-medium md:text-5xl">
              Partner with UNITED 42
            </h2>
            <p className="mb-9 text-base leading-relaxed text-muted-foreground md:text-lg">
              We provide comprehensive wholesale distribution for hotels, restaurants, and bars
              across Myanmar. Benefit from quantity-based pricing, dedicated account management, and
              reliable Yangon logistics.
            </p>
            <Button
              asChild
              size="lg"
              className="h-13 px-9 text-[11px] font-bold uppercase tracking-[0.18em]"
            >
              <Link to="/wholesale">
                Shop Wholesale <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          {/* Subtle design element */}
          <div className="absolute right-[-10%] top-[-10%] w-96 h-96 rounded-full bg-accent/10 blur-3xl" />
        </div>
      </section>

      {/* Featured Brands */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground/60 mb-4">
            Premium Curated Brands
          </h2>
          <div className="h-px w-20 bg-accent/30 mx-auto" />
        </div>
        <div className="grid grid-cols-2 items-center gap-4 md:grid-cols-6">
          {brands.slice(0, 6).map((brand) => (
            <Link
              key={brand.id}
              to="/brands/$slug"
              params={{ slug: brand.slug }}
              className="flex items-center justify-center rounded-xl border border-border/40 px-4 py-5 text-center opacity-60 transition-all hover:border-primary/40 hover:opacity-100"
            >
              <span className="font-serif text-lg font-medium">{brand.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Service Promises */}
      <section className="mx-auto max-w-7xl px-4 md:px-6 border-t border-border/20 pt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            {
              title: "Quantity-Based Pricing",
              desc: "Competitive rates for both retail enthusiasts and high-volume business partners.",
              icon: <TrendingUp className="h-5 w-5" />,
            },
            {
              title: "Manual Verification",
              desc: "Every transaction is personally reviewed by our team to ensure security and order accuracy.",
              icon: <ShieldCheck className="h-5 w-5" />,
            },
            {
              title: "Yangon Delivery",
              desc: "Fast, temperature-controlled delivery across the city from our local inventory.",
              icon: <Truck className="h-5 w-5" />,
            },
          ].map((p) => (
            <div key={p.title} className="flex gap-6">
              <div className="h-12 w-12 rounded-2xl bg-accent/5 border border-accent/10 flex items-center justify-center text-accent shrink-0">
                {p.icon}
              </div>
              <div>
                <h3 className="font-bold text-sm uppercase tracking-widest mb-2">{p.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed italic">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
