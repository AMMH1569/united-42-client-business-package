import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { getProducts, getBrands, getCategories } from "@/lib/catalog.functions";
import { ProductCard } from "@/components/catalog/ProductCard";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { useState } from "react";
import { Search, SlidersHorizontal, ChevronDown } from "lucide-react";

export const Route = createFileRoute("/shop")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["products", {}],
      queryFn: () => getProducts({ data: {} }),
    });
  },
  head: () => ({
    meta: [
      { title: "Shop Premium Spirits & Wines | UNITED 42" },
      { name: "description", content: "Explore the full collection of international spirits, whiskies, and wines at UNITED 42. Retail and wholesale options available for delivery in Yangon." },
      { property: "og:title", content: "Shop Premium Spirits & Wines | UNITED 42" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Shop,
});

function Shop() {
  const [filters, setFilters] = useState<any>({
    searchTerm: "",
    page: 1,
    pageSize: 12,
    sortBy: "featured" as const,
  });

  const { data } = useSuspenseQuery({
    queryKey: ["products", filters],
    queryFn: () => getProducts({ data: filters }),
  });

  const handleFilterChange = (newFilters: any) => {
    setFilters((prev: any) => ({ ...prev, ...newFilters, page: 1 }));
  };

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <header className="mb-12 space-y-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h1 className="font-serif text-5xl md:text-6xl text-primary">The Collection</h1>
          <p className="text-muted-foreground font-sans leading-relaxed">
            Discover our curated selection of premium international spirits, fine wines, and artisanal beverages. 
            From rare single malts to essential mixers, find everything for your home or business.
          </p>
        </div>

        {/* Search and Quick Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between border-y border-border/30 py-8">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search spirits, brands, categories..."
              className="w-full pl-12 pr-4 py-3 bg-card/20 border border-border/50 rounded-lg focus:outline-none focus:border-accent transition-colors font-sans"
              onChange={(e) => handleFilterChange({ searchTerm: e.target.value })}
            />
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:flex-none min-w-[160px]">
              <select 
                className="w-full appearance-none bg-card/20 border border-border/50 rounded-lg px-4 py-3 text-sm font-bold uppercase tracking-widest focus:outline-none focus:border-accent cursor-pointer"
                onChange={(e) => handleFilterChange({ sortBy: e.target.value })}
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
            
            <button className="md:hidden flex items-center justify-center gap-2 px-6 py-3 bg-accent text-accent-foreground rounded-lg font-bold uppercase tracking-widest text-sm">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Sidebar Filters - Desktop */}
        <aside className="hidden lg:block space-y-8">
          <CatalogFilters onFilterChange={handleFilterChange} />
        </aside>

        {/* Product Grid */}
        <main className="lg:col-span-3">
          {data.products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
              <div className="h-20 w-20 rounded-full bg-accent/5 flex items-center justify-center">
                <Search className="h-10 w-10 text-accent/40" />
              </div>
              <h3 className="font-serif text-2xl text-primary">No spirits found</h3>
              <p className="text-muted-foreground max-w-xs">Try adjusting your filters or search terms to find what you're looking for.</p>
              <button 
                onClick={() => setFilters({ searchTerm: "", page: 1, pageSize: 12, sortBy: "featured" })}
                className="text-accent font-bold uppercase tracking-widest text-xs hover:underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {data.products.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              
              {/* Pagination */}
              {data.total > filters.pageSize && (
                <div className="mt-16 flex items-center justify-center gap-4">
                  <button 
                    disabled={filters.page === 1}
                    onClick={() => handleFilterChange({ page: filters.page - 1 })}
                    className="px-6 py-3 border border-border/50 rounded-lg font-bold uppercase tracking-widest text-xs hover:border-accent disabled:opacity-30 transition-all"
                  >
                    Previous
                  </button>
                  <span className="text-sm font-sans text-muted-foreground">
                    Page <span className="text-primary font-bold">{filters.page}</span> of {Math.ceil(data.total / filters.pageSize)}
                  </span>
                  <button 
                    disabled={filters.page >= Math.ceil(data.total / filters.pageSize)}
                    onClick={() => handleFilterChange({ page: filters.page + 1 })}
                    className="px-6 py-3 border border-border/50 rounded-lg font-bold uppercase tracking-widest text-xs hover:border-accent disabled:opacity-30 transition-all"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
