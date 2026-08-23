import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useCart } from '@/hooks/useCart';
import { products } from '@/data/products';
import { formatUSD, formatMMK, resolveTier } from '@/lib/pricing';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/cart')({
  component: CartPage,
  head: () => ({
    title: 'Your Shopping Cart | UNITED 42',
    meta: [
      { name: 'description', content: 'Review your selected premium spirits and prepare for checkout.' },
      { property: 'og:title', content: 'Your Shopping Cart | UNITED 42' },
      { property: 'og:description', content: 'Finalize your premium beverage selection.' },
      { property: 'og:type', content: 'website' },
    ],
  }),
});

function CartPage() {
  const { items, updateQuantity, remove } = useCart();
  const navigate = useNavigate();

  const cartProducts = items.map(item => ({
    ...item,
    product: products.find(p => p.id === item.productId)!
  })).filter(item => item.product);

  const cartSubtotalUSD = cartProducts.reduce((sum, item) => {
    const tier = resolveTier(item.product.priceTiers, item.quantity);
    return sum + (tier.unitPrice * item.quantity);
  }, 0);

  if (items.length === 0) {
    return (
      <div className="container py-32 text-center flex flex-col items-center gap-6">
        <ShoppingBag className="h-16 w-16 text-muted-foreground/50" />
        <h1 className="text-3xl font-serif">Your cart is empty</h1>
        <p className="text-muted-foreground max-w-sm">Looks like you haven't added any premium spirits to your cart yet.</p>
        <div className="flex gap-4">
          <Button asChild className="rounded-full px-8">
            <Link to="/shop" search={{ sort: 'featured' }}>Shop Collection</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full px-8">
            <Link to="/wholesale">Wholesale</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-12">
      <h1 className="text-4xl font-serif mb-12">Your Cart</h1>
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-4">
          {cartProducts.map(({ product, quantity }) => {
            const tier = resolveTier(product.priceTiers, quantity);
            return (
              <div key={product.id} className="flex flex-col sm:flex-row gap-6 p-6 rounded-2xl bg-surface border border-border group">
                <Link to="/products/$slug" params={{ slug: product.slug }} className="w-full sm:w-32 aspect-square rounded-xl overflow-hidden bg-background shrink-0 border border-border">
                  <img src={product.images[0]?.url} alt={product.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                </Link>
                <div className="flex-1 flex flex-col sm:flex-row justify-between gap-4">
                  <div className="space-y-1">
                    <Link to="/products/$slug" params={{ slug: product.slug }} className="font-serif text-xl font-bold hover:text-primary transition-colors">{product.name}</Link>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest">{product.brandSlug}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase">{tier.pricingType} Tier</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between gap-4">
                    <div className="text-right order-2 sm:order-1">
                      <div className="text-lg font-serif font-bold text-primary">{formatUSD(tier.unitPrice * quantity)}</div>
                      <div className="text-[10px] text-muted-foreground">{formatMMK(tier.unitPrice * quantity)}</div>
                      <div className="text-[10px] text-muted-foreground mt-1">Unit: {formatUSD(tier.unitPrice)}</div>
                    </div>

                    <div className="flex items-center gap-3 order-1 sm:order-2">
                      <div className="flex items-center border border-border rounded-full p-1 bg-background">
                        <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full" onClick={() => updateQuantity(product.id, Math.max(1, quantity - 1))}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center font-bold text-sm">{quantity}</span>
                        <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full" onClick={() => updateQuantity(product.id, Math.min(product.stock, quantity + 1))}>
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-red-500 transition-colors" onClick={() => remove(product.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-32 p-8 rounded-3xl bg-surface border border-border space-y-6">
            <h2 className="text-xl font-serif">Order Summary</h2>
            <div className="space-y-4">
              <div className="flex justify-between border-b border-border pb-4">
                <span className="text-muted-foreground">USD Subtotal</span>
                <span className="font-bold">{formatUSD(cartSubtotalUSD)}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-4">
                <span className="text-muted-foreground">MMK Subtotal</span>
                <span className="font-bold">{formatMMK(cartSubtotalUSD)}</span>
              </div>
              <div className="text-[10px] text-muted-foreground italic">
                * Exchange rate: 1 USD = 4,100 MMK
              </div>
              
              {cartProducts.some(item => item.quantity < 24) && (
                <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-[10px] text-primary">
                  💡 Add more units to unlock wholesale pricing (24+ units).
                </div>
              )}
            </div>
            
            <Button className="w-full h-14 rounded-full text-md font-bold" onClick={() => navigate({ to: '/checkout' })}>
              Checkout Now
            </Button>
            <Button variant="outline" className="w-full h-14 rounded-full font-bold" onClick={() => navigate({ to: '/shop', search: { sort: 'featured' } })}>
              Keep Shopping
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
