import { createFileRoute } from "@tanstack/react-router";
import { useFavorites } from "@/lib/favorites";
import { getProductBySlug } from "@/lib/catalog";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Heart, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/favorites")({
  component: FavoritesPage,
});

function FavoritesPage() {
  const favoriteIds = useFavorites((state) => state.productIds);
  const favoriteProducts = favoriteIds
    .map(id => getProductBySlug(id))
    .filter((p): p is any => !!p);

  return (
    <div className="container mx-auto px-4 py-12 md:py-24 space-y-16">
      <div className="max-w-xl mx-auto text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-serif font-bold italic">Your Selection</h1>
        <p className="text-muted-foreground uppercase tracking-widest text-[10px] font-bold">A curated list of your desired spirits</p>
      </div>

      {favoriteProducts.length === 0 ? (
        <div className="max-w-2xl mx-auto p-24 text-center premium-card rounded-3xl border border-dashed border-white/10 space-y-8">
          <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto border border-primary/10">
            <Heart className="w-10 h-10 text-primary/40" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-serif font-bold italic">The list is empty</h2>
            <p className="text-muted-foreground text-sm">Discover our collection and save your favorites here.</p>
          </div>
          <Link 
            to="/shop"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-xl font-bold uppercase tracking-widest text-xs hover:opacity-90 transition-opacity"
          >
            Start Exploring
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {favoriteProducts.map((product: any) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
