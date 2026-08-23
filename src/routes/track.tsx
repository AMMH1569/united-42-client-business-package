import { createFileRoute, Link, useSearch } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Package, MapPin, Calendar, CreditCard } from 'lucide-react';
import { formatUSD, formatMMK } from '@/lib/pricing';

import { z } from 'zod';

const trackSearchSchema = z.object({
  orderId: z.string().optional(),
  phone: z.string().optional(),
});

export const Route = createFileRoute('/track')({
  validateSearch: (search) => trackSearchSchema.parse(search),
  component: TrackPage,
  head: () => ({
    title: 'Track Your Order | UNITED 42',
    meta: [
      { name: 'description', content: 'Track the status of your UNITED 42 premium beverage order.' },
      { property: 'og:title', content: 'Track Your Order | UNITED 42' },
      { property: 'og:type', content: 'website' },
    ],
  }),
});

function TrackPage() {
  const search = useSearch({ from: '/track' });
  const [orderIdInput, setOrderIdInput] = useState(search.orderId || '');
  const [phoneInput, setPhoneInput] = useState(search.phone || '');
  const [foundOrder, setFoundOrder] = useState<any>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (search.orderId && search.phone) {
      performSearch(search.orderId, search.phone);
    }
  }, [search.orderId, search.phone]);

  const performSearch = (oid: string, phone: string) => {
    const savedOrders = JSON.parse(localStorage.getItem('u42-orders') || '[]');
    const order = savedOrders.find((o: any) => 
      o.id.toLowerCase() === oid.toLowerCase().trim() &&
      o.formData.phone.includes(phone.trim())
    );
    setFoundOrder(order || null);
    setHasSearched(true);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(orderIdInput, phoneInput);
  };

  return (
    <div className="container py-12 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-serif mb-4">Track Your Order</h1>
        <p className="text-muted-foreground">Enter your order ID and phone number to check the status of your delivery.</p>
      </div>

      <div className="bg-surface border border-border rounded-3xl p-8 mb-12">
        <form onSubmit={handleSearch} className="grid sm:grid-cols-3 gap-4">
          <Input 
            placeholder="Order ID (e.g. U42-ABC123)" 
            value={orderIdInput} 
            onChange={e => setOrderIdInput(e.target.value)}
            className="rounded-full h-12"
            required
          />
          <Input 
            placeholder="Phone Number" 
            value={phoneInput} 
            onChange={e => setPhoneInput(e.target.value)}
            className="rounded-full h-12"
            required
          />
          <Button type="submit" className="rounded-full h-12 font-bold gap-2">
            <Search className="h-4 w-4" /> Track Status
          </Button>
        </form>
      </div>

      {hasSearched && foundOrder ? (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-surface border border-border">
                <h3 className="text-sm font-bold uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                  <Package className="h-4 w-4" /> Status: Processing
                </h3>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="w-1 bg-primary rounded-full" />
                    <div>
                      <div className="text-sm font-bold">Order Received</div>
                      <div className="text-xs text-muted-foreground">{new Date(foundOrder.date).toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="flex gap-4 opacity-40">
                    <div className="w-1 bg-border rounded-full" />
                    <div>
                      <div className="text-sm font-bold">Payment Verified</div>
                      <div className="text-xs text-muted-foreground">Pending verification</div>
                    </div>
                  </div>
                  <div className="flex gap-4 opacity-40">
                    <div className="w-1 bg-border rounded-full" />
                    <div>
                      <div className="text-sm font-bold">Out for Delivery</div>
                      <div className="text-xs text-muted-foreground">Awaiting pickup</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-surface border border-border">
                <h3 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                  <MapPin className="h-4 w-4" /> Delivery Address
                </h3>
                <p className="text-sm font-bold">{foundOrder.formData.name}</p>
                <p className="text-sm text-muted-foreground">{foundOrder.formData.address}</p>
                <p className="text-sm text-muted-foreground">{foundOrder.formData.township}, {foundOrder.formData.city}</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-surface border border-border">
                <h3 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> Order Details
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Order ID</span>
                    <span className="font-bold">{foundOrder.id}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Payment</span>
                    <span className="font-bold uppercase">{foundOrder.formData.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t border-border">
                    <span className="text-muted-foreground">Total</span>
                    <div className="text-right">
                      <div className="font-bold text-primary">{formatUSD(foundOrder.subtotal)}</div>
                      <div className="text-[10px] text-muted-foreground">{formatMMK(foundOrder.subtotal)}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : hasSearched && (
        <div className="text-center py-20 bg-surface rounded-3xl border border-dashed border-border animate-in fade-in duration-500">
          <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-serif mb-2">Order Not Found</h3>
          <p className="text-muted-foreground max-w-xs mx-auto mb-8">
            We couldn't find an order matching that ID and phone number. Please check your details and try again.
          </p>
          <Button variant="outline" onClick={() => setHasSearched(false)} className="rounded-full">
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}
