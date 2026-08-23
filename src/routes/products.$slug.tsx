import { createFileRoute, notFound } from "@tanstack/react-router";
import { getProductBySlug } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { useFavorites } from "@/lib/favorites";
import { useRecentlyViewed } from "@/lib/recently-viewed";
import { Heart, ShoppingBag, Truck, ShieldCheck, ChevronRight, Minus, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/products/$slug")({
  loader: ({ params }) => {
    const product = getProductBySlug(params.slug);
    if (!product) throw notFound();
    return product;
  },
  component: ProductDetail,
});

function ProductDetail() {
  const product = Route.useLoaderData();
  const addItem = useCart((state) => state.addItem);
  const { toggleFavorite, isFavorite } = useFavorites();
  const addRecent = useRecentlyViewed((state) => state.addProduct);
  const favorite = isFavorite(product.id);
  
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    addRecent(product.id);
  }, [product.id, addRecent]);

  const currentPrice = product.tierPricing
    ? [...product.tierPricing]
        .sort((a, b) => b.minQuantity - a.minQuantity)
        .find((t) => quantity >= t.minQuantity)?.price || product.price
    : product.price;

  const handleAddToCart = () => {
    addItem(product, quantity);
    toast.success(`Added ${quantity} ${product.name} to cart`);
  };

  return (
    <div className="container mx-auto px-4 py-12 md:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Product Image */}
        <div className="relative aspect-[4/5] rounded-2xl overflow-hidden premium-card">
          <img 
            src={product.image} 
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <button 
            onClick={() => toggleFavorite(product.id)}
            className="absolute top-6 right-6 p-4 rounded-full bg-background/50 backdrop-blur-md border border-white/10 hover:bg-white transition-colors group"
          >
            <Heart className={cn("w-6 h-6 transition-colors", favorite ? "fill-red-500 text-red-500" : "text-white group-hover:text-black")} />
          </button>
        </div>

        {/* Product Info */}
        <div className="space-y-12">
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-primary text-xs font-bold uppercase tracking-[0.4em]">{product.brand}</p>
              <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tight leading-[0.9]">{product.name}</h1>
            </div>
            
            <div className="flex items-center gap-6 text-sm text-muted-foreground uppercase tracking-widest font-medium">
              <span>{product.volume}</span>
              <span className="w-1 h-1 bg-white/20 rounded-full" />
              <span>{product.abv} ABV</span>
              <span className="w-1 h-1 bg-white/20 rounded-full" />
              <span className={product.stock > 0 ? "text-green-500" : "text-red-500"}>
                {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
              </span>
            </div>

            <p className="text-lg text-muted-foreground leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="space-y-8 p-8 rounded-2xl bg-secondary/20 border border-white/5">
            <div className="flex items-end justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground uppercase tracking-widest">Price</p>
                <p className="text-4xl font-bold text-primary">{currentPrice.toLocaleString()} Ks</p>
              </div>
              
              <div className="flex items-center gap-4 bg-background/50 border border-white/10 rounded-lg p-1">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 hover:bg-white/5 rounded-md transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-bold">{quantity}</span>
                <button 
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="p-2 hover:bg-white/5 rounded-md transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {product.tierPricing && (
              <div className="space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Volume Pricing</p>
                <div className="grid grid-cols-2 gap-4">
                  {product.tierPricing.map((tier) => (
                    <div key={tier.minQuantity} className={cn(
                      "p-3 rounded-lg border text-sm transition-colors",
                      quantity >= tier.minQuantity ? "bg-primary/10 border-primary/50 text-primary" : "bg-white/5 border-white/5"
                    )}>
                      <p className="font-bold">{tier.minQuantity}+ Bottles</p>
                      <p className="text-xs opacity-70">{tier.price.toLocaleString()} Ks / Bottle</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button 
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="w-full py-5 bg-primary text-primary-foreground font-bold uppercase tracking-[0.2em] rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50"
            >
              <ShoppingBag className="w-5 h-5" />
              Add to Bag
            </button>
          </div>

          <div className="grid grid-cols-2 gap-8 py-8 border-y border-white/5">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-full"><Truck className="w-5 h-5 text-primary" /></div>
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider">Fast Delivery</p>
                <p className="text-[10px] text-muted-foreground">Within 24-48 hours</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-full"><ShieldCheck className="w-5 h-5 text-primary" /></div>
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider">Secure Payment</p>
                <p className="text-[10px] text-muted-foreground">KBZPay, AYA, COD</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
