import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { adminGetPendingPayments, adminProcessPayment } from "@/lib/payments.functions";
import { formatMMK } from "@/lib/commerce.server";
import { 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Clock, 
  User, 
  CreditCard, 
  FileText,
  MessageSquare,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/admin/payments")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["admin-pending-payments"],
      queryFn: () => adminGetPendingPayments(),
    });
  },
  head: () => ({
    meta: [{ title: "Payment Verification | Admin | UNITED 42" }],
  }),
  component: AdminPaymentsPage,
});

function AdminPaymentsPage() {
  const { data: payments, refetch } = useSuspenseQuery({
    queryKey: ["admin-pending-payments"],
    queryFn: () => adminGetPendingPayments(),
  });

  const [selectedPayment, setSelectedPayment] = useState<any>(null);
  const [rejectionNote, setRejectionNote] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProcess = async (status: 'confirmed' | 'rejected') => {
    if (!selectedPayment) return;
    
    setIsProcessing(true);
    try {
      await adminProcessPayment({
        data: {
          paymentId: selectedPayment.id,
          status,
          notes: status === 'rejected' ? rejectionNote : "Payment confirmed by admin",
        }
      });
      
      toast.success(`Payment ${status} successfully`);
      setSelectedPayment(null);
      setRejectionNote("");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to process payment");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pt-32 pb-20 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-5xl font-serif">Payment Verification</h1>
            <p className="text-muted-foreground italic">Review and verify manual KBZ Pay & Bank transfers</p>
          </div>
          <div className="flex gap-4">
            <div className="px-6 py-3 rounded-xl border border-border/40 bg-card/20 backdrop-blur-sm">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">Pending</span>
              <span className="text-2xl font-serif font-bold text-accent">{payments.length}</span>
            </div>
          </div>
        </header>

        {payments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 rounded-3xl border border-dashed border-border/40 bg-card/10">
            <div className="h-20 w-20 rounded-full bg-accent/5 flex items-center justify-center text-accent/20 mb-6">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h3 className="text-xl font-serif">All caught up!</h3>
            <p className="text-muted-foreground mt-2">No pending payments require verification at this time.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {payments.map((payment: any) => (
              <div 
                key={payment.id}
                className="group rounded-2xl border border-border/40 bg-card/20 backdrop-blur-md overflow-hidden transition-all hover:border-accent/30"
              >
                <div className="p-6 md:p-8 flex flex-col lg:flex-row gap-8">
                  {/* Proof Thumbnail */}
                  <div className="w-full lg:w-48 shrink-0">
                    <Dialog>
                      <DialogTrigger asChild>
                        <div className="relative aspect-square rounded-xl overflow-hidden border border-border/50 cursor-pointer group/img">
                          {payment.payment_proofs?.[0] ? (
                            <img 
                              src={`${import.meta.env['VITE_SUPABASE_URL']}/storage/v1/object/public/payment-proofs/${payment.payment_proofs[0].image_url}`}
                              alt="Proof"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110"
                            />
                          ) : (
                            <div className="w-full h-full bg-muted/20 flex items-center justify-center text-muted-foreground">
                              <FileText className="h-8 w-8 opacity-20" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                            <Eye className="text-white h-6 w-6" />
                          </div>
                        </div>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl bg-background/95 backdrop-blur-xl border-accent/20">
                        <DialogHeader>
                          <DialogTitle className="font-serif text-2xl">Payment Proof - {payment.order?.order_number}</DialogTitle>
                        </DialogHeader>
                        <div className="mt-4 flex justify-center">
                          {payment.payment_proofs?.[0] && (
                            <img 
                              src={`${import.meta.env['VITE_SUPABASE_URL']}/storage/v1/object/public/payment-proofs/${payment.payment_proofs[0].image_url}`}
                              alt="Full Proof"
                              className="max-h-[70vh] w-auto rounded-lg shadow-2xl"
                            />
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>

                  {/* Details */}
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <div className="space-y-6">
                      <div>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Order & Customer</span>
                        <div className="space-y-1">
                          <p className="font-mono font-bold text-lg text-accent">{payment.order?.order_number}</p>
                          <div className="flex items-center gap-2 text-sm">
                            <User className="h-3 w-3 text-muted-foreground" />
                            <span>{payment.order?.customer_name}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">{payment.order?.customer_email}</p>
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Submitted</span>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>{new Date(payment.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Amount (MMK)</span>
                        <div className="space-y-1">
                          <p className="font-serif text-3xl font-bold">{formatMMK(payment.amount || 0)}</p>
                          <div className="flex items-center gap-2 text-[10px] text-accent font-bold uppercase tracking-wider">
                            <CreditCard className="h-3 w-3" />
                            <span>{(payment.method || '').replace('_', ' ')}</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Original USD</span>
                        <p className="text-sm font-serif text-muted-foreground">${payment.order?.total_amount_usd.toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="flex flex-col justify-center gap-3">
                      <Button 
                        onClick={() => {
                          setSelectedPayment(payment);
                          handleProcess('confirmed');
                        }}
                        disabled={isProcessing}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 h-12 rounded-xl font-bold uppercase tracking-widest text-[10px]"
                      >
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Confirm Payment
                      </Button>
                      
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline"
                            className="w-full border-destructive/20 text-destructive hover:bg-destructive/5 h-12 rounded-xl font-bold uppercase tracking-widest text-[10px]"
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Reject Payment
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-background/95 backdrop-blur-xl border-destructive/20">
                          <DialogHeader>
                            <DialogTitle className="font-serif text-2xl text-destructive">Reject Payment</DialogTitle>
                            <DialogDescription>
                              Provide a reason for rejection. This will be shown to the customer.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="py-4 space-y-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Reason for Rejection</label>
                              <Textarea 
                                placeholder="e.g., Transaction ID not found, Wrong amount, Blur screenshot..." 
                                className="min-h-[120px] bg-background/50 border-border/40 focus:border-destructive/40"
                                value={rejectionNote}
                                onChange={(e) => setRejectionNote(e.target.value)}
                              />
                            </div>
                          </div>
                          <DialogFooter>
                            <Button 
                              variant="ghost" 
                              onClick={() => {
                                setRejectionNote("");
                                setSelectedPayment(null);
                              }}
                            >
                              Cancel
                            </Button>
                            <Button 
                              variant="destructive"
                              disabled={!rejectionNote || isProcessing}
                              onClick={() => {
                                setSelectedPayment(payment);
                                handleProcess('rejected');
                              }}
                            >
                              Confirm Rejection
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>

                      <Link 
                        to="/checkout/success/$orderId" 
                        params={{ orderId: payment.order?.order_number || '' }}
                        className="flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-accent transition-colors mt-2"
                      >
                        View Public Order Page
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
