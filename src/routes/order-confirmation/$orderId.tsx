import { createFileRoute, Link, useParams } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { ShoppingBag, Search, CheckCircle2, ArrowRight, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatUSD, formatMMK } from '@/lib/pricing';

export const Route = createFileRoute('/order-confirmation/$orderId')({
  component: OrderConfirmationPage,
  head: ({ params }) => ({
    title: `Order Confirmation ${params.orderId} | UNITED 42`,
    meta: [
      { name: 'description', content: 'Thank you for your order with UNITED 42. Your premium beverages are on their way.' },
      { property: 'og:title', content: `Order Confirmed | UNITED 42` },
      { property: 'og:type', content: 'website' },
    ],
  }),
});

function OrderConfirmationPage() {
  const { orderId } = useParams({ from: '/order-confirmation/$orderId' });
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    const savedOrders = JSON.parse(localStorage.getItem('u42-orders') || '[]');
    const found = savedOrders.find((o: any) => o.id === orderId);
    if (found) setOrder(found);
  }, [orderId]);

  return (
    <div className="container py-20 max-w-3xl">
      <div className="text-center flex flex-col items-center gap-6 mb-16">
        <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <CheckCircle2 className="h-12 w-12 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-serif">Order Received</h1>
        <p className="text-muted-foreground max-w-md text-lg">
          Thank you for choosing UNITED 42. Your order <span className="font-bold text-foreground">#{orderId}</span> has been successfully placed.
        </p>
      </div>

      {order && (
        <div className="space-y-8">
          <div className="p-8 rounded-3xl bg-surface border border-border space-y-6">
            <h2 className="text-xl font-serif flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-primary" />
              Order Summary
            </h2>
            <div className="space-y-4">
              {order.items.map((item: any) => (
                <div key={item.productId} className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-sm">{item.quantity}x {item.productName || 'Product'}</span>
                  <span className="font-bold text-sm">{formatUSD(item.priceAtPurchase || 0)}</span>
                </div>
              ))}
              <div className="pt-4 flex justify-between items-end">
                <span className="text-sm font-bold uppercase">Total Charged</span>
                <div className="text-right">
                  <div className="text-2xl font-serif font-bold text-primary">{formatUSD(order.subtotal)}</div>
                  <div className="text-xs text-muted-foreground">{formatMMK(order.subtotal)}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-surface border border-border">
              <h3 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                Delivery Details
              </h3>
              <div className="text-sm text-muted-foreground space-y-1">
                <p className="font-bold text-foreground">{order.formData.name}</p>
                <p>{order.formData.phone}</p>
                <p>{order.formData.address}</p>
                <p>{order.formData.township}, {order.formData.city}</p>
              </div>
            </div>
            <div className="p-6 rounded-2xl bg-surface border border-border flex flex-col justify-center text-center">
              <p className="text-xs text-muted-foreground mb-4 italic">Need to check your status later?</p>
              <Button asChild variant="outline" className="rounded-full gap-2 font-bold">
                <Link to="/track" search={{ orderId, phone: order.formData.phone }}>
                  Track Your Order <Search className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 mt-12 justify-center">
        <Button asChild className="rounded-full px-10 h-14 text-md font-bold">
          <Link to="/shop" search={{ sort: 'featured' }}>Continue Shopping</Link>
        </Button>
        <Button asChild variant="ghost" className="rounded-full px-10 h-14 text-md">
          <Link to="/">Back to Home</Link>
        </Button>
      </div>
    </div>
  );
}
