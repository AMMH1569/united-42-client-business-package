import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getInventoryHistory, adjustStock } from "@/lib/management.functions";
import { supabase } from "@/integrations/supabase/client";
import { 
  Package, 
  ArrowUpRight, 
  ArrowDownRight, 
  History, 
  Search,
  Plus,
  Minus,
  AlertTriangle,
  RefreshCcw,
  CheckCircle2
} from "lucide-react";
import { useState } from "react";
import { formatMMK } from "@/lib/commerce.server";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/inventory")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["inventory-history"],
      queryFn: () => getInventoryHistory(),
    });
    // We also need products for selection
    const { data: products } = await supabase.from("products").select("id, name, sku, stock_quantity").order("name");
    return { products: products || [] };
  },
  head: () => ({
    meta: [
      { title: "Inventory Management | UNITED 42 Admin" },
    ],
  }),
  component: InventoryAdminPage,
});

function InventoryAdminPage() {
  const { products } = Route.useLoaderData();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [adjustQty, setAdjustQty] = useState(1);
  const [adjustType, setAdjustType] = useState<"in" | "out" | "adjustment">("in");
  const [notes, setNotes] = useState("");

  const { data: history } = useSuspenseQuery({
    queryKey: ["inventory-history"],
    queryFn: () => getInventoryHistory(),
  });

  const mutation = useMutation({
    mutationFn: (args: { productId: string, quantity: number, type: "in" | "out" | "adjustment", notes?: string }) => adjustStock({ data: args }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory-history"] });
      toast.success("Inventory adjusted successfully");
      setSelectedProductId("");
      setAdjustQty(1);
      setNotes("");
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.sku && p.sku.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-background text-foreground pt-32 pb-20">
      <div className="container mx-auto px-4">
        <header className="mb-12 flex justify-between items-end">
          <div className="space-y-2">
            <h1 className="text-5xl font-serif">Inventory</h1>
            <p className="text-muted-foreground italic">Track and adjust stock levels across the catalog</p>
          </div>
          <div className="flex gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Search products..."
                className="pl-10 pr-4 py-2 rounded-xl border border-border/40 bg-card/30 backdrop-blur-sm focus:ring-1 focus:ring-accent outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Adjustment Panel */}
          <div className="lg:col-span-1 space-y-8">
            <div className="rounded-2xl border border-border/40 bg-card/30 p-8 backdrop-blur-sm space-y-6">
              <h2 className="text-2xl font-serif">Quick Adjustment</h2>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Select Product</label>
                  <select 
                    className="w-full p-4 rounded-xl border border-border/50 bg-background/50 outline-none focus:ring-1 focus:ring-accent"
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                  >
                    <option value="">Choose a product...</option>
                    {filteredProducts.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.stock_quantity || 0} in stock)</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => setAdjustType("in")}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl border transition-all text-[10px] uppercase font-bold tracking-widest ${
                      adjustType === "in" ? "bg-emerald-500/10 border-emerald-500 text-emerald-500" : "border-border/40 text-muted-foreground"
                    }`}
                  >
                    <Plus className="h-3 w-3" />
                    Stock In
                  </button>
                  <button 
                    onClick={() => setAdjustType("out")}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl border transition-all text-[10px] uppercase font-bold tracking-widest ${
                      adjustType === "out" ? "bg-red-500/10 border-red-500 text-red-500" : "border-border/40 text-muted-foreground"
                    }`}
                  >
                    <Minus className="h-3 w-3" />
                    Stock Out
                  </button>
                  <button 
                    onClick={() => setAdjustType("adjustment")}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl border transition-all text-[10px] uppercase font-bold tracking-widest ${
                      adjustType === "adjustment" ? "bg-blue-500/10 border-blue-500 text-blue-500" : "border-border/40 text-muted-foreground"
                    }`}
                  >
                    <RefreshCcw className="h-3 w-3" />
                    Manual
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Quantity</label>
                  <input 
                    type="number" 
                    min="1"
                    className="w-full p-4 rounded-xl border border-border/50 bg-background/50 outline-none focus:ring-1 focus:ring-accent"
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(parseInt(e.target.value) || 0)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Notes</label>
                  <textarea 
                    rows={3}
                    className="w-full p-4 rounded-xl border border-border/50 bg-background/50 outline-none focus:ring-1 focus:ring-accent resize-none"
                    placeholder="Reason for adjustment..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <button 
                  disabled={!selectedProductId || adjustQty <= 0 || mutation.isPending}
                  onClick={() => mutation.mutate({ productId: selectedProductId, quantity: adjustQty, type: adjustType, notes })}
                  className="w-full py-4 rounded-xl bg-accent text-white font-serif text-lg hover:bg-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(202,138,4,0.2)]"
                >
                  {mutation.isPending ? "Processing..." : "Update Inventory"}
                </button>
              </div>
            </div>

            {/* Low Stock Alert */}
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-8 backdrop-blur-sm space-y-4">
              <div className="flex items-center gap-2 text-amber-500">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="font-serif text-xl">Low Stock Alerts</h3>
              </div>
              <div className="space-y-3">
                {products.filter(p => (p.stock_quantity || 0) < 10).map(p => (
                  <div key={p.id} className="flex justify-between items-center text-sm border-b border-amber-500/10 pb-2 last:border-0">
                    <span className="text-muted-foreground">{p.name}</span>
                    <span className="font-bold text-amber-500">{p.stock_quantity || 0} left</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* History Panel */}
          <div className="lg:col-span-2 space-y-8">
            <div className="rounded-2xl border border-border/40 bg-card/30 p-8 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-8">
                <History className="h-6 w-6 text-accent" />
                <h2 className="text-3xl font-serif">Inventory Logs</h2>
              </div>

              <div className="space-y-6">
                {history.map((log: any) => (
                  <div 
                    key={log.id} 
                    className="p-6 rounded-2xl border border-border/40 bg-background/20 flex flex-wrap items-center justify-between gap-6 hover:border-accent/20 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${
                        log.type === 'in' ? 'bg-emerald-500/10 text-emerald-500' : 
                        log.type === 'out' ? 'bg-red-500/10 text-red-500' : 
                        'bg-blue-500/10 text-blue-500'
                      }`}>
                        {log.type === 'in' ? <ArrowUpRight className="h-6 w-6" /> : 
                         log.type === 'out' ? <ArrowDownRight className="h-6 w-6" /> : 
                         <RefreshCcw className="h-6 w-6" />}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-serif text-lg leading-tight">{log.product?.name}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[9px] text-accent font-bold uppercase tracking-tighter">
                            By {log.profiles?.full_name || 'Admin'}
                          </span>
                          <span className="text-[9px] text-muted-foreground uppercase tracking-widest font-mono">
                            {log.product?.sku || 'NO-SKU'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-12">
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">Change</span>
                        <span className={`font-serif text-xl font-bold ${
                          log.type === 'in' ? 'text-emerald-500' : 
                          log.type === 'out' ? 'text-red-500' : 
                          'text-blue-500'
                        }`}>
                          {log.type === 'in' ? '+' : log.type === 'out' ? '-' : ''}{log.quantity}
                        </span>
                      </div>
                      {log.previous_quantity !== null && (
                        <div className="text-right">
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">Final Stock</span>
                          <span className="text-sm font-bold text-accent">
                            {log.previous_quantity + (log.type === 'in' ? log.quantity : log.type === 'out' ? -log.quantity : log.quantity)}
                          </span>
                        </div>
                      )}
                      <div className="text-right max-w-[200px]">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">Reason</span>
                        <span className="text-xs text-muted-foreground line-clamp-1 italic">{log.notes || 'No notes'}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">Date</span>
                        <span className="text-sm whitespace-nowrap">{new Date(log.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
