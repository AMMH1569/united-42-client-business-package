import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  adminGetPendingPayments,
  adminProcessPayment,
  adminGetProofSignedUrl,
  adminUpdatePaymentInfo,
  adminDeletePayment,
} from "@/lib/payments.functions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { formatMMK } from "@/lib/commerce.server";
import {
  CheckCircle,
  XCircle,
  ExternalLink,
  Clock,
  CreditCard,
  Pencil,
  Trash2,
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
import { format } from "date-fns";
import type { Database } from "@/integrations/supabase/types";

type PaymentRow = Database["public"]["Tables"]["payments"]["Row"];
type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type ProofRow = Database["public"]["Tables"]["payment_proofs"]["Row"];
type AdminPayment = PaymentRow & {
  order:
    | (Pick<OrderRow, "order_number" | "customer_name" | "usd_mmk_rate"> & {
        receiptNumber: string | null;
      })
    | null;
  payment_proofs: Pick<ProofRow, "image_url">[];
};
type PaymentUpdateInput = {
  paymentId: string;
  method?: string;
  amount?: number;
  currency?: string;
  transaction_id?: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAdminPayment(value: unknown): value is AdminPayment {
  if (!isRecord(value)) return false;
  const order = value["order"];
  const proofs: unknown = value["payment_proofs"];
  return (
    typeof value["id"] === "string" &&
    typeof value["order_id"] === "string" &&
    (typeof value["amount"] === "number" || value["amount"] === null) &&
    (typeof value["currency"] === "string" || value["currency"] === null) &&
    (typeof value["method"] === "string" || value["method"] === null) &&
    (typeof value["status"] === "string" || value["status"] === null) &&
    (typeof value["created_at"] === "string" || value["created_at"] === null) &&
    (order === null ||
      (isRecord(order) &&
        typeof order["order_number"] === "string" &&
        typeof order["customer_name"] === "string" &&
        typeof order["usd_mmk_rate"] === "number" &&
        (typeof order["receiptNumber"] === "string" || order["receiptNumber"] === null))) &&
    Array.isArray(proofs) &&
    proofs.every((proof: unknown) => isRecord(proof) && typeof proof["image_url"] === "string")
  );
}

async function fetchAdminPayments(): Promise<AdminPayment[]> {
  const result: unknown = await adminGetPendingPayments();
  return Array.isArray(result) ? result.filter(isAdminPayment) : [];
}

export const Route = createFileRoute("/_authenticated/admin/payments")({
  component: AdminPaymentsPage,
});

function ProofImage({ path }: { path: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "proof-url", path],
    queryFn: () => adminGetProofSignedUrl({ data: { path } }),
    staleTime: 1000 * 60 * 5,
  });

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading proof…</p>;
  }
  if (!data?.url) {
    return <p className="text-sm text-muted-foreground">Proof unavailable</p>;
  }

  return (
    <a
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block relative aspect-video w-full max-w-sm rounded overflow-hidden border bg-black/20 hover:opacity-90 transition-opacity"
    >
      <img src={data.url} alt="Payment proof" className="object-contain w-full h-full" />
    </a>
  );
}

function statusVariant(status?: string | null) {
  if (status === "confirmed") return "default" as const;
  if (status === "rejected") return "destructive" as const;
  return "secondary" as const;
}

function AdminPaymentsPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<AdminPayment | null>(null);
  const [form, setForm] = useState({ method: "", amount: "", currency: "", transaction_id: "" });

  const { data: payments, isLoading } = useQuery({
    queryKey: ["admin", "payments", "all"],
    queryFn: fetchAdminPayments,
    refetchInterval: 15000,
  });

  const processMutation = useMutation({
    mutationFn: (vars: { paymentId: string; status: "confirmed" | "rejected"; notes?: string }) =>
      adminProcessPayment({ data: vars }),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "payments"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "order", result.orderId] });
      if (result.receiptNumber) {
        toast.success(`Payment confirmed — receipt ${result.receiptNumber} is ready`);
      } else {
        toast.success("Payment processed successfully");
      }
    },
    onError: (error) => toast.error(error.message || "Failed to process payment"),
  });

  const updateMutation = useMutation({
    mutationFn: (vars: PaymentUpdateInput) => adminUpdatePaymentInfo({ data: vars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "payments"] });
      toast.success("Payment information updated");
      setEditing(null);
    },
    onError: (error) => toast.error(error.message || "Failed to update payment"),
  });

  const deleteMutation = useMutation({
    mutationFn: (paymentId: string) => adminDeletePayment({ data: { paymentId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "payments"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success("Payment record removed");
    },
    onError: (error) => toast.error(error.message || "Failed to remove payment"),
  });

  const openEdit = (payment: AdminPayment) => {
    setEditing(payment);
    setForm({
      method: payment.method ?? "",
      amount: String(payment.amount ?? ""),
      currency: payment.currency ?? "",
      transaction_id: payment.transaction_id ?? "",
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Clock className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Payment Verification</h1>
      </div>

      {!payments || payments.length === 0 ? (
        <Card className="bg-muted/50 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-10 space-y-2">
            <CreditCard className="h-10 w-10 text-muted-foreground" />
            <p className="text-muted-foreground font-medium">No payments found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {payments.map((payment) => (
            <Card key={payment.id} className="overflow-hidden">
              <div className="md:grid md:grid-cols-[1fr,300px]">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold">
                        Order #{payment.order?.order_number || payment.order_id.slice(0, 8)}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Customer: {payment.order?.customer_name || "N/A"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Submitted:{" "}
                        {payment.created_at ? format(new Date(payment.created_at), "PPP p") : "—"}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-xl font-bold text-primary">
                        {payment.currency === "MMK"
                          ? formatMMK(Number(payment.amount ?? 0))
                          : Number.isFinite(Number(payment.order?.usd_mmk_rate)) &&
                              Number(payment.order?.usd_mmk_rate) > 0
                            ? formatMMK(
                                Number(payment.amount ?? 0) * Number(payment.order?.usd_mmk_rate),
                              )
                            : "MMK conversion unavailable"}
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Badge variant="outline">{payment.method?.toUpperCase()}</Badge>
                        <Badge variant={statusVariant(payment.status)}>
                          {payment.status ?? "pending"}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {payment.order?.receiptNumber && (
                    <Link
                      to="/admin/orders/$orderId"
                      params={{ orderId: payment.order_id }}
                      className="mt-4 inline-block text-sm font-medium text-primary underline underline-offset-4"
                    >
                      View generated receipt {payment.order.receiptNumber}
                    </Link>
                  )}

                  {payment.payment_proofs && payment.payment_proofs.length > 0 ? (
                    <div className="mt-4 p-4 rounded-lg bg-muted/30 border border-muted">
                      <p className="text-sm font-medium mb-2 flex items-center gap-2">
                        <ExternalLink className="h-4 w-4" />
                        Payment Screenshot
                      </p>
                      <ProofImage path={payment.payment_proofs[0]?.image_url ?? ""} />
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground mt-4">No payment proof uploaded</p>
                  )}
                </CardContent>

                <div className="bg-muted/30 border-t md:border-t-0 md:border-l p-6 flex flex-col justify-center gap-3">
                  <Button
                    className="w-full gap-2"
                    onClick={() =>
                      processMutation.mutate({ paymentId: payment.id, status: "confirmed" })
                    }
                    disabled={processMutation.isPending || payment.status === "confirmed"}
                  >
                    <CheckCircle className="h-4 w-4" />
                    Confirm Payment
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full gap-2"
                    onClick={() =>
                      processMutation.mutate({
                        paymentId: payment.id,
                        status: "rejected",
                        notes: "Payment proof rejected by admin",
                      })
                    }
                    disabled={processMutation.isPending || payment.status === "rejected"}
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full gap-2"
                    onClick={() => openEdit(payment)}
                  >
                    <Pencil className="h-4 w-4" />
                    Edit Payment Info
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        className="w-full gap-2 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remove this payment record?</AlertDialogTitle>
                        <AlertDialogDescription>
                          The payment and its uploaded proof will be permanently deleted. The order
                          itself is kept.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          disabled={deleteMutation.isPending}
                          onClick={() => deleteMutation.mutate(payment.id)}
                        >
                          Remove
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Payment Information</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="method">Method</Label>
              <Input
                id="method"
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input
                id="currency"
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="transaction_id">Transaction ID</Label>
              <Input
                id="transaction_id"
                value={form.transaction_id}
                onChange={(e) => setForm({ ...form, transaction_id: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              disabled={updateMutation.isPending}
              onClick={() => {
                if (!editing) return;
                updateMutation.mutate({
                  paymentId: editing.id,
                  ...(form.method ? { method: form.method } : {}),
                  ...(form.amount === "" ? {} : { amount: Number(form.amount) }),
                  ...(form.currency ? { currency: form.currency } : {}),
                  transaction_id: form.transaction_id === "" ? null : form.transaction_id,
                });
              }}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
