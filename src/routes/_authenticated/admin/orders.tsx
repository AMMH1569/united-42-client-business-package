import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { updateOrderStatus } from "@/lib/management.functions";
import { supabase } from "@/integrations/supabase/client";
import { 
  Package, 
  Search, 
  Filter, 
  Calendar, 
  MapPin, 
  CreditCard, 
  Clock, 
  CheckCircle2, 
  XCircle,
  Truck,
  Box,
  ChevronRight,
  Eye,
  MessageSquare,
  User
} from "lucide-react";
import { useState } from "react";
import { formatMMK } from "@/lib/commerce.server";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/admin/orders")({
  loader: async ({ context }) => {
    const { data: orders } = await supabase
      .from("orders")
      .select(`
        *,
        order_items (*),
        order_status_history (*, profiles(full_name))
      `)
      .order("created_at", { ascending: false });
    return { orders: orders || [] };
  },
  head: () => ({
    meta: [{ title: "Order Management | UNITED 42 Admin" }],
  }),
  component: AdminOrdersPage,
});

function AdminOrdersPage() {
  const { orders: initialOrders } = Route.useLoaderData();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [updateNote, setUpdateNote] = useState("");

  const statusMutation = useMutation({
    mutationFn: (args: { orderId: string, status: string, notes?: string }) => updateOrderStatus({ data: args }),
    onSuccess: () => {
      toast.success("Order status updated");
      setSelectedOrder(null);
      setUpdateNote("");
      // In a real app, we'd refetch via loader context or query key
      window.location.reload();
    },
    onError: (err) => toast.error(err.message)
  });

  const filteredOrders = initialOrders.filter(order => {
    const matchesSearch = 
      order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer_email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'payment_review': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'payment_confirmed': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'preparing': return 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20';
      case 'dispatched': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'delivered': return 'bg-emerald-500 text-white border-emerald-600';
      case 'cancelled': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'rejected': return 'bg-destructive/10 text-destructive border-destructive/20';
      default: return 'bg-muted/10 text-muted-foreground border-border/20';
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground pt-32 pb-20">
      <div className="container mx-auto px-4 max-w-7xl">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-5xl font-serif">Orders</h1>
            <p className="text-muted-foreground italic">Manage customer orders, track fulfillment, and update statuses</p>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Order #, name, email..."
                className="pl-10 pr-4 py-2 rounded-xl border border-border/40 bg-card/30 backdrop-blur-sm focus:ring-1 focus:ring-accent outline-none w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select 
              className="px-4 py-2 rounded-xl border border-border/40 bg-card/30 backdrop-blur-sm focus:ring-1 focus:ring-accent outline-none"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="payment_review">Payment Review</option>
              <option value="payment_confirmed">Payment Confirmed</option>
              <option value="preparing">Preparing</option>
              <option value="dispatched">Dispatched</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </header>

        <div className="space-y-6">
          {filteredOrders.map((order) => (
            <div 
              key={order.id}
              className="group rounded-2xl border border-border/40 bg-card/20 backdrop-blur-md overflow-hidden transition-all hover:border-accent/30"
            >
              <div className="p-6 md:p-8 flex flex-col lg:flex-row gap-8">
                {/* Order Summary */}
                <div className="lg:w-1/3 space-y-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">Order Number</span>
                      <h3 className="font-mono font-bold text-xl text-accent">{order.order_number}</h3>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusColor(order.status)}`}>
                      {order.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-accent/5 flex items-center justify-center text-accent">
                        <User className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-bold">{order.customer_name}</p>
                        <p className="text-xs text-muted-foreground">{order.customer_email || 'No email'}</p>
                        <p className="text-xs text-muted-foreground">{order.customer_phone}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-muted/10 flex items-center justify-center text-muted-foreground">
                        <Calendar className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm">{new Date(order.created_at || '').toLocaleDateString()}</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Order Date</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Logistics & Payment */}
                <div className="lg:w-1/3 space-y-6 border-l border-border/10 lg:pl-8">
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Delivery Details</span>
                    <div className="flex gap-2">
                      <MapPin className="h-4 w-4 text-accent shrink-0" />
                      <div>
                        <p className="text-sm leading-relaxed">{order.delivery_address}</p>
                        <p className="text-xs text-muted-foreground">{order.delivery_city}</p>
                        {(order as any).latitude && (
                          <a 
                            href={`https://www.google.com/maps?q=${(order as any).latitude},${(order as any).longitude}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[10px] text-accent hover:underline flex items-center gap-1 mt-1"
                          >
                            View on Map <ChevronRight className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Payment</span>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm capitalize">{order.payment_method.replace('_', ' ')}</span>
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-tighter px-2 py-0.5 rounded border ${
                        (order as any).payment_status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                      }`}>
                        {(order as any).payment_status || 'pending'}
                      </span>
                    </div>
                  </div>

                  {selectedOrder?.latitude && selectedOrder?.longitude && (
                    <div>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Delivery Location</span>
                      <a 
                        href={`https://www.google.com/maps?q=${selectedOrder.latitude},${selectedOrder.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-accent hover:underline text-xs"
                      >
                        <MapPin className="h-3 w-3" />
                        View on Google Maps ({selectedOrder.latitude.toFixed(4)}, {selectedOrder.longitude.toFixed(4)})
                      </a>
                    </div>
                  )}
                </div>

                {/* Actions & Totals */}
                <div className="lg:w-1/3 space-y-6 border-l border-border/10 lg:pl-8 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">Order Total</span>
                    <p className="font-serif text-3xl font-bold text-accent">{formatMMK(order.total_amount_mmk)}</p>
                    <p className="text-xs text-muted-foreground italic">Captured @ $1 = {formatMMK(order.usd_mmk_rate)} MMK</p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button className="w-full bg-accent text-white hover:bg-accent/90 rounded-xl h-12 uppercase tracking-widest text-[10px] font-bold">
                          Update Status
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-background/95 backdrop-blur-xl border-accent/20">
                        <DialogHeader>
                          <DialogTitle className="font-serif text-2xl">Update Order Status</DialogTitle>
                          <DialogDescription>
                            Changing the status will notify the customer and record history.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="py-4 space-y-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">New Status</label>
                            <select 
                              className="w-full p-3 rounded-xl border border-border/40 bg-background/50 outline-none focus:ring-1 focus:ring-accent"
                              defaultValue={order.status}
                              id={`status-select-${order.id}`}
                            >
                              <option value="pending">Pending</option>
                              <option value="payment_review">Payment Review</option>
                              <option value="payment_confirmed">Payment Confirmed</option>
                              <option value="preparing">Preparing</option>
                              <option value="dispatched">Dispatched</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                              <option value="rejected">Rejected</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Notes</label>
                            <Textarea 
                              placeholder="Internal note or customer update..." 
                              className="bg-background/50 border-border/40"
                              value={updateNote}
                              onChange={(e) => setUpdateNote(e.target.value)}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            variant="ghost" 
                            onClick={() => {
                              setSelectedOrder(null);
                              setUpdateNote("");
                            }}
                          >
                            Cancel
                          </Button>
                          <Button 
                            className="bg-accent text-white hover:bg-accent/90"
                            onClick={() => {
                              const select = document.getElementById(`status-select-${order.id}`) as HTMLSelectElement;
                              statusMutation.mutate({
                                orderId: order.id,
                                status: select.value,
                                notes: updateNote
                              });
                            }}
                          >
                            Apply Changes
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>

                    <Button 
                      variant="outline" 
                      className="w-full border-border/40 text-foreground hover:bg-muted/10 rounded-xl h-12 uppercase tracking-widest text-[10px] font-bold"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Detailed View Modal */}
        {selectedOrder && (
          <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
            <DialogContent className="max-w-4xl bg-background/95 backdrop-blur-xl border-accent/20 overflow-y-auto max-h-[90vh]">
              <DialogHeader>
                <DialogTitle className="font-serif text-3xl">Order #{selectedOrder.order_number}</DialogTitle>
              </DialogHeader>
              
              <div className="mt-6 space-y-12">
                {/* Items Table */}
                <section>
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent mb-4">Order Items</h4>
                  <div className="rounded-xl border border-border/40 overflow-hidden">
                    <table className="w-full text-left">
                      <thead className="bg-muted/10 text-[10px] uppercase font-bold tracking-widest border-b border-border/40">
                        <tr>
                          <th className="px-6 py-4">Product</th>
                          <th className="px-6 py-4">SKU</th>
                          <th className="px-6 py-4">Mode</th>
                          <th className="px-6 py-4">Qty</th>
                          <th className="px-6 py-4 text-right">Unit Price</th>
                          <th className="px-6 py-4 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/20">
                        {selectedOrder.order_items.map((item: any) => (
                          <tr key={item.id} className="text-sm">
                            <td className="px-6 py-4">{item.product_name}</td>
                            <td className="px-6 py-4 font-mono text-xs">{item.sku || '-'}</td>
                            <td className="px-6 py-4 capitalize text-xs">{item.purchasing_mode}</td>
                            <td className="px-6 py-4">{item.quantity}</td>
                            <td className="px-6 py-4 text-right">${item.unit_price_usd.toFixed(2)}</td>
                            <td className="px-6 py-4 text-right font-bold">${item.total_price_usd.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  {/* Status History */}
                  <section>
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent mb-4">Status History</h4>
                    <div className="space-y-6">
                      {selectedOrder.order_status_history.map((history: any) => (
                        <div key={history.id} className="flex gap-4 relative">
                          <div className="h-2 w-2 rounded-full bg-accent mt-1.5 shrink-0" />
                          <div className="space-y-1">
                            <div className="flex items-center gap-3">
                              <div className="flex flex-col">
                                <div className="flex items-center gap-3">
                                  <span className="text-sm font-bold uppercase tracking-wider">{history.status.replace('_', ' ')}</span>
                                  {history.previous_status && (
                                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                      <ChevronRight className="h-2 w-2" />
                                      from {history.previous_status.replace('_', ' ')}
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-muted-foreground">{new Date(history.created_at).toLocaleString()}</span>
                              </div>
                            </div>
                            {history.notes && <p className="text-xs text-muted-foreground italic">"{history.notes}"</p>}
                            <p className="text-[9px] text-accent font-bold uppercase tracking-tighter">Changed by {history.profiles?.full_name || 'Admin'}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Summary Box */}
                  <section className="p-8 rounded-2xl border border-accent/20 bg-accent/5 space-y-6">
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">Financial Summary</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Subtotal (USD)</span>
                        <span>${selectedOrder.total_amount_usd.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Exchange Rate</span>
                        <span>$1 = {formatMMK(selectedOrder.usd_mmk_rate)} MMK</span>
                      </div>
                      <div className="pt-4 border-t border-accent/20 flex justify-between items-baseline">
                        <span className="text-accent font-bold uppercase tracking-widest text-xs">Total MMK</span>
                        <span className="text-3xl font-serif font-bold text-accent">{formatMMK(selectedOrder.total_amount_mmk)}</span>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}
