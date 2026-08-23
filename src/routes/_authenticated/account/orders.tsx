import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getOrders } from "@/lib/auth.functions";
import { 
  Package, 
  Clock, 
  CheckCircle2, 
  TrendingUp,
  FileText,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { formatMMK } from "@/lib/commerce.server";

export const Route = createFileRoute("/_authenticated/account/orders")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["orders"],
      queryFn: () => getOrders(),
    });
  },
  component: OrdersListPage,
});

function OrdersListPage() {
  const { data: orders } = useSuspenseQuery({
    queryKey: ["orders"],
    queryFn: () => getOrders(),
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-serif">Order History</h2>
        <p className="text-muted-foreground italic">View and track all your previous purchases.</p>
      </div>

      {orders.length > 0 ? (
        <div className="space-y-6">
          {orders.map((order: any) => (
            <div 
              key={order.id} 
              className="group overflow-hidden rounded-2xl border border-border/40 bg-background/20 transition-all hover:border-accent/30"
            >
              <div className="p-6 border-b border-border/40 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">Order Number</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-lg">{order.order_number}</span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-bold border uppercase tracking-tighter ${
                      order.payment_method === 'kbz_pay' ? 'bg-accent/10 text-accent border-accent/20' : 'bg-muted/10 text-muted-foreground border-border/20'
                    }`}>
                      {order.payment_method.replace('_', ' ')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">Status</span>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border uppercase ${
                      order.status === 'pending' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                      order.status === 'payment_review' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                      order.status === 'payment_confirmed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                      order.status === 'preparing' ? 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20' :
                      order.status === 'dispatched' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                      order.status === 'delivered' ? 'bg-emerald-500 text-white border-emerald-600' :
                      'bg-muted/10 text-muted-foreground border-border/20'
                    }`}>
                      {order.status === 'delivered' ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                      {order.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">Date</span>
                    <span className="text-sm">{new Date(order.created_at || "").toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="p-6 flex flex-wrap items-center justify-between gap-6">
                <div className="flex-1 min-w-[200px] space-y-2">
                  <div className="flex items-center gap-2 text-accent/60">
                    <TrendingUp className="h-3 w-3" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Rate: $1 = {formatMMK(Number(order.usd_mmk_rate || 0))} MMK</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">Total USD</span>
                      <span className="font-serif text-xl font-bold">${order.total_amount_usd.toFixed(2)}</span>
                    </div>
                    <div className="h-8 w-px bg-border/40" />
                    <div>
                      <span className="text-[10px] font-bold text-accent uppercase tracking-widest mb-1 block">Total MMK</span>
                      <span className="font-serif text-xl font-bold text-accent">{formatMMK(Number(order.total_amount_mmk || 0))}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <Link 
                    to="/account/orders/$orderId" 
                    params={{ orderId: order.order_number }}
                    className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-border/40 hover:border-accent text-foreground transition-all text-[10px] uppercase tracking-widest font-bold"
                  >
                    Details
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                  {order.status === 'pending' && (order.payment_method === 'kbz_pay' || order.payment_method === 'bank_transfer') && !order.payment_proof_url && (
                    <Link 
                      to="/checkout/success/$orderId" 
                      params={{ orderId: order.order_number }}
                      className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-accent text-white border border-accent hover:bg-accent/90 transition-all text-[10px] uppercase tracking-widest font-bold"
                    >
                      Upload Proof
                      <FileText className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/10 flex items-center justify-center text-muted-foreground/30">
            <Package className="h-10 w-10" />
          </div>
          <p className="text-muted-foreground">You haven't placed any orders yet.</p>
          <Link to="/shop" search={{}} className="text-accent underline underline-offset-4 font-serif">Explore our collection</Link>
        </div>
      )}
    </div>
  );
}
