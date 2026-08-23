import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useCart } from '@/hooks/useCart';
import { products } from '@/data/products';
import { formatUSD, formatMMK, resolveTier } from '@/lib/pricing';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/cart')({
  component: CartPage,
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
              <div key={product.id} className="flex gap-4 p-4 rounded-2xl bg-surface border border-border">
                <img src={product.images[0]?.url} alt={product.name} className="w-24 h-24 rounded-lg object-cover" />
                <div className="flex-1 flex justify-between items-center">
                  <div>
                    <h3 className="font-serif font-bold">{product.name}</h3>
                    <p className="text-xs text-muted-foreground">{product.brandSlug}</p>
                    <div className="mt-2 text-primary font-bold">{formatUSD(tier.unitPrice)}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center border border-border rounded-full p-1 bg-background">
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => updateQuantity(product.id, Math.max(1, quantity - 1))}>
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center font-bold">{quantity}</span>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => updateQuantity(product.id, Math.min(product.stock, quantity + 1))}>
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-red-500" onClick={() => remove(product.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-32 p-8 rounded-3xl bg-surface border border-border space-y-6">
            <h2 className="text-xl font-serif">Order Summary</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-bold">{formatUSD(cartSubtotalUSD)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Total in MMK</span>
                <span>{formatMMK(cartSubtotalUSD)}</span>
              </div>
            </div>
            <Button className="w-full h-12 rounded-full text-md font-bold" onClick={() => navigate({ to: '/checkout' })}>
              Proceed to Checkout
            </Button>
            <Button variant="outline" className="w-full h-12 rounded-full" onClick={() => navigate({ to: '/shop', search: { sort: 'featured' } })}>
              Keep Shopping
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
