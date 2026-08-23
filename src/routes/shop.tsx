import { createFileRoute } from "@tanstack/react-router";
import { products } from "@/data/products";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/shop")({
  component: Shop,
});

function Shop() {
  const [search, setSearch] = useState("");

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4 max-w-xl">
          <h1 className="text-5xl font-serif font-bold tracking-tight">The Spirits Catalog</h1>
          <p className="text-muted-foreground">Browse our entire selection of premium imported beverages. Use the search and filters to find your perfect bottle.</p>
        </div>

        <div className="flex gap-4">
          <div className="relative flex-grow md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search by name or brand..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 pl-10 pr-4 py-3 rounded-md focus:outline-none focus:border-primary transition-colors"
            />
          </div>
          <button className="flex items-center gap-2 px-6 py-3 bg-secondary/50 border border-white/10 rounded-md hover:bg-secondary transition-colors uppercase text-[10px] font-bold tracking-widest">
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="py-24 text-center space-y-4">
          <div className="text-muted-foreground text-5xl italic font-serif opacity-20">No matches found</div>
          <p className="text-muted-foreground">Try adjusting your search or filters to find what you're looking for.</p>
          <button 
            onClick={() => setSearch("")}
            className="text-primary font-bold uppercase tracking-widest text-xs border-b border-primary/20 pb-1"
          >
            Clear Search
          </button>
        </div>
      )}
    </div>
  );
}
