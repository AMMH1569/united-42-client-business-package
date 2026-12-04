import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "@/lib/management.functions";
import {
  TrendingUp,
  Users,
  Package,
  ShoppingCart,
  AlertCircle,
  Clock,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatMMK } from "@/lib/commerce.server";
import { format } from "date-fns";
import { Link } from "@tanstack/react-router";
import type { Database } from "@/integrations/supabase/types";

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type DashboardRecentOrder = Pick<
  OrderRow,
  "id" | "order_number" | "status" | "total_amount_mmk" | "created_at"
> & { profiles: Pick<ProfileRow, "full_name"> | null };
type DashboardStats = {
  totalRevenue: number;
  totalOrders: number;
  productsCount: number;
  customersCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  recentOrders: DashboardRecentOrder[];
  pendingPaymentsCount: number;
  lowStockThreshold: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDashboardRecentOrder(value: unknown): value is DashboardRecentOrder {
  if (!isRecord(value)) return false;
  const profile = value["profiles"];
  return (
    typeof value["id"] === "string" &&
    (typeof value["order_number"] === "string" || value["order_number"] === null) &&
    typeof value["status"] === "string" &&
    (typeof value["total_amount_mmk"] === "number" || value["total_amount_mmk"] === null) &&
    typeof value["created_at"] === "string" &&
    (profile === null ||
      (isRecord(profile) &&
        (typeof profile["full_name"] === "string" || profile["full_name"] === null)))
  );
}

async function fetchDashboardStats(): Promise<DashboardStats> {
  const result: unknown = await getDashboardStats();
  const recentOrders: unknown = isRecord(result) ? result["recentOrders"] : null;
  if (
    !isRecord(result) ||
    ![
      "totalRevenue",
      "totalOrders",
      "productsCount",
      "customersCount",
      "lowStockCount",
      "outOfStockCount",
      "pendingPaymentsCount",
      "lowStockThreshold",
    ].every((key) => typeof result[key] === "number") ||
    !Array.isArray(recentOrders)
  ) {
    throw new Error("Dashboard data is invalid");
  }

  return {
    totalRevenue: Number(result["totalRevenue"]),
    totalOrders: Number(result["totalOrders"]),
    productsCount: Number(result["productsCount"]),
    customersCount: Number(result["customersCount"]),
    lowStockCount: Number(result["lowStockCount"]),
    outOfStockCount: Number(result["outOfStockCount"]),
    pendingPaymentsCount: Number(result["pendingPaymentsCount"]),
    lowStockThreshold: Number(result["lowStockThreshold"]),
    recentOrders: recentOrders.filter(isDashboardRecentOrder),
  };
}

export const Route = createFileRoute("/_authenticated/admin/dashboard")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const {
    data: stats,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: fetchDashboardStats,
    refetchInterval: 30000, // Auto-refresh every 30 seconds for "live" feel
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="p-8 text-sm uppercase tracking-widest text-muted-foreground">
        Loading overview…
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="space-y-4 p-8">
        <h2 className="text-2xl font-serif">Executive Overview</h2>
        <p className="text-sm text-destructive">
          {error instanceof Error ? error.message : "Could not load dashboard metrics."}
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const cards = [
    {
      label: "Total Revenue (MMK)",
      value: formatMMK(stats.totalRevenue),
      icon: TrendingUp,
      color: "text-emerald-500",
      description: "Lifetime revenue (MMK)",
    },
    {
      label: "Active Orders",
      value: stats.totalOrders,
      icon: ShoppingCart,
      color: "text-blue-500",
      description: `${stats.pendingPaymentsCount} awaiting payment`,
    },
    {
      label: "Total Customers",
      value: stats.customersCount,
      icon: Users,
      color: "text-purple-500",
      description: "Registered profiles",
    },
    {
      label: "Total Products",
      value: stats.productsCount,
      icon: Package,
      color: "text-amber-500",
      description: `${stats.lowStockCount} low stock alerts (including out of stock)`,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-serif">Executive Overview</h2>
        <p className="text-muted-foreground">Monitor platform performance and key metrics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label} className="bg-background/50 backdrop-blur-sm border-primary/10">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                {card.label}
              </CardTitle>
              <card.icon className={cn("h-4 w-4", card.color)} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-tighter italic">
                {card.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <Card className="bg-background/50 border-primary/10 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-serif">Recent Orders</CardTitle>
              <CardDescription>Latest transactions across the platform</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-xs uppercase tracking-widest font-bold"
            >
              <Link to="/admin/orders">
                View All <ArrowRight className="ml-2 h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b bg-muted/30">
                  <tr>
                    <th className="px-6 py-3 font-bold uppercase tracking-widest text-[10px]">
                      Order
                    </th>
                    <th className="px-6 py-3 font-bold uppercase tracking-widest text-[10px]">
                      Customer
                    </th>
                    <th className="px-6 py-3 font-bold uppercase tracking-widest text-[10px]">
                      Status
                    </th>
                    <th className="px-6 py-3 font-bold uppercase tracking-widest text-[10px]">
                      Total
                    </th>
                    <th className="px-6 py-3 font-bold uppercase tracking-widest text-[10px]">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {stats.recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4 font-bold">
                        {order.order_number || order.id.slice(0, 8)}
                      </td>
                      <td className="px-6 py-4">{order.profiles?.full_name || "Guest"}</td>
                      <td className="px-6 py-4 capitalize">
                        <Badge variant="outline" className="text-[9px] font-bold px-1.5 py-0 h-4">
                          {order.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 font-bold">
                        {formatMMK(Number(order.total_amount_mmk ?? 0))}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {order.created_at ? format(new Date(order.created_at), "MMM d") : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Low Stock Alerts */}
        <Card className="bg-background/50 border-primary/10 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-serif">Inventory Alerts</CardTitle>
              <CardDescription>Products requiring immediate attention</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-xs uppercase tracking-widest font-bold text-amber-500"
            >
              <Link to="/admin/inventory">
                Restock <ArrowRight className="ml-2 h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-0 divide-y divide-border/10">
              {stats.outOfStockCount > 0 && (
                <div
                  className="flex items-center gap-3 p-4 bg-red-500/5 hover:bg-red-500/10 transition-colors cursor-pointer"
                  onClick={() => (window.location.href = "/admin/inventory")}
                >
                  <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-bold">
                      {stats.outOfStockCount} Products Out of Stock
                    </p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      Critical Action Required
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
              {stats.lowStockCount > 0 && (
                <div
                  className="flex items-center gap-3 p-4 bg-amber-500/5 hover:bg-amber-500/10 transition-colors cursor-pointer"
                  onClick={() => (window.location.href = "/admin/inventory")}
                >
                  <Clock className="h-5 w-5 text-amber-500 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-bold">{stats.lowStockCount} Low Stock Items</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      Running below threshold ({stats.lowStockThreshold} units)
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
              {stats.lowStockCount === 0 && stats.outOfStockCount === 0 && (
                <div className="p-8 text-center text-muted-foreground italic text-sm">
                  Inventory levels are optimal across all categories.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Helper function for class merging
function cn(...classes: unknown[]) {
  return classes.filter(Boolean).join(" ");
}
