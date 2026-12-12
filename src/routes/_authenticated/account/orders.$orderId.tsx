import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { getOrderDetails, cancelOwnOrder } from "@/lib/auth.functions";
import { getOrderReceiptWithData } from "@/lib/receipts.functions";
import { orderToReceiptDoc } from "@/lib/receipt-mapper";
import { ReceiptView } from "@/components/receipt/ReceiptView";
import {
  ChevronLeft,
  Clock,
  CheckCircle2,
  CreditCard,
  MapPin,
  XCircle,
  ShoppingBag,
  FileText,
  Loader2,
} from "lucide-react";
import { formatMMK } from "@/lib/commerce.server";
import { Textarea } from "@/components/ui/textarea";
import { getProductImageUrl } from "@/lib/image";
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

const CANCELLABLE = [
  "pending",
  "placed",
  "payment_review",
  "payment_confirmed",
  "preparing",
  "verified",
];

export const Route = createFileRoute("/_authenticated/account/orders/$orderId")({
  loader: async ({ context, params }) => {
    await context.queryClient.fetchQuery({
      queryKey: ["order", params.orderId],
      queryFn: () => getOrderDetails({ data: { orderNumber: params.orderId } }),
      staleTime: 0,
    });
  },
  component: OrderDetailsPage,
});

