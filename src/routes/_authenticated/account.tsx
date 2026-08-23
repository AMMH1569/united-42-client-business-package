import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getProfile, getOrders, getAddresses } from "@/lib/auth.functions";
import { formatMMK } from "@/lib/commerce.server";
import { 
  User, 
  Package, 
  MapPin, 
  LogOut, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  CreditCard,
  AlertCircle,
  TrendingUp,
  ExternalLink,
  FileText
} from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/account")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["profile"],
        queryFn: () => getProfile(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["orders"],
        queryFn: () => getOrders(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["addresses"],
        queryFn: () => getAddresses(),
      }),
    ]);
  },
  head: () => ({
    meta: [
      { title: "My Account | UNITED 42" },
      { name: "description", content: "Manage your UNITED 42 account, view order history with exchange rate snapshots, and update delivery addresses." },
    ],
  }),
  component: AccountPage,
});

type Tab = "profile" | "orders" | "addresses";

function AccountPage() {
  const [activeTab, setActiveTab] = useState<Tab>("profile");

  const { data: profile } = useSuspenseQuery({
    queryKey: ["profile"],
    queryFn: () => getProfile(),
  });

  const { data: orders } = useSuspenseQuery({
    queryKey: ["orders"],
    queryFn: () => getOrders(),
  });

  const { data: addresses } = useSuspenseQuery({
    queryKey: ["addresses"],
    queryFn: () => getAddresses(),
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans pt-32 pb-20">
      <div className="container mx-auto px-4 max-w-6xl">
        <header className="mb-12 space-y-2">
          <h1 className="text-5xl font-serif">Account</h1>
          <p className="text-muted-foreground italic">Welcome back, {profile?.full_name || 'Valued Customer'}</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-1">
            <nav className="flex flex-col space-y-2 sticky top-32">
              <button 
                onClick={() => setActiveTab("profile")}
                className={`flex items-center gap-3 px-6 py-4 rounded-xl border transition-all text-left font-serif text-lg ${
                  activeTab === "profile" 
                    ? "bg-accent/10 border-accent text-accent shadow-[0_0_15px_rgba(202,138,4,0.1)]" 
                    : "border-border/40 hover:border-accent/30 text-muted-foreground"
                }`}
              >
                <User className="h-5 w-5" />
                Profile
              </button>
              <button 
                onClick={() => setActiveTab("orders")}
                className={`flex items-center gap-3 px-6 py-4 rounded-xl border transition-all text-left font-serif text-lg ${
                  activeTab === "orders" 
                    ? "bg-accent/10 border-accent text-accent shadow-[0_0_15px_rgba(202,138,4,0.1)]" 
                    : "border-border/40 hover:border-accent/30 text-muted-foreground"
                }`}
              >
                <Package className="h-5 w-5" />
                Order History
              </button>
              <button 
                onClick={() => setActiveTab("addresses")}
                className={`flex items-center gap-3 px-6 py-4 rounded-xl border transition-all text-left font-serif text-lg ${
                  activeTab === "addresses" 
                    ? "bg-accent/10 border-accent text-accent shadow-[0_0_15px_rgba(202,138,4,0.1)]" 
                    : "border-border/40 hover:border-accent/30 text-muted-foreground"
                }`}
              >
                <MapPin className="h-5 w-5" />
                Saved Addresses
              </button>
              <div className="pt-8 mt-8 border-t border-border/40">
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-6 py-4 rounded-xl border border-destructive/20 text-destructive hover:bg-destructive/5 transition-all w-full text-left font-serif text-lg"
                >
                  <LogOut className="h-5 w-5" />
                  Sign Out
                </button>
              </div>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-3">
            <div className="rounded-2xl border border-border/40 bg-card/30 p-8 backdrop-blur-sm min-h-[500px]">
              
              {/* Profile Section */}
              {activeTab === "profile" && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <h2 className="text-3xl font-serif">Profile Information</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Full Name</label>
                      <div className="p-4 rounded-xl border border-border/50 bg-background/50 text-lg">
                        {profile?.full_name || "---"}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Email Address</label>
                      <div className="p-4 rounded-xl border border-border/50 bg-background/50 text-lg text-muted-foreground">
                        {profile?.email || "---"}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Phone Number</label>
                      <div className="p-4 rounded-xl border border-border/50 bg-background/50 text-lg">
                        {profile?.phone || "Not provided"}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Order History Section */}
              {activeTab === "orders" && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <h2 className="text-3xl font-serif">Order History</h2>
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
                                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-bold border uppercase tracking-tighter ${
                                    order.payment_status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                                  }`}>
                                    Pay: {order.payment_status || 'pending'}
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
                                <span className="text-sm">{new Date(order.created_at).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                            {/* Snapshot Details */}
                            <div className="md:col-span-2 space-y-4">
                              <div className="flex items-center gap-2 text-accent">
                                <TrendingUp className="h-4 w-4" />
                                <span className="text-[10px] font-bold uppercase tracking-widest">Exchange Rate Snapshot</span>
                              </div>
                              <div className="p-4 rounded-xl border border-accent/10 bg-accent/5 flex items-center justify-between">
                                <span className="text-xs text-muted-foreground italic">Captured at checkout:</span>
                                <span className="font-serif font-bold text-accent">$1 = {formatMMK(order.usd_mmk_rate)} MMK</span>
                              </div>
                              <div className="space-y-2">
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Items</span>
                                <div className="space-y-2">
                                  {order.order_items?.map((item: any) => (
                                    <div key={item.id} className="flex justify-between text-sm py-1 border-b border-border/10 last:border-0">
                                      <span className="text-muted-foreground">{item.product_name} x {item.quantity}</span>
                                      <span className="font-serif">${(item.unit_price_usd || 0).toFixed(2)}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                            
                            {/* Totals */}
                            <div className="space-y-6 md:border-l md:border-border/40 md:pl-8">
                              <div>
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">USD Total</span>
                                <span className="font-serif text-2xl font-bold">${order.total_amount_usd.toFixed(2)}</span>
                              </div>
                              <div className="p-4 rounded-xl border border-accent/20 bg-accent/5">
                                <span className="text-[10px] font-bold text-accent uppercase tracking-widest mb-1 block">MMK Total Paid</span>
                                <span className="font-serif text-3xl font-bold text-accent">{formatMMK(order.total_amount_mmk)}</span>
                                <span className="text-[10px] block text-accent/60 font-medium mt-1 uppercase">MMK</span>
                              </div>
                              <Link 
                                to="/checkout/success/$orderId" 
                                params={{ orderId: order.order_number }}
                                className={`flex items-center justify-center gap-2 w-full py-3 rounded-xl border transition-all text-xs uppercase tracking-widest font-bold ${
                                  order.status === 'pending' && (order.payment_method === 'kbz_pay' || order.payment_method === 'bank_transfer') && !order.payment_proof_url
                                    ? 'bg-accent text-white border-accent hover:bg-accent/90'
                                    : 'border-border/40 hover:border-accent text-foreground'
                                }`}
                              >
                                {order.status === 'pending' && (order.payment_method === 'kbz_pay' || order.payment_method === 'bank_transfer') && !order.payment_proof_url ? (
                                  <>
                                    Upload Payment Proof
                                    <FileText className="h-4 w-4" />
                                  </>
                                ) : (
                                  <>
                                    Order Details
                                    <ExternalLink className="h-4 w-4" />
                                  </>
                                )}
                              </Link>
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
                      <Link to="/shop" className="text-accent underline underline-offset-4 font-serif">Explore our collection</Link>
                    </div>
                  )}
                </div>
              )}

              {/* Addresses Section */}
              {activeTab === "addresses" && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-serif">Saved Addresses</h2>
                    <button className="text-[10px] font-bold uppercase tracking-widest text-accent flex items-center gap-2 border border-accent/20 px-4 py-2 rounded-full hover:bg-accent/5 transition-all">
                      Add New Address
                    </button>
                  </div>
                  
                  {addresses.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {addresses.map((addr: any) => (
                        <div 
                          key={addr.id} 
                          className="p-6 rounded-2xl border border-border/40 bg-background/20 relative group hover:border-accent/30 transition-all"
                        >
                          <div className="flex justify-between mb-4">
                            <span className="text-[10px] font-bold text-accent uppercase tracking-[0.2em]">
                              {addr.is_default ? "Default Address" : "Shipping Address"}
                            </span>
                            <MapPin className="h-4 w-4 text-muted-foreground/40 group-hover:text-accent transition-colors" />
                          </div>
                          <div className="space-y-1">
                            <p className="font-bold text-lg">{addr.full_name}</p>
                            <p className="text-sm text-muted-foreground">{addr.phone}</p>
                            <p className="text-sm mt-2">{addr.address_line1}</p>
                            {addr.address_line2 && <p className="text-sm">{addr.address_line2}</p>}
                            <p className="text-sm">{addr.city}, {addr.state} {addr.postal_code}</p>
                            <p className="text-sm text-muted-foreground uppercase tracking-widest text-[10px] mt-2">{addr.country}</p>
                          </div>
                          <div className="mt-6 flex gap-4 border-t border-border/20 pt-4">
                            <button className="text-[10px] font-bold uppercase text-muted-foreground hover:text-accent transition-colors">Edit</button>
                            {!addr.is_default && (
                              <button className="text-[10px] font-bold uppercase text-muted-foreground hover:text-accent transition-colors">Set as Default</button>
                            )}
                            <button className="text-[10px] font-bold uppercase text-destructive/60 hover:text-destructive transition-colors ml-auto">Delete</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                      <div className="h-20 w-20 rounded-full bg-muted/10 flex items-center justify-center text-muted-foreground/30">
                        <MapPin className="h-10 w-10" />
                      </div>
                      <p className="text-muted-foreground">No saved addresses found.</p>
                    </div>
                  )}
                </div>
              )}

            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
