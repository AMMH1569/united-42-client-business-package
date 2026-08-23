import { createFileRoute, Link, useSearch, useNavigate } from '@tanstack/react-router';
import { products } from '@/data/products';
import { categories } from '@/data/categories';
import { brands } from '@/data/brands';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { 
  Search, 
  SlidersHorizontal, 
  LayoutGrid, 
  List,
  X
} from 'lucide-react';
import { useState, useMemo } from 'react';
import { z } from 'zod';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from '@/components/ui/sheet';

const shopSearchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  sort: z.enum(['featured', 'newest', 'price-asc', 'price-desc', 'name']).optional(),
}).catch({ sort: 'featured' });

type ShopSearch = z.infer<typeof shopSearchSchema>;

export const Route = createFileRoute('/shop/')({
  validateSearch: (search) => shopSearchSchema.parse(search),
  component: ShopPage,
  head: () => ({
    title: 'Shop Premium Spirits | UNITED 42',
    meta: [
      { name: 'description', content: 'Browse our exclusive collection of whisky, cognac, wines, and rare spirits. Premium delivery across Myanmar.' },
      { property: 'og:title', content: 'Shop Premium Spirits | UNITED 42' },
      { property: 'og:description', content: 'Explore the finest selection of premium beverages at UNITED 42.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' }
    ],
  }),
});

function ShopPage() {
  const search = useSearch({ from: '/shop/' });
  const navigate = useNavigate({ from: '/shop/' });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      if (search.q && !p.name.toLowerCase().includes(search.q.toLowerCase())) return false;
      if (search.category && p.categorySlug !== search.category) return false;
      if (search.brand && p.brandSlug !== search.brand) return false;
      const basePrice = p.priceTiers[0]?.unitPrice ?? 0;
      if (search.minPrice && basePrice < search.minPrice) return false;
      if (search.maxPrice && basePrice > search.maxPrice) return false;
      return true;
    }).sort((a, b) => {
      const aPrice = a.priceTiers[0]?.unitPrice || 0;
      const bPrice = b.priceTiers[0]?.unitPrice || 0;
      if (search.sort === 'price-asc') return aPrice - bPrice;
      if (search.sort === 'price-desc') return bPrice - aPrice;
      if (search.sort === 'name') return a.name.localeCompare(b.name);
      if (search.sort === 'newest') return b.id.localeCompare(a.id);
      return 0;
    });
  }, [search]);

  const updateSearch = (updates: Partial<ShopSearch>) => {
    navigate({
      search: (prev) => ({
        ...prev,
        ...updates,
      }),
    });
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Page Header */}
      <div className="bg-surface border-b border-border">
        <div className="container py-12">
          <nav className="flex mb-4 text-xs text-muted-foreground uppercase tracking-widest gap-2">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <span>/</span>
            <span className="text-foreground font-bold">Shop</span>
          </nav>
          <h1 className="text-4xl md:text-5xl font-serif mb-4">The Collection</h1>
          <p className="text-muted-foreground max-w-2xl">
            Browse our full selection of premium spirits, sourced from the world's most prestigious distilleries.
          </p>
        </div>
      </div>

      <div className="container py-12 flex flex-col lg:flex-row gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block w-64 shrink-0 space-y-8 sticky top-32 h-fit">
          <div>
            <h3 className="font-serif text-lg mb-4">Categories</h3>
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => updateSearch({ category: undefined })}
                className={cn("text-sm text-left hover:text-primary transition-colors", !search.category && "text-primary font-bold")}
              >
                All Categories
              </button>
              {categories.map(cat => (
                <button 
                  key={cat.id}
                  onClick={() => updateSearch({ category: cat.slug })}
                  className={cn("text-sm text-left hover:text-primary transition-colors", search.category === cat.slug && "text-primary font-bold")}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-serif text-lg mb-4">Brands</h3>
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => updateSearch({ brand: undefined })}
                className={cn("text-sm text-left hover:text-primary transition-colors", !search.brand && "text-primary font-bold")}
              >
                All Brands
              </button>
              {brands.map(brand => (
                <button 
                  key={brand.id}
                  onClick={() => updateSearch({ brand: brand.slug })}
                  className={cn("text-sm text-left hover:text-primary transition-colors", search.brand === brand.slug && "text-primary font-bold")}
                >
                  {brand.name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid Area */}
        <div className="flex-1 flex flex-col gap-8">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-surface border border-border">
            <div className="flex items-center gap-4">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="lg:hidden gap-2">
                    <SlidersHorizontal className="h-4 w-4" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 bg-background border-r border-border p-8">
                  <SheetHeader className="mb-8">
                    <SheetTitle className="text-2xl font-serif">Filters</SheetTitle>
                  </SheetHeader>
                  <div className="space-y-8">
                    <div>
                      <h3 className="font-serif text-lg mb-4">Categories</h3>
                      <div className="flex flex-col gap-2">
                        {categories.map(cat => (
                          <button 
                            key={cat.id}
                            onClick={() => updateSearch({ category: cat.slug })}
                            className={cn("text-sm py-1 text-left", search.category === cat.slug && "text-primary font-bold")}
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
              
              <span className="text-sm text-muted-foreground">
                Showing <span className="text-foreground font-bold">{filteredProducts.length}</span> products
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1 border-r border-border pr-2 mr-2">
                <Button 
                  variant={viewMode === 'grid' ? 'secondary' : 'ghost'} 
                  size="icon" 
                  className="h-8 w-8"
                  onClick={() => setViewMode('grid')}
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button 
                  variant={viewMode === 'list' ? 'secondary' : 'ghost'} 
                  size="icon" 
                  className="h-8 w-8"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
              
              <select 
                className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer"
                value={search.sort || 'featured'}
                onChange={(e) => updateSearch({ sort: e.target.value as any })}
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name: A-Z</option>
              </select>
            </div>
          </div>

          {/* Active Filters */}
          {(search.category || search.brand || search.q) && (
            <div className="flex flex-wrap gap-2">
              {search.category && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary">
                  Category: {search.category}
                  <button onClick={() => updateSearch({ category: undefined })}><X className="h-3 w-3" /></button>
                </div>
              )}
              {search.brand && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary">
                  Brand: {search.brand}
                  <button onClick={() => updateSearch({ brand: undefined })}><X className="h-3 w-3" /></button>
                </div>
              )}
              {search.q && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary">
                  Search: {search.q}
                  <button onClick={() => updateSearch({ q: undefined })}><X className="h-3 w-3" /></button>
                </div>
              )}
              <button onClick={() => navigate({ search: { sort: search.sort || 'featured' } })} className="text-xs text-muted-foreground underline hover:text-primary transition-colors py-1 text-left">Reset all</button>
            </div>
          )}

          {/* Grid */}
          {filteredProducts.length > 0 ? (
            <div className={cn(
              "grid gap-6",
              viewMode === 'grid' ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
            )}>
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-32 text-center bg-surface rounded-3xl border border-dashed border-border">
              <Search className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-serif mb-2">No products found</h3>
              <p className="text-muted-foreground mb-8">Try adjusting your filters or search query to find what you're looking for.</p>
              <Button onClick={() => navigate({ search: { sort: 'featured' } })} className="rounded-full px-8">
                Reset All Filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