function OrderDetailsPage() {
  const { orderId } = Route.useParams();
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const { data: order } = useSuspenseQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrderDetails({ data: { orderNumber: orderId } }),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  const confirmedPayment = order.payment_status === "confirmed";
  const orderRate = Number(order.usd_mmk_rate);
  const storedTotalMmk = order.total_amount_mmk ?? order.total_mmk;
  const orderTotalMmk =
    storedTotalMmk != null
      ? Number(storedTotalMmk)
      : Number.isFinite(orderRate) && orderRate > 0
        ? Number(order.total_amount_usd ?? 0) * orderRate
        : null;

  const fetchReceipt = useServerFn(getOrderReceiptWithData);
  const { data: receiptData, isLoading: receiptLoading } = useQuery({
    queryKey: ["order", order.id, "receipt"],
    queryFn: () => fetchReceipt({ data: { orderId: order.id } }),
    enabled: confirmedPayment,
  });

  const cancelMutation = useMutation({
    mutationFn: () =>
      cancelOwnOrder({ data: { orderId: order.id, reason: reason.trim() || undefined } }),
    onSuccess: async () => {
      toast.success("Your order has been cancelled.");
      setReason("");
      await queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err) => toast.error(err?.message || "Could not cancel this order."),
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "payment_review":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "payment_confirmed":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "preparing":
        return "bg-indigo-500/10 text-indigo-500 border-indigo-500/20";
      case "dispatched":
        return "bg-purple-500/10 text-purple-500 border-purple-500/20";
      case "delivered":
        return "bg-emerald-500 text-white border-emerald-600";
      case "rejected":
      case "cancelled":
        return "bg-destructive/10 text-destructive border-destructive/20";
      default:
        return "bg-muted/10 text-muted-foreground border-border/20";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Link
          to="/account/orders"
          className="p-2 rounded-full border border-border/40 hover:bg-accent/5 transition-all"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div>
          <h2 className="text-3xl font-serif">Order Details</h2>
          <p className="font-mono text-sm text-muted-foreground uppercase tracking-widest">
            #{order.order_number}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Status Banner */}
          <div
            className={`p-6 rounded-2xl border flex items-center justify-between ${getStatusColor(order.status)}`}
          >
            <div className="flex items-center gap-3">
              {order.status === "delivered" ? (
                <CheckCircle2 className="h-6 w-6" />
              ) : (
                <Clock className="h-6 w-6" />
              )}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">
                  Order Status
                </p>
                <p className="text-xl font-serif font-bold uppercase tracking-tight">
                  {order.status.replace("_", " ")}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">
                Ordered On
              </p>
              <p className="font-bold">{new Date(order.created_at || "").toLocaleDateString()}</p>
            </div>
          </div>

          {/* Confirmation state */}
          {(() => {
            const confirmed = order.payment_status === "confirmed";
            const refused = ["rejected", "cancelled"].includes(order.status);
            if (refused) {
              return (
                <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6 flex items-start gap-4">
                  <XCircle className="h-6 w-6 text-destructive shrink-0" />
                  <div>
                    <h3 className="font-serif text-lg text-destructive">
                      {order.status === "cancelled"
                        ? "This order was cancelled"
                        : "This order was rejected"}
                    </h3>
                    <p className="text-sm text-muted-foreground italic">
                      If you have already paid, our team will contact you about a refund.
                    </p>
                  </div>
                </div>
              );
            }
            return confirmed ? (
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6 flex items-start gap-4">
                <CheckCircle2 className="h-6 w-6 text-emerald-500 shrink-0" />
                <div>
                  <h3 className="font-serif text-lg text-emerald-600">Your order is confirmed</h3>
                  <p className="text-sm text-muted-foreground italic">
                    Payment has been verified by our team. Your items are being prepared for
                    delivery.
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 flex items-start gap-4">
                <Clock className="h-6 w-6 text-amber-500 shrink-0" />
                <div>
                  <h3 className="font-serif text-lg text-amber-600">
                    Waiting for the owner to confirm
                  </h3>
                  <p className="text-sm text-muted-foreground italic">
                    We have received your order and are reviewing your payment. You will see the
                    confirmation here once our team approves it.
                  </p>
                </div>
              </div>
            );
          })()}

          {/* Receipt */}
          {confirmedPayment && (
            <div className="rounded-2xl border border-border/40 bg-background/20 overflow-hidden">
              <div className="p-6 border-b border-border/40 bg-background/40 flex items-center gap-2">
                <FileText className="h-5 w-5 text-accent" />
                <h3 className="font-serif text-lg">Payment Receipt</h3>
              </div>
              <div className="p-6">
                {receiptLoading ? (
                  <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading receipt…
                  </div>
                ) : receiptData ? (
                  <ReceiptView doc={orderToReceiptDoc(receiptData.order, receiptData.receipt)} />
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    Your receipt is being prepared. Please refresh in a moment — if it still does
                    not appear, contact our team with your order number.
                  </p>
                )}
              </div>
            </div>
          )}

          {CANCELLABLE.includes(order.status) && (
            <div className="rounded-2xl border border-border/40 bg-background/20 p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-lg">Need to cancel this order?</h3>
                <p className="text-sm text-muted-foreground italic">
                  You can cancel while the order has not been dispatched. Reserved stock will be
                  released.
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-destructive/40 text-destructive hover:bg-destructive/10 transition-all text-[10px] uppercase tracking-widest font-bold"
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel Order
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel order #{order.order_number}?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This cannot be undone. Our team will be notified in the admin dashboard. If
                      you already paid, we will contact you about a refund.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Reason (optional)
                    </label>
                    <Textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Let us know why you're cancelling"
                      maxLength={500}
                    />
                  </div>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep Order</AlertDialogCancel>
                    <AlertDialogAction
                      disabled={cancelMutation.isPending}
                      onClick={(e) => {
                        e.preventDefault();
                        cancelMutation.mutate();
                      }}
                    >
                      {cancelMutation.isPending ? "Cancelling..." : "Confirm Cancellation"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}

          {/* Items Table */}
          <div className="rounded-2xl border border-border/40 bg-background/20 overflow-hidden">
            <div className="p-6 border-b border-border/40 bg-background/40">
              <h3 className="font-serif text-lg">Order Items</h3>
            </div>
            <div className="divide-y divide-border/20">
              {order.order_items.map((item) => {
                const img = item.product?.images?.[0];
                const quantity = Number(item.quantity) || 1;
                const itemTotalMmk =
                  item.mmk_equivalent != null
                    ? Number(item.mmk_equivalent)
                    : Number.isFinite(orderRate) && orderRate > 0
                      ? Number(item.total_price_usd || item.unit_price_usd * quantity) * orderRate
                      : null;
                return (
                  <div
                    key={item.id}
                    className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex gap-4 items-center">
                      <div className="h-16 w-16 rounded-xl bg-background border border-border/20 overflow-hidden flex items-center justify-center text-[10px] font-bold text-muted-foreground uppercase text-center p-2">
                        {img ? (
                          <img
                            src={getProductImageUrl(img, 400)}
                            srcSet={[400, 800, 1100]
                              .map((width) => `${getProductImageUrl(img, width)} ${width}w`)
                              .join(", ")}
                            sizes="64px"
                            alt={item.product_name}
                            className="h-full w-full object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          item.product_name.split(" ").slice(0, 2).join(" ")
                        )}
                      </div>
                      <div>
                        {item.product?.slug ? (
                          <Link
                            to="/products/$slug"
                            params={{ slug: item.product.slug }}
                            className="font-bold hover:text-accent transition-colors"
                          >
                            {item.product_name}
                          </Link>
                        ) : (
                          <p className="font-bold">{item.product_name}</p>
                        )}
                        <p className="text-xs text-muted-foreground italic">
                          {item.sku}
                          {item.brand_name ? ` · ${item.brand_name}` : ""}
                          {item.product?.volume_ml ? ` · ${item.product.volume_ml}ml` : ""}
                        </p>
                        <p className="text-[10px] uppercase tracking-widest mt-1 font-bold text-accent/60">
                          {item.purchasing_mode === "wholesale"
                            ? "Wholesale Price"
                            : "Retail Price"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="text-right sm:text-right">
                        <p className="font-bold">
                          {itemTotalMmk == null
                            ? "MMK price unavailable"
                            : `${formatMMK(itemTotalMmk / quantity)} x ${item.quantity}`}
                        </p>
                        <p className="text-xs text-muted-foreground font-serif">
                          {itemTotalMmk == null ? "MMK total unavailable" : formatMMK(itemTotalMmk)}
                        </p>
                      </div>
                      {item.product?.slug && (
                        <Link
                          to="/products/$slug"
                          params={{ slug: item.product.slug }}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-accent/30 text-accent hover:bg-accent/10 transition-all text-[10px] uppercase tracking-widest font-bold"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          Buy Again
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="p-6 bg-accent/5 border-t border-border/40 space-y-4">
              <div className="flex justify-between items-center pt-4 border-t border-border/20">
                <div>
                  <span className="text-lg font-serif">Total Amount</span>
                </div>
                <div className="text-right">
                  <span className="font-serif font-bold text-accent">
                    {orderTotalMmk == null ? "MMK total unavailable" : formatMMK(orderTotalMmk)}
                  </span>
                  <span className="text-[10px] block text-accent/60 font-bold uppercase">MMK</span>
                </div>
              </div>
            </div>
          </div>

          {/* Status History */}
          {order.order_status_history?.length > 0 && (
            <div className="rounded-2xl border border-border/40 bg-background/20 overflow-hidden">
              <div className="p-6 border-b border-border/40 bg-background/40">
                <h3 className="font-serif text-lg">Status Timeline</h3>
              </div>
              <div className="p-6 space-y-6">
                {order.order_status_history.map((history, idx) => (
                  <div key={history.id} className="relative flex gap-6">
                    {idx !== order.order_status_history.length - 1 && (
                      <div className="absolute left-3 top-6 bottom-0 w-px bg-border/40" />
                    )}
                    <div className="relative z-10 h-6 w-6 rounded-full border border-accent/20 bg-background flex items-center justify-center">
                      <div className="h-2 w-2 rounded-full bg-accent" />
                    </div>
                    <div className="space-y-1 pb-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-widest">
                          {String(history.status || "updated").replaceAll("_", " ")}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(history.created_at || "").toLocaleString()}
                        </span>
                      </div>
                      {history.notes && (
                        <p className="text-sm text-muted-foreground italic">"{history.notes}"</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          {/* Shipping Info */}
          <div className="rounded-2xl border border-border/40 bg-background/20 p-6 space-y-6">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-5 w-5" />
              <h3 className="font-serif text-lg">Delivery Information</h3>
            </div>
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                  Recipient
                </p>
                <p className="font-bold">{order.customer_name}</p>
                <p className="text-sm">{order.customer_phone}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                  Address
                </p>
                <p className="text-sm leading-relaxed">{order.delivery_address}</p>
                {order.delivery_city && (
                  <p className="text-sm text-muted-foreground">{order.delivery_city}</p>
                )}
              </div>
              {order.delivery_notes && (
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                    Delivery Notes
                  </p>
                  <p className="text-sm italic text-muted-foreground">"{order.delivery_notes}"</p>
                </div>
              )}
              {order.customer_email && (
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                    Email
                  </p>
                  <p className="text-sm">{order.customer_email}</p>
                </div>
              )}
              {order.latitude && order.longitude && (
                <a
                  href={`https://www.google.com/maps?q=${order.latitude},${order.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-accent border border-accent/20 p-3 rounded-xl hover:bg-accent/5 transition-all text-center justify-center"
                >
                  <MapPin className="h-3 w-3" /> View on Google Maps
                </a>
              )}
            </div>
          </div>

          {/* Payment Info */}
          <div className="rounded-2xl border border-border/40 bg-background/20 p-6 space-y-6">
            <div className="flex items-center gap-2 text-muted-foreground">
              <CreditCard className="h-5 w-5" />
              <h3 className="font-serif text-lg">Payment Details</h3>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground italic">Method</span>
                <span className="font-bold uppercase tracking-tighter">
                  {order.payment_method.replace("_", " ")}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground italic">Payment Status</span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${
                    order.payment_status === "confirmed"
                      ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                      : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                  }`}
                >
                  {order.payment_status || "pending"}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground italic">Amount</span>
                <span className="font-serif font-bold text-accent">
                  {orderTotalMmk == null ? "MMK total unavailable" : formatMMK(orderTotalMmk)}
                </span>
              </div>

              {order.payments?.length > 0 && (
                <div className="pt-4 border-t border-border/20 space-y-3">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                    Payment Records
                  </p>
                  {order.payments.map((payment) => {
                    const paymentAmountMmk =
                      payment.currency === "MMK"
                        ? Number(payment.amount || 0)
                        : Number.isFinite(orderRate) && orderRate > 0
                          ? Number(payment.amount || 0) * orderRate
                          : null;
                    return (
                      <div
                        key={payment.id}
                        className="rounded-xl border border-border/20 p-3 space-y-1 text-xs"
                      >
                        <div className="flex justify-between">
                          <span className="uppercase tracking-tighter font-bold">
                            {String(payment.method || "").replace("_", " ")}
                          </span>
                          <span className="font-bold">
                            {paymentAmountMmk == null
                              ? "MMK amount unavailable"
                              : formatMMK(paymentAmountMmk)}
                          </span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span className="italic">{payment.status || "pending"}</span>
                          <span>
                            {payment.created_at
                              ? new Date(payment.created_at).toLocaleDateString()
                              : ""}
                          </span>
                        </div>
                        {payment.transaction_id && (
                          <p className="text-[10px] font-mono text-muted-foreground">
                            Txn: {payment.transaction_id}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {order.payment_proof_url && (
                <div className="pt-4 border-t border-border/20 flex items-center gap-2 text-emerald-500">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">
                    Payment proof received
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
