import { useState, useEffect } from "react";
import { X, Search, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";

export function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate({ to: "/shop", search: { q: query.trim() } });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="container mx-auto px-4 pt-32 max-w-4xl">
        <div className="flex justify-between items-center mb-12">
          <h2 className="font-serif text-3xl italic">Search Collection</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-accent/10 rounded-full transition-colors"
          >
            <X className="h-8 w-8" />
          </button>
        </div>

        <form onSubmit={handleSearch} className="relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground group-focus-within:text-accent transition-colors" />
          <input
            autoFocus
            type="text"
            placeholder="Whisky, Wine, Brand, Region..."
            className="w-full bg-accent/5 border-b-2 border-border/40 focus:border-accent py-8 pl-20 pr-12 text-4xl font-serif focus:outline-none transition-all placeholder:text-muted-foreground/30"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="submit"
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-accent text-accent-foreground p-3 rounded-xl hover:scale-105 transition-transform"
          >
            <ArrowRight className="h-8 w-8" />
          </button>
        </form>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent">
              Popular Searches
            </h3>
            <div className="flex flex-wrap gap-3">
              {["Single Malt", "Japanese Whisky", "Bordeaux", "Gin", "Vodka"].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setQuery(tag)}
                  className="px-4 py-2 rounded-full border border-border/40 hover:border-accent hover:text-accent text-xs font-bold uppercase tracking-widest transition-all"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-accent">
              Quick Links
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm font-medium">
              <Link to="/wholesale" className="hover:text-accent transition-colors italic">
                Wholesale Portal
              </Link>
              <Link to="/promotions" className="hover:text-accent transition-colors italic">
                Latest Offers
              </Link>
              <Link to="/brands" className="hover:text-accent transition-colors italic">
                Explore Brands
              </Link>
              <Link to="/categories" className="hover:text-accent transition-colors italic">
                Categories
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
