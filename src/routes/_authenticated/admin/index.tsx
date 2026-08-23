import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getDashboardStats } from "@/lib/management.functions";
import { 
  TrendingUp, 
  Users, 
  Package, 
  ShoppingCart, 
  AlertTriangle,
  ArrowUpRight,
  Clock
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency, cn } from "@/lib/utils";
import { format } from "date-fns";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data: stats } = useSuspenseQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => getDashboardStats(),
  });


  const cards = [
    { 
      title: "Total Revenue", 
      value: formatCurrency(stats.totalRevenue), 
      icon: TrendingUp, 
      description: "Lifetime earnings",
      color: "text-emerald-500"
    },
    { 
      title: "Orders", 
      value: stats.totalOrders, 
      icon: ShoppingCart, 
      description: "Processed transactions",
      color: "text-blue-500"
    },
    { 
      title: "Customers", 
      value: stats.customersCount, 
      icon: Users, 
      description: "Registered profiles",
      color: "text-purple-500"
    },
    { 
      title: "Products", 
      value: stats.productsCount, 
      icon: Package, 
      description: "Active catalog items",
      color: "text-orange-500"
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.title} className="bg-background/50 backdrop-blur-sm border-primary/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <card.icon className={cn("h-4 w-4", card.color)} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        {/* Recent Orders */}
        <Card className="lg:col-span-4 bg-background/50 backdrop-blur-sm border-primary/10">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-serif">Recent Orders</CardTitle>
              <CardDescription>Latest customer transactions</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <a href="/admin/orders">View All</a>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentOrders.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No recent orders found.</p>
              ) : (
                stats.recentOrders.map((order: any) => (
                  <div key={order.id} className="flex items-center justify-between p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                        <ShoppingCart className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-none">{order.order_number}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {order.customer_email} • {format(new Date(order.created_at), "MMM d, HH:mm")}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">{formatCurrency(order.total_amount)}</p>
                      <p className={cn(
                        "text-[10px] uppercase font-bold tracking-wider mt-1",
                        order.status === "completed" ? "text-emerald-500" : "text-amber-500"
                      )}>
                        {order.status}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Alerts & Pending */}
        <Card className="lg:col-span-3 bg-background/50 backdrop-blur-sm border-primary/10">
          <CardHeader>
            <CardTitle className="font-serif">Inventory & Payments</CardTitle>
            <CardDescription>Actions required</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <AlertTriangle className="h-3 w-3" /> Inventory Alerts
              </h4>
              <div className="grid gap-2">
                <div className="flex items-center justify-between p-2 rounded border bg-orange-500/5 border-orange-500/20">
                  <span className="text-xs font-medium">Low Stock Items</span>
                  <span className="text-xs font-bold text-orange-500">{stats.lowStockCount}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded border bg-red-500/5 border-red-500/20">
                  <span className="text-xs font-medium">Out of Stock</span>
                  <span className="text-xs font-bold text-red-500">{stats.outOfStockCount}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Clock className="h-3 w-3" /> Pending Payments
              </h4>
              {stats.pendingPayments.length === 0 ? (
                <p className="text-xs text-muted-foreground py-2 italic text-center">All payments processed.</p>
              ) : (
                <div className="space-y-2">
                  {stats.pendingPayments.slice(0, 3).map((payment: any) => (
                    <div key={payment.id} className="flex items-center justify-between p-2 rounded border bg-muted/50">
                      <div className="truncate pr-2">
                        <p className="text-xs font-medium truncate">{payment.order_number}</p>
                        <p className="text-[10px] text-muted-foreground">Manual Verification</p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
                        <a href={`/admin/payments?search=${payment.order_number}`}>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </Button>
                    </div>
                  ))}
                  {stats.pendingPayments.length > 3 && (
                    <Button variant="link" className="w-full text-[10px] h-4" asChild>
                      <a href="/admin/payments">View all {stats.pendingPayments.length} pending</a>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Helper utility (inline for now as it uses cn)
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
