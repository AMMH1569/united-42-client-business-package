import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdminOrder, updateOrderStatus } from "@/lib/management.functions";
import { adminGetProofSignedUrl, adminProcessPayment } from "@/lib/payments.functions";
import { getOrCreateOrderReceipt, getOrderReceiptWithData } from "@/lib/receipts.functions";
import { orderToReceiptDoc } from "@/lib/receipt-mapper";
import { ReceiptView } from "@/components/receipt/ReceiptView";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatMMK } from "@/lib/commerce.server";
import { format } from "date-fns";
import {
  ArrowLeft,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  Package,
  MapPin,
  User,
  CreditCard,
  ImageIcon,
  History,
  Loader2,
  Receipt,
  FileText,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];
type PaymentRow = Database["public"]["Tables"]["payments"]["Row"];
type PaymentProofRow = Database["public"]["Tables"]["payment_proofs"]["Row"];
type OrderStatusRow = Database["public"]["Tables"]["order_status_history"]["Row"];
type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type OrderStatus = Database["public"]["Enums"]["order_status"];
type AdminOrder = OrderRow & {
  order_items: OrderItemRow[];
  profiles: Pick<ProfileRow, "full_name" | "phone" | "email"> | null;
  payments: (PaymentRow & { payment_proofs: PaymentProofRow[] })[];
  order_status_history: Pick<
    OrderStatusRow,
    "status" | "previous_status" | "notes" | "created_by" | "created_at"
  >[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAdminOrder(value: unknown): value is AdminOrder {
  return (
    isRecord(value) &&
    typeof value["id"] === "string" &&
    typeof value["order_number"] === "string" &&
    typeof value["status"] === "string" &&
    typeof value["created_at"] === "string" &&
    Array.isArray(value["order_items"]) &&
    Array.isArray(value["payments"]) &&
    Array.isArray(value["order_status_history"])
  );
}

async function fetchAdminOrder(orderId: string): Promise<AdminOrder> {
  const result: unknown = await getAdminOrder({ data: { orderId } });
  if (!isAdminOrder(result)) throw new Error("Order data is invalid");
  return result;
}

export const Route = createFileRoute("/_authenticated/admin/orders/$orderId")({
  component: AdminOrderDetail,
});

function AdminOrderDetail() {
  const { orderId } = Route.useParams();
  const queryClient = useQueryClient();
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [loadingProof, setLoadingProof] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);

  const {
    data: order,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["admin", "order", orderId],
    queryFn: () => fetchAdminOrder(orderId),
    retry: 1,
  });

  const paymentConfirmed = Boolean(
    order &&
    (order.payment_status === "confirmed" ||
      [
        "payment_confirmed",
        "preparing",
        "dispatched",
        "shipping",
        "delivered",
        "verified",
      ].includes(order.status)),
  );

  const { data: receiptData, refetch: refetchReceipt } = useQuery({
    queryKey: ["admin", "order", orderId, "receipt"],
    queryFn: () => getOrderReceiptWithData({ data: { orderId } }),
    enabled: showReceipt || paymentConfirmed,
  });

  const updateStatusMutation = useMutation({
    mutationFn: (status: OrderStatus) => updateOrderStatus({ data: { orderId, status } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success("Order status updated");
    },
    onError: (err) => toast.error(err.message || "Failed to update status"),
  });

  const processPaymentMutation = useMutation({
    mutationFn: (input: { paymentId: string; status: "confirmed" | "rejected" }) =>
      adminProcessPayment({ data: input }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      if (res?.receiptNumber) {
        toast.success(`Payment confirmed — receipt ${res.receiptNumber} ready`);
        setShowReceipt(true);
        refetchReceipt();
      } else {
        toast.success("Payment updated");
      }
    },
    onError: (err) => toast.error(err.message || "Failed to update payment"),
  });

  const createReceiptMutation = useMutation({
    mutationFn: useServerFn(getOrCreateOrderReceipt),
    onSuccess: () => {
      toast.success("Receipt generated");
      refetchReceipt();
      setShowReceipt(true);
    },
    onError: (err) => toast.error(err?.message || "Failed to generate receipt"),
  });

  const viewProof = async (path: string) => {
    setLoadingProof(true);
    try {
      const res = await adminGetProofSignedUrl({ data: { path } });
      if (res.url) setProofUrl(res.url);
      else toast.error(res.error || "Could not load proof image");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not load proof image");
    } finally {
      setLoadingProof(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 text-sm uppercase tracking-widest text-muted-foreground">
        Loading order…
      </div>
    );
  }

  if (error || !order) throw notFound();

  const o = order;
  const items = o.order_items || [];
  const payments = o.payments || [];
  const history = (o.order_status_history || []).sort(
    (a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime(),
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20">
            Pending
          </Badge>
        );
      case "preparing":
        return (
          <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">
            Processing
          </Badge>
        );
      case "payment_confirmed":
        return (
          <Badge
            variant="outline"
            className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
          >
            Payment Confirmed
          </Badge>
        );
      case "dispatched":
        return (
          <Badge
            variant="outline"
            className="bg-purple-500/10 text-purple-500 border-purple-500/20"
          >
            Shipped
          </Badge>
        );
      case "delivered":
        return (
          <Badge
            variant="outline"
            className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
          >
            Delivered
          </Badge>
        );
      case "cancelled":
        return (
          <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">
            Cancelled
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">
            Rejected
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="-ml-2 text-xs uppercase tracking-widest font-bold"
          >
            <Link to="/admin/orders">
              <ArrowLeft className="mr-2 h-3 w-3" /> Back to Orders
            </Link>
          </Button>
          <h2 className="text-3xl font-serif">Order {o.order_number}</h2>
          <p className="text-muted-foreground">
            Placed {o.created_at ? format(new Date(o.created_at), "MMM d, yyyy 'at' h:mm a") : "—"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {getStatusBadge(o.status)}
          {o.status === "pending" && (
            <Button
              size="sm"
              variant="outline"
              className="gap-2 text-blue-500"
              disabled={updateStatusMutation.isPending}
              onClick={() => updateStatusMutation.mutate("preparing")}
            >
              <Clock className="h-4 w-4" /> Process
            </Button>
          )}
          {o.status === "preparing" && (
            <Button
              size="sm"
              variant="outline"
              className="gap-2 text-purple-500"
              disabled={updateStatusMutation.isPending}
              onClick={() => updateStatusMutation.mutate("dispatched")}
            >
              <Truck className="h-4 w-4" /> Ship
            </Button>
          )}
          {o.status !== "delivered" && o.status !== "cancelled" && o.status !== "rejected" && (
            <Button
              size="sm"
              variant="outline"
              className="gap-2 text-emerald-500"
              disabled={updateStatusMutation.isPending}
              onClick={() => updateStatusMutation.mutate("delivered")}
            >
              <CheckCircle2 className="h-4 w-4" /> Deliver
            </Button>
          )}
          {paymentConfirmed && (
            <Button
              size="sm"
              variant="outline"
              className="gap-2 text-primary"
              disabled={createReceiptMutation.isPending}
              onClick={() => {
                setShowReceipt(true);
                if (!receiptData) createReceiptMutation.mutate({ data: { orderId } });
              }}
            >
              {createReceiptMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Receipt className="h-4 w-4" />
              )}
              View Receipt
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Items */}
          <Card className="bg-background/50 border-primary/10">
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2">
                <Package className="h-4 w-4" /> Items ({items.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b bg-muted/30">
                    <tr>
                      <th className="px-6 py-3 font-bold uppercase tracking-widest text-[10px]">
                        Product
                      </th>
                      <th className="px-6 py-3 font-bold uppercase tracking-widest text-[10px]">
                        Qty
                      </th>
                      <th className="px-6 py-3 font-bold uppercase tracking-widest text-[10px]">
                        Unit Price
                      </th>
                      <th className="px-6 py-3 font-bold uppercase tracking-widest text-[10px] text-right">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="font-medium">{item.product_name || "Product"}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">{item.quantity}</td>
                        <td className="px-6 py-4">
                          {item.mmk_equivalent != null
                            ? formatMMK(
                                Number(item.mmk_equivalent) / Math.max(Number(item.quantity), 1),
                              )
                            : Number.isFinite(Number(o.usd_mmk_rate)) && Number(o.usd_mmk_rate) > 0
                              ? formatMMK(
                                  (Number(item.total_price_usd ?? 0) * Number(o.usd_mmk_rate)) /
                                    Math.max(Number(item.quantity), 1),
                                )
                              : "MMK price unavailable"}
                        </td>
                        <td className="px-6 py-4 text-right font-bold">
                          {item.mmk_equivalent != null
                            ? formatMMK(Number(item.mmk_equivalent))
                            : Number.isFinite(Number(o.usd_mmk_rate)) && Number(o.usd_mmk_rate) > 0
                              ? formatMMK(
                                  Number(item.total_price_usd ?? 0) * Number(o.usd_mmk_rate),
                                )
                              : "MMK price unavailable"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t bg-muted/20">
                    <tr>
                      <td
                        colSpan={3}
                        className="px-6 py-4 text-right text-xs font-bold uppercase tracking-widest"
                      >
                        Order Total
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-lg">
                        {o.total_amount_mmk != null || o.total_mmk != null
                          ? formatMMK(Number(o.total_amount_mmk ?? o.total_mmk))
                          : "MMK total unavailable"}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Payments */}
          <Card className="bg-background/50 border-primary/10">
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2">
                <CreditCard className="h-4 w-4" /> Payments
              </CardTitle>
              <CardDescription>Verify customer payment submissions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {payments.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">
                  No payment records for this order.
                </p>
              ) : (
                payments.map((p) => (
                  <div key={p.id} className="rounded-md border border-primary/10 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <p className="text-sm font-bold capitalize">
                          {(p.method || o.payment_method || "").replace(/_/g, " ")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {p.currency === "MMK"
                            ? formatMMK(Number(p.amount ?? 0))
                            : Number.isFinite(Number(o.usd_mmk_rate)) && Number(o.usd_mmk_rate) > 0
                              ? formatMMK(Number(p.amount ?? 0) * Number(o.usd_mmk_rate))
                              : "MMK conversion unavailable"}
                          {p.transaction_id && ` · Ref: ${p.transaction_id}`}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          p.status === "confirmed"
                            ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                            : p.status === "rejected"
                              ? "bg-red-500/10 text-red-500 border-red-500/20"
                              : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                        }
                      >
                        {p.status}
                      </Badge>
                    </div>

                    {(p.payment_proofs || []).length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {p.payment_proofs.map((proof) => (
                          <Button
                            key={proof.id}
                            size="sm"
                            variant="outline"
                            className="gap-2 text-xs"
                            disabled={loadingProof}
                            onClick={() => viewProof(proof.image_url)}
                          >
                            {loadingProof ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <ImageIcon className="h-3 w-3" />
                            )}
                            View Payment Proof
                          </Button>
                        ))}
                      </div>
                    )}

                    {p.status === "pending" && (
                      <div className="flex gap-2 pt-1">
                        <Button
                          size="sm"
                          className="gap-2"
                          disabled={processPaymentMutation.isPending}
                          onClick={() =>
                            processPaymentMutation.mutate({ paymentId: p.id, status: "confirmed" })
                          }
                        >
                          <CheckCircle2 className="h-4 w-4" /> Confirm Payment
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-2 text-destructive"
                          disabled={processPaymentMutation.isPending}
                          onClick={() =>
                            processPaymentMutation.mutate({ paymentId: p.id, status: "rejected" })
                          }
                        >
                          <XCircle className="h-4 w-4" /> Reject
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Receipt */}
          {(showReceipt || paymentConfirmed) && (
            <Card className="bg-background/50 border-primary/10" id="order-receipt">
              <CardHeader>
                <CardTitle className="font-serif flex items-center gap-2">
                  <FileText className="h-4 w-4" /> Payment Receipt
                </CardTitle>
              </CardHeader>
              <CardContent>
                {receiptData ? (
                  <ReceiptView doc={orderToReceiptDoc(receiptData.order, receiptData.receipt)} />
                ) : (
                  <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading receipt…
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Status History */}
          <Card className="bg-background/50 border-primary/10">
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2">
                <History className="h-4 w-4" /> Status History
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-0 divide-y divide-border/10">
              {history.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">No status changes recorded.</p>
              ) : (
                history.map((h, i) => (
                  <div key={i} className="flex items-start justify-between gap-4 py-3">
                    <div>
                      <p className="text-sm font-medium capitalize">
                        {h.previous_status ? `${h.previous_status} → ` : ""}
                        {h.status}
                      </p>
                      {h.notes && (
                        <p className="text-xs text-muted-foreground italic">"{h.notes}"</p>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground shrink-0">
                      {h.created_at ? format(new Date(h.created_at), "MMM d, yyyy h:mm a") : "—"}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar: customer & delivery */}
        <div className="space-y-6">
          <Card className="bg-background/50 border-primary/10">
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2">
                <User className="h-4 w-4" /> Customer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="font-bold">{o.profiles?.full_name || o.customer_name || "Guest"}</p>
              <p className="text-muted-foreground">{o.customer_email || o.profiles?.email}</p>
              <p className="text-muted-foreground">
                {o.customer_phone || o.profiles?.phone || "—"}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-background/50 border-primary/10">
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2">
                <MapPin className="h-4 w-4" /> Delivery
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>{o.delivery_address || "—"}</p>
              <p className="text-muted-foreground">{o.delivery_city || ""}</p>
              {o.delivery_notes && (
                <p className="text-xs text-muted-foreground italic">"{o.delivery_notes}"</p>
              )}
              <div className="pt-2 border-t">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">
                  Payment Method
                </p>
                <p className="font-bold capitalize">
                  {(o.payment_method || "").replace(/_/g, " ")}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">
                  Payment Status
                </p>
                <p className="font-bold capitalize">{o.payment_status || "pending"}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Proof viewer modal */}
      {proofUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setProofUrl(null)}
        >
          <div className="relative max-h-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <img
              src={proofUrl}
              alt="Payment proof"
              className="max-h-[85vh] w-auto rounded-md object-contain"
            />
            <Button
              size="sm"
              variant="outline"
              className="absolute -top-3 -right-3 rounded-full"
              onClick={() => setProofUrl(null)}
            >
              <XCircle className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
