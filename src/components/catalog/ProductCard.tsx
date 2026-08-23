import { Product } from "@/data/products";
import { Link } from "@tanstack/react-router";
import { Heart, ShoppingCart, Plus } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useFavorites } from "@/lib/favorites";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCart((state) => state.addItem);
  const { toggleFavorite, isFavorite } = useFavorites();
  const favorite = isFavorite(product.id);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product);
    toast.success(`Added ${product.name} to cart`);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleFavorite(product.id);
    toast(favorite ? "Removed from favorites" : "Added to favorites");
  };

  return (
    <Link 
      to="/products/$slug" 
      params={{ slug: product.slug }}
      className="group premium-card rounded-xl overflow-hidden block"
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
        
        <button 
          onClick={handleFavorite}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-background/50 backdrop-blur-md border border-white/10 hover:bg-white transition-colors group/fav"
        >
          <Heart className={cn("w-4 h-4 transition-colors", favorite ? "fill-red-500 text-red-500" : "text-white group-hover/fav:text-black")} />
        </button>

        {product.tierPricing && (
          <div className="absolute bottom-4 left-4 bg-primary/90 backdrop-blur-md text-primary-foreground px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded">
            Tier Pricing
          </div>
        )}
      </div>

      <div className="p-5 space-y-3">
        <div className="space-y-1">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{product.brand}</p>
          <h3 className="font-serif text-lg leading-tight group-hover:text-primary transition-colors">{product.name}</h3>
        </div>
        
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <p className="text-primary font-bold text-lg">{product.price.toLocaleString()} Ks</p>
            <p className="text-[10px] text-muted-foreground uppercase">{product.volume} • {product.abv} ABV</p>
          </div>
          
          <button 
            onClick={handleAdd}
            className="p-3 bg-white/5 rounded-full border border-white/10 hover:bg-primary hover:text-primary-foreground transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Link>
  );
}
