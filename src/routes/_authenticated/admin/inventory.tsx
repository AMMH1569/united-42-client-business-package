import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getInventoryHistory, adjustStock } from "@/lib/management.functions";
import { getProducts } from "@/lib/catalog.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  History,
  ArrowUp,
  ArrowDown,
  Plus,
  Minus,
  AlertTriangle,
  Search,
  ArrowRightLeft,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";

type InventoryRow = Database["public"]["Tables"]["inventory_transactions"]["Row"];
type InventoryEntry = InventoryRow & {
  product: { name: string | null; sku: string | null } | null;
  previous_quantity?: number | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isInventoryEntry(value: unknown): value is InventoryEntry {
  if (!isRecord(value)) return false;
  const product = value["product"];
  return (
    typeof value["id"] === "string" &&
    typeof value["product_id"] === "string" &&
    typeof value["quantity"] === "number" &&
    typeof value["type"] === "string" &&
    (value["previous_quantity"] === undefined ||
      value["previous_quantity"] === null ||
      typeof value["previous_quantity"] === "number") &&
    (value["created_at"] === null || typeof value["created_at"] === "string") &&
    (product === null ||
      (isRecord(product) &&
        (product["name"] === null || typeof product["name"] === "string") &&
        (product["sku"] === null || typeof product["sku"] === "string")))
  );
}

async function fetchInventoryHistory(): Promise<InventoryEntry[]> {
  const result: unknown = await getInventoryHistory();
  return Array.isArray(result) ? result.filter(isInventoryEntry) : [];
}

export const Route = createFileRoute("/_authenticated/admin/inventory")({
  component: AdminInventory,
});

function AdminInventory() {
  const queryClient = useQueryClient();
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [adjustAmount, setAdjustAmount] = useState(1);
  const [adjustType, setAdjustType] = useState<"in" | "out">("in");

  const { data: history } = useSuspenseQuery({
    queryKey: ["admin", "inventory", "history"],
    queryFn: fetchInventoryHistory,
  });

  const { data: productData } = useSuspenseQuery({
    queryKey: ["admin", "inventory", "products"],
    queryFn: () => getProducts({ data: { pageSize: 50 } }),
  });

  const adjustMutation = useMutation({
    mutationFn: (vars: { productId: string; quantity: number; type: "in" | "out" }) =>
      adjustStock({
        data: {
          productId: vars.productId,
          quantity: vars.quantity,
          type: vars.type,
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "inventory"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success("Stock adjusted successfully");
      setSelectedProduct(null);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to adjust stock");
    },
  });

  const handleAdjust = () => {
    if (!selectedProduct) return;
    adjustMutation.mutate({
      productId: selectedProduct,
      quantity: adjustAmount,
      type: adjustType,
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-serif">Inventory Control</h2>
        <p className="text-muted-foreground">Track stock levels and movement</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Adjustment Panel */}
        <Card className="lg:col-span-1 bg-background/50 border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowRightLeft className="h-5 w-5 text-primary" /> Stock Adjustment
            </CardTitle>
            <CardDescription>Manually update inventory</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider">Select Product</label>
              <select
                className="w-full h-10 px-3 rounded-md border bg-background text-sm"
                value={selectedProduct || ""}
                onChange={(e) => setSelectedProduct(e.target.value)}
              >
                <option value="">Choose a product...</option>
                {productData?.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <Button
                variant={adjustType === "in" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setAdjustType("in")}
              >
                <Plus className="h-4 w-4 mr-2" /> Stock In
              </Button>
              <Button
                variant={adjustType === "out" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setAdjustType("out")}
              >
                <Minus className="h-4 w-4 mr-2" /> Stock Out
              </Button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider">Quantity</label>
              <Input
                type="number"
                min="1"
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(parseInt(e.target.value) || 1)}
              />
            </div>

            <Button
              className="w-full"
              disabled={!selectedProduct || adjustMutation.isPending}
              onClick={handleAdjust}
            >
              Update Stock
            </Button>
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card className="lg:col-span-2 bg-background/50 border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" /> Stock History
            </CardTitle>
            <CardDescription>Recent inventory movements</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/30">
                  <tr>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">
                      Product
                    </th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">
                      Type
                    </th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">
                      Qty
                    </th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">
                      Prev
                    </th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {history.map((tx) => (
                    <tr key={tx.id} className="hover:bg-muted/20">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-medium">{tx.product?.name}</span>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            {tx.product?.sku}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {tx.type === "in" ? (
                          <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 gap-1 font-bold">
                            <ArrowUp className="h-3 w-3" /> IN
                          </Badge>
                        ) : tx.type === "out" ? (
                          <Badge className="bg-red-500/10 text-red-500 border-red-500/20 gap-1 font-bold">
                            <ArrowDown className="h-3 w-3" /> OUT
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="gap-1 font-bold">
                            ADJ
                          </Badge>
                        )}
                      </td>
                      <td className="px-6 py-4 font-bold">
                        {tx.quantity > 0 ? `+${tx.quantity}` : tx.quantity}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{tx.previous_quantity}</td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {tx.created_at ? format(new Date(tx.created_at), "MMM d, HH:mm") : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
