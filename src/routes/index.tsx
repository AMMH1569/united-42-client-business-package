import { createFileRoute, Link } from "@tanstack/react-router";
import { getFeaturedProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ArrowRight, Star, Truck, ShieldCheck, BadgeCheck } from "lucide-react";
import { categories } from "@/data/categories";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const featuredProducts = getFeaturedProducts();

  return (
    <div className="space-y-24 pb-24">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1470337458703-46ad1756a187?q=80&w=2000&auto=format&fit=crop" 
            alt="Hero background" 
            className="w-full h-full object-cover brightness-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm text-primary text-[10px] font-bold uppercase tracking-[0.3em]">
              <Star className="w-3 h-3 fill-primary" />
              Est. 1982 • Premium Quality
            </div>
            
            <h1 className="text-6xl md:text-8xl font-serif font-bold leading-[0.9] tracking-tighter">
              The Art of <br />
              <span className="text-primary italic">Fine Spirits</span>
            </h1>
            
            <p className="text-lg text-muted-foreground leading-relaxed max-w-lg">
              Explore our curated collection of world-class whiskies, wines, and spirits imported exclusively for Myanmar's most discerning palates.
            </p>
            
            <div className="flex flex-wrap gap-4 pt-4">
              <Link 
                to="/shop" 
                className="px-8 py-4 bg-primary text-primary-foreground font-bold uppercase tracking-widest text-sm rounded-md hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                Shop Collection
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link 
                to="/wholesale" 
                className="px-8 py-4 border border-white/20 hover:border-primary/50 transition-colors font-bold uppercase tracking-widest text-sm rounded-md"
              >
                Wholesale Inquiry
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4">
        <div className="flex justify-between items-end mb-12">
          <div className="space-y-2">
            <p className="text-primary text-[10px] font-bold uppercase tracking-[0.3em]">Editor's Choice</p>
            <h2 className="text-4xl font-serif font-bold">Featured Spirits</h2>
          </div>
          <Link to="/shop" className="text-sm font-bold uppercase tracking-widest flex items-center gap-2 hover:text-primary transition-colors pb-1 border-b border-primary/20">
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Categories Grid */}
      <section className="bg-secondary/20 py-24">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-serif font-bold">Browse by Category</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Discover our wide range of premium beverages, from rare single malts to exclusive vintage wines.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Link 
                key={category.id}
                to="/categories/$slug"
                params={{ slug: category.slug }}
                className="group relative h-80 overflow-hidden rounded-xl border border-white/5"
              >
                <img 
                  src={category.image} 
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-6 left-6 space-y-2">
                  <h3 className="text-2xl font-serif font-bold text-white">{category.name}</h3>
                  <p className="text-xs text-white/60 uppercase tracking-widest flex items-center gap-2 group-hover:text-primary transition-colors">
                    Explore Now
                    <ArrowRight className="w-3 h-3" />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 border-y border-white/5 py-16">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="p-4 bg-primary/10 rounded-full">
              <ShieldCheck className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-serif font-bold">100% Authentic</h3>
            <p className="text-sm text-muted-foreground">Every bottle in our collection is guaranteed authentic, imported directly from authorized distributors.</p>
          </div>

          <div className="flex flex-col items-center text-center space-y-4">
            <div className="p-4 bg-primary/10 rounded-full">
              <Truck className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-serif font-bold">Safe Delivery</h3>
            <p className="text-sm text-muted-foreground">Specialized packaging and handling ensure your premium beverages arrive in perfect condition across Myanmar.</p>
          </div>

          <div className="flex flex-col items-center text-center space-y-4">
            <div className="p-4 bg-primary/10 rounded-full">
              <BadgeCheck className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-serif font-bold">Expert Selection</h3>
            <p className="text-sm text-muted-foreground">Our spirits are curated by experts with decades of experience in the international beverage industry.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
