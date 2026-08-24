import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminGetPendingPayments, adminProcessPayment } from "@/lib/payments.functions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CheckCircle, XCircle, ExternalLink, Clock, CreditCard } from "lucide-react";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/admin/payments")({
  component: AdminPaymentsPage,
});

function AdminPaymentsPage() {
  const queryClient = useQueryClient();
  
  const { data: payments, isLoading } = useQuery({
    queryKey: ["admin", "payments", "pending"],
    queryFn: () => adminGetPendingPayments(),
    refetchInterval: 15000,
  });

  const processMutation = useMutation({
    mutationFn: (vars: { paymentId: string; status: 'confirmed' | 'rejected'; notes?: string }) => 
      adminProcessPayment({ data: vars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "payments"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success("Payment processed successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to process payment");
    }
  });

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
            <p className="text-muted-foreground font-medium">No pending payments for verification</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {payments.map((payment: any) => (
            <Card key={payment.id} className="overflow-hidden">
              <div className="md:grid md:grid-cols-[1fr,300px]">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold">Order #{payment.order?.order_number || payment.order_id.slice(0, 8)}</h3>
                      <p className="text-sm text-muted-foreground">
                        Customer: {payment.order?.customer_name || 'N/A'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Submitted: {format(new Date(payment.created_at), "PPP p")}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-primary">
                        ${payment.amount.toLocaleString()}
                      </div>
                      <Badge variant="outline" className="mt-1">
                        {payment.payment_method?.toUpperCase()}
                      </Badge>
                    </div>
                  </div>

                  {payment.payment_proofs && payment.payment_proofs.length > 0 && (
                    <div className="mt-4 p-4 rounded-lg bg-muted/30 border border-muted">
                      <p className="text-sm font-medium mb-2 flex items-center gap-2">
                        <ExternalLink className="h-4 w-4" />
                        Payment Screenshot
                      </p>
                      <a 
                        href={payment.payment_proofs[0].image_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="block relative aspect-video w-full max-w-sm rounded overflow-hidden border bg-black/20 hover:opacity-90 transition-opacity"
                      >
                        <img 
                          src={payment.payment_proofs[0].image_url} 
                          alt="Payment Proof" 
                          className="object-contain w-full h-full"
                        />
                      </a>
                    </div>
                  )}
                </CardContent>

                <div className="bg-muted/30 border-t md:border-t-0 md:border-l p-6 flex flex-col justify-center gap-3">
                  <Button 
                    className="w-full bg-green-600 hover:bg-green-700 text-white gap-2"
                    onClick={() => processMutation.mutate({ paymentId: payment.id, status: 'confirmed' })}
                    disabled={processMutation.isPending}
                  >
                    <CheckCircle className="h-4 w-4" />
                    Confirm Payment
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full border-red-500/20 text-red-500 hover:bg-red-500/10 gap-2"
                    onClick={() => processMutation.mutate({ paymentId: payment.id, status: 'rejected', notes: 'Payment proof rejected by admin' })}
                    disabled={processMutation.isPending}
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
