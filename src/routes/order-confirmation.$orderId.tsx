import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useOrders } from "@/lib/orders";
import { CheckCircle2, Package, Truck, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/order-confirmation/$orderId")({
  loader: ({ params }) => {
    // In a real app we'd fetch the order, here we just return the ID
    // The component will use useOrders to find it
    return { orderId: params.orderId };
  },
  component: OrderConfirmation,
});

function OrderConfirmation() {
  const { orderId } = Route.useLoaderData();
  const getOrder = useOrders((state) => state.getOrder);
  const order = getOrder(orderId);

  if (!order) throw notFound();

  return (
    <div className="container mx-auto px-4 py-24 max-w-2xl text-center space-y-12">
      <div className="flex justify-center">
        <div className="p-8 rounded-full bg-primary/10 border border-primary/20">
          <CheckCircle2 className="w-16 h-16 text-primary" />
        </div>
      </div>

      <div className="space-y-4">
        <h1 className="text-4xl md:text-5xl font-serif font-bold">Cheers to that!</h1>
        <p className="text-muted-foreground">Your order <span className="text-primary font-bold">#{order.id}</span> has been received and is currently being processed by our cellar team.</p>
      </div>

      <div className="premium-card p-8 rounded-2xl text-left space-y-6">
        <h2 className="text-xl font-serif font-bold border-b border-white/5 pb-4">Order Details</h2>
        
        <div className="grid grid-cols-2 gap-8 text-[10px] uppercase tracking-widest font-bold">
          <div className="space-y-2">
            <p className="text-muted-foreground">Delivery To</p>
            <div className="normal-case tracking-normal font-medium space-y-1">
              <p>{order.customer.name}</p>
              <p className="text-muted-foreground">{order.customer.address}</p>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-muted-foreground">Payment Method</p>
            <p className="text-primary">{order.paymentMethod.toUpperCase()}</p>
          </div>
        </div>

        <div className="space-y-4 pt-4">
          <div className="flex justify-between items-center text-xs">
            <div className="flex items-center gap-3">
              <Package className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground uppercase tracking-widest">Status</span>
            </div>
            <span className="px-2 py-1 bg-primary/20 text-primary rounded font-bold uppercase tracking-tighter">
              {order.status}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <div className="flex items-center gap-3">
              <Truck className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground uppercase tracking-widest">Est. Delivery</span>
            </div>
            <span className="font-bold">24-48 Hours</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 pt-8">
        <Link 
          to="/shop" 
          className="flex-grow py-4 bg-secondary/50 border border-white/10 text-white font-bold uppercase tracking-widest text-xs rounded-lg hover:bg-secondary transition-colors"
        >
          Keep Shopping
        </Link>
        <Link 
          to="/track" 
          className="flex-grow py-4 bg-primary text-primary-foreground font-bold uppercase tracking-widest text-xs rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        >
          Track My Order
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
