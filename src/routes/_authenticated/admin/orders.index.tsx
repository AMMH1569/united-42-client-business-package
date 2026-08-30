import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAdminOrders, updateOrderStatus, deleteOrder, deleteAllOrders } from "@/lib/management.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, cn } from "@/lib/utils";
import { format } from "date-fns";
import { 
  Search, 
  Filter, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Package,
  Truck,
  Trash2
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/orders/")({
  component: AdminOrders,
});

function AdminOrders() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: orders } = useSuspenseQuery({
    queryKey: ["admin", "orders", statusFilter, searchTerm],
    queryFn: () => getAdminOrders({ 
      data: {
        status: statusFilter === "all" ? undefined : statusFilter,
        search: searchTerm || undefined
      }
    }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: updateOrderStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success("Order status updated");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update status");
    }
  });

  const deleteOrderMutation = useMutation({
    mutationFn: (orderId: string) => deleteOrder({ data: { orderId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success("Order removed");
    },
    onError: (error: any) => toast.error(error.message || "Failed to remove order"),
  });

  const clearAllMutation = useMutation({
    mutationFn: () => deleteAllOrders({}),
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success(`Cleared ${res?.deleted ?? 0} orders`);
    },
    onError: (error: any) => toast.error(error.message || "Failed to clear orders"),
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending": return <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20">Pending</Badge>;
      case "processing": return <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">Processing</Badge>;
      case "shipped": return <Badge variant="outline" className="bg-purple-500/10 text-purple-500 border-purple-500/20">Shipped</Badge>;
      case "delivered": return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Delivered</Badge>;
      case "cancelled": return <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">Cancelled</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-serif">Order Management</h2>
          <p className="text-muted-foreground">Monitor and fulfill customer orders</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input 
              type="search" 
              placeholder="Search orders..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10 w-full sm:w-64 rounded-md border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <select 
            className="h-10 px-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="h-10 gap-2 text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" />
                Clear All
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete every order?</AlertDialogTitle>
                <AlertDialogDescription>
                  This permanently removes all orders, their items, status history, payments and payment proofs. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  disabled={clearAllMutation.isPending}
                  onClick={() => clearAllMutation.mutate()}
                >
                  Delete all orders
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <Card className="bg-background/50 backdrop-blur-sm border-primary/10">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30">
                <tr>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Order</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Customer</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Date</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Status</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Payment</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px]">Total</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-[10px] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      No orders found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  orders.map((order: any) => (
                    <tr key={order.id} className="hover:bg-muted/20 transition-colors group">
                      <td className="px-6 py-4 font-medium">{order.order_number}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span>{order.profiles?.full_name || "Guest"}</span>
                          <span className="text-[10px] text-muted-foreground">{order.customer_email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {format(new Date(order.created_at), "MMM d, yyyy")}
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(order.status)}
                        {order.status === "cancelled" && (() => {
                          const entry = (order.order_status_history || [])
                            .filter((h: any) => h.status === "cancelled")
                            .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];
                          const byCustomer = entry && order.user_id && entry.created_by === order.user_id;
                          return (
                            <div className="mt-1 space-y-0.5">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-destructive">
                                {byCustomer ? "Cancelled by customer" : "Cancelled by admin"}
                              </p>
                              {entry?.notes && (
                                <p className="text-[10px] text-muted-foreground italic max-w-[200px]">"{entry.notes}"</p>
                              )}
                            </div>
                          );
                        })()}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="secondary" className="capitalize text-[10px] px-2 py-0">
                          {order.payment_method?.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 font-bold">
                        {formatCurrency(Number(order.total_amount_usd ?? order.total_amount ?? 0))}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {order.status === "pending" && (
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-8 w-8 text-blue-500"
                              onClick={() => updateStatusMutation.mutate({ data: { orderId: order.id, status: "processing" } })}
                              disabled={updateStatusMutation.isPending}
                            >
                              <Clock className="h-4 w-4" />
                            </Button>
                          )}
                          {order.status === "processing" && (
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-8 w-8 text-purple-500"
                              onClick={() => updateStatusMutation.mutate({ data: { orderId: order.id, status: "shipped" } })}
                              disabled={updateStatusMutation.isPending}
                            >
                              <Truck className="h-4 w-4" />
                            </Button>
                          )}
                          {order.status !== "delivered" && order.status !== "cancelled" && (
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-8 w-8 text-emerald-500"
                              onClick={() => updateStatusMutation.mutate({ data: { orderId: order.id, status: "delivered" } })}
                              disabled={updateStatusMutation.isPending}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                          )}
                          <Button size="icon" variant="ghost" className="h-8 w-8" asChild>
                            <Link to="/admin/orders/$orderId" params={{ orderId: order.id }}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Remove order {order.order_number}?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  The order, its items, payments and uploaded proofs will be permanently deleted.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  disabled={deleteOrderMutation.isPending}
                                  onClick={() => deleteOrderMutation.mutate(order.id)}
                                >
                                  Remove
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
