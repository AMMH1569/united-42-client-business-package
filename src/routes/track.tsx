import { createFileRoute } from "@tanstack/react-router";
import { useOrders } from "@/lib/orders";
import { useState } from "react";
import { Search, Package, MapPin, Calendar, CreditCard, ChevronRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/track")({
  component: TrackPage,
});

function TrackPage() {
  const [orderId, setOrderId] = useState("");
  const getOrder = useOrders((state) => state.getOrder);
  const [searchResult, setSearchResult] = useState<any>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const result = getOrder(orderId.trim());
    setSearchResult(result);
    setHasSearched(true);
  };

  return (
    <div className="container mx-auto px-4 py-12 md:py-24 max-w-4xl space-y-16">
      <div className="text-center space-y-4 max-w-xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-serif font-bold">Track Your Order</h1>
        <p className="text-muted-foreground">Enter your order number to check the current status of your delivery.</p>
      </div>

      <div className="max-w-2xl mx-auto">
        <form onSubmit={handleSearch} className="flex gap-4 p-2 bg-white/5 border border-white/10 rounded-2xl focus-within:border-primary transition-colors">
          <input 
            type="text" 
            placeholder="Order ID (e.g. U42-XXXXXX)"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="flex-grow bg-transparent px-6 py-4 focus:outline-none font-bold tracking-widest text-sm"
          />
          <button 
            type="submit"
            className="px-8 py-4 bg-primary text-primary-foreground rounded-xl font-bold uppercase tracking-widest text-xs hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            Track
          </button>
        </form>
      </div>

      {hasSearched && (
        <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          {searchResult ? (
            <div className="premium-card rounded-2xl overflow-hidden border border-white/10">
              <div className="p-8 border-b border-white/5 bg-primary/5 flex justify-between items-center">
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold">Current Status</p>
                  <h2 className="text-2xl font-serif font-bold text-primary">{searchResult.status}</h2>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold">Order Number</p>
                  <p className="font-bold tracking-tighter">#{searchResult.id}</p>
                </div>
              </div>

              <div className="p-8 space-y-10">
                {/* Timeline - Simplified */}
                <div className="relative space-y-8 pl-8 border-l-2 border-primary/20">
                  <div className="relative">
                    <div className="absolute -left-[41px] top-0 w-4 h-4 rounded-full bg-primary border-4 border-background" />
                    <div className="space-y-1">
                      <p className="text-xs font-bold uppercase tracking-widest">Order Placed</p>
                      <p className="text-xs text-muted-foreground">{new Date(searchResult.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="relative">
                    <div className={cn(
                      "absolute -left-[41px] top-0 w-4 h-4 rounded-full border-4 border-background",
                      searchResult.status !== 'pending' ? "bg-primary" : "bg-white/10"
                    )} />
                    <div className="space-y-1">
                      <p className="text-xs font-bold uppercase tracking-widest">Processing</p>
                      <p className="text-xs text-muted-foreground italic">Confirmed by cellar master</p>
                    </div>
                  </div>
                  <div className="relative">
                    <div className="absolute -left-[41px] top-0 w-4 h-4 rounded-full bg-white/10 border-4 border-background" />
                    <div className="space-y-1">
                      <p className="text-xs font-bold uppercase tracking-widest text-white/40">In Transit</p>
                      <p className="text-xs text-muted-foreground italic">Pending dispatch</p>
                    </div>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-white/5">
                  <div className="flex gap-4">
                    <MapPin className="w-5 h-5 text-primary shrink-0" />
                    <div className="space-y-1">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Delivery Address</p>
                      <p className="text-sm">{searchResult.customer.address}</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <CreditCard className="w-5 h-5 text-primary shrink-0" />
                    <div className="space-y-1">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Payment Method</p>
                      <p className="text-sm uppercase tracking-tighter">{searchResult.paymentMethod}</p>
                    </div>
                  </div>
                </div>

                <Link 
                  to="/order-confirmation/$orderId"
                  params={{ orderId: searchResult.id }}
                  className="w-full py-4 border border-white/10 rounded-xl flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest hover:bg-white/5 transition-colors"
                >
                  View Full Invoice
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="p-16 text-center premium-card rounded-2xl space-y-6 border border-white/10">
              <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
                <Package className="w-10 h-10 text-destructive" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-serif font-bold">Order Not Found</h2>
                <p className="text-muted-foreground text-sm">We couldn't find an order with that ID. Please check the number and try again.</p>
              </div>
              <button 
                onClick={() => { setHasSearched(false); setOrderId(""); }}
                className="text-[10px] font-bold uppercase tracking-widest text-primary hover:opacity-80"
              >
                Try Another Search
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Inline helper if not imported
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
