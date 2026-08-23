import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart } from "@/lib/cart";
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/cart")({
  component: CartPage,
});

function CartPage() {
  const { items, removeItem, updateQuantity, subtotal } = useCart();
  const total = subtotal();

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center space-y-8">
        <div className="flex justify-center">
          <div className="p-8 rounded-full bg-secondary/20">
            <ShoppingBag className="w-16 h-16 text-muted-foreground opacity-20" />
          </div>
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-serif font-bold">Your Bag is Empty</h1>
          <p className="text-muted-foreground max-w-md mx-auto">Looks like you haven't added any premium spirits to your collection yet.</p>
        </div>
        <Link 
          to="/shop" 
          className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-bold uppercase tracking-widest text-sm rounded-md"
        >
          Explore Collection
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-24">
      <div className="flex flex-col lg:flex-row gap-16">
        {/* Cart Items */}
        <div className="lg:w-2/3 space-y-8">
          <h1 className="text-4xl font-serif font-bold">Your Shopping Bag</h1>
          
          <div className="space-y-6">
            {items.map((item) => {
              let displayPrice = item.price;
              if (item.tierPricing) {
                const tier = [...item.tierPricing]
                  .sort((a, b) => b.minQuantity - a.minQuantity)
                  .find((t) => item.quantity >= t.minQuantity);
                if (tier) displayPrice = tier.price;
              }

              return (
                <div key={item.id} className="flex gap-6 p-6 premium-card rounded-xl">
                  <div className="w-24 h-32 rounded-lg overflow-hidden shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="flex-grow flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{item.brand}</p>
                        <h3 className="font-serif text-lg leading-tight">{item.name}</h3>
                        <p className="text-xs text-muted-foreground">{item.volume} • {item.abv} ABV</p>
                      </div>
                      <button 
                        onClick={() => {
                          removeItem(item.id);
                          toast.error(`Removed ${item.name} from cart`);
                        }}
                        className="p-2 text-muted-foreground hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex justify-between items-end">
                      <div className="flex items-center gap-3 bg-background/50 border border-white/10 rounded-lg p-1">
                        <button 
                          onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                          className="p-1.5 hover:bg-white/5 rounded-md transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, Math.min(item.stock, item.quantity + 1))}
                          className="p-1.5 hover:bg-white/5 rounded-md transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      
                      <div className="text-right">
                        {item.tierPricing && (
                          <p className="text-[10px] text-primary uppercase font-bold tracking-tighter">Volume Discount Applied</p>
                        )}
                        <p className="font-bold text-primary">{(displayPrice * item.quantity).toLocaleString()} Ks</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:w-1/3">
          <div className="sticky top-32 p-8 premium-card rounded-2xl space-y-8">
            <h2 className="text-2xl font-serif font-bold">Order Summary</h2>
            
            <div className="space-y-4 text-sm uppercase tracking-widest">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{total.toLocaleString()} Ks</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span className="text-[10px]">Calculated at checkout</span>
              </div>
              <div className="pt-4 border-t border-white/10 flex justify-between text-lg font-bold normal-case tracking-normal">
                <span>Total</span>
                <span className="text-primary">{total.toLocaleString()} Ks</span>
              </div>
            </div>

            <Link 
              to="/checkout" 
              className="w-full py-4 bg-primary text-primary-foreground font-bold uppercase tracking-[0.2em] rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              Secure Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="space-y-4 pt-4 text-[10px] text-center text-muted-foreground uppercase tracking-widest">
              <p>Guest checkout enabled • No account required</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
