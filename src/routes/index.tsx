import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getCategories, getProducts, getSettings } from "@/lib/api.functions";
import { formatPrice } from "@/lib/pricing";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["settings"],
        queryFn: () => getSettings(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["categories"],
        queryFn: () => getCategories(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["featured-products"],
        queryFn: () => getProducts({ data: { featured: true, limit: 4 } }),
      }),
    ]);
  },
  head: () => ({
    meta: [
      { title: "UNITED 42 | Premium Imported Liquor & Beverages" },
      { name: "description", content: "Myanmar's premier destination for fine spirits, wines, and imported beverages. Exclusive collections and wholesale pricing." },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: settings } = useSuspenseQuery({
    queryKey: ["settings"],
    queryFn: () => getSettings(),
  });
  const { data: categories } = useSuspenseQuery({
    queryKey: ["categories"],
    queryFn: () => getCategories(),
  });
  const { data: featuredProducts } = useSuspenseQuery({
    queryKey: ["featured-products"],
    queryFn: () => getProducts({ data: { featured: true, limit: 4 } }),
  });

  const usdMmkRate = settings['usd_mmk_rate']?.rate || 5000;

  return (
    <div className="space-y-24 pb-24">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-black/40 z-10" />
        <img 
          src="https://images.unsplash.com/photo-1569701881744-24e5250488f2?q=80&w=2000&auto=format&fit=crop" 
          alt="Premium Spirits"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="container max-w-7xl mx-auto px-4 relative z-20 text-center space-y-8">
          <div className="space-y-4">
            <span className="eyebrow !text-primary/80 !mb-2">Est. 2024</span>
            <h1 className="text-6xl md:text-8xl font-serif font-bold tracking-tight text-white max-w-4xl mx-auto leading-tight">
              Curating the World's <br /> <span className="italic">Finest Imports</span>
            </h1>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8">
            <Link 
              to="/" 
              className="bg-primary text-primary-foreground px-10 py-4 text-[11px] uppercase tracking-widest font-bold hover:bg-primary/90 transition-all card-lift"
            >
              Shop the collection
            </Link>
            <Link 
              to="/" 
              className="border border-white/20 text-white px-10 py-4 text-[11px] uppercase tracking-widest font-bold hover:bg-white/10 transition-all"
            >
              Wholesale enquiry
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Rail */}
      <section className="container max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-end mb-12">
          <div>
            <span className="eyebrow">Selection</span>
            <h2 className="text-4xl font-serif font-bold italic">Featured Arrivals</h2>
          </div>
          <Link to="/" className="text-[11px] uppercase tracking-widest font-bold text-primary hover:underline">
            View all products
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts.map((product) => (
            <div key={product.id} className="group space-y-4 card-lift">
              <div className="image-scale aspect-[3/4] bg-card border border-border/40 relative">
                <img 
                  src={product.images?.[0] || "https://images.unsplash.com/photo-1527281478233-ad172aaaba5b?q=80&w=800&auto=format&fit=crop"} 
                  alt={product.name}
                  className="w-full h-full object-contain p-8"
                  loading="lazy"
                />
                {product.in_stock === false && (
                  <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                    <span className="eyebrow !text-white !m-0">Out of Stock</span>
                  </div>
                )}
              </div>
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{product.brands?.name}</span>
                <h3 className="font-serif text-lg font-bold group-hover:text-primary transition-colors">{product.name}</h3>
                <p className="font-serif text-primary font-medium italic">
                  {formatPrice(product.base_price_usd, usdMmkRate)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Category Grid */}
      <section className="container max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <span className="eyebrow">Collections</span>
          <h2 className="text-5xl font-serif font-bold">Explore by Category</h2>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <Link 
              key={category.id} 
              to="/" 
              className="group relative aspect-square bg-card border border-border/40 overflow-hidden flex flex-col items-center justify-center p-6 text-center hover:border-primary/40 transition-all"
            >
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <h3 className="font-serif text-lg font-bold z-10">{category.name}</h3>
              <span className="text-[9px] uppercase tracking-widest text-muted-foreground mt-2 group-hover:text-primary transition-colors">Browse →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trust Strip */}
      <section className="bg-card border-y border-border py-20">
        <div className="container max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          <div className="space-y-4">
            <span className="eyebrow">Quality</span>
            <h3 className="font-serif text-2xl italic font-bold">100% Authentic Imports</h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">Sourced directly from certified global distributors to guarantee genuine quality.</p>
          </div>
          <div className="space-y-4">
            <span className="eyebrow">Service</span>
            <h3 className="font-serif text-2xl italic font-bold">Nationwide Delivery</h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">Fast, secure, and professional delivery across all states and regions in Myanmar.</p>
          </div>
          <div className="space-y-4">
            <span className="eyebrow">Wholesale</span>
            <h3 className="font-serif text-2xl italic font-bold">Competitive Bulk Pricing</h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">Specialized pricing tiers for restaurants, hotels, and retail partners.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
