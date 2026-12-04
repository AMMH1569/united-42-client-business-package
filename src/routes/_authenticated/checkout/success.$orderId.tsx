import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PaymentProofUpload } from "@/components/commerce/PaymentProofUpload";
import { formatMMK } from "@/lib/commerce.server";
import { getOwnerPaymentDetails } from "@/lib/payments.functions";
import { getOrderById } from "@/lib/order-lookup.functions";
import { isPaymentMethodConfigured } from "@/lib/payment-settings";
import { ArrowRight, ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/_authenticated/checkout/success/$orderId")({
  head: ({ params }) => ({
    meta: [
      { title: `Order Confirmed - ${params.orderId} | UNITED 42` },
      {
        name: "description",
        content:
          "Your order at UNITED 42 has been successfully placed. Follow the instructions to complete your payment via KBZ Pay.",
      },
      { property: "og:title", content: "Order Confirmed | UNITED 42" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ params, context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["order", params.orderId],
        queryFn: () => getOrderById({ data: params.orderId }),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["owner-payment-details"],
        queryFn: () => getOwnerPaymentDetails(),
      }),
    ]);
  },
  component: SuccessPage,
});

function SuccessPage() {
  const { orderId } = Route.useParams();
  const { data: order } = useSuspenseQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrderById({ data: orderId }),
  });

  const { data: paymentDetails } = useSuspenseQuery({
    queryKey: ["owner-payment-details"],
    queryFn: () => getOwnerPaymentDetails(),
  });
  const payment = order.payments?.[0];
  const paymentMethod = order.payment_method === "bank_transfer" ? "bank_transfer" : "kbz_pay";
  const paymentMethodConfigured = isPaymentMethodConfigured(paymentMethod, paymentDetails);
  const hasSubmittedProof = (payment?.payment_proofs?.length ?? 0) > 0;
  const totalMmk = Number(order.total_amount_mmk ?? order.total_mmk ?? 0);

  return (
    <div className="container mx-auto px-4 py-32 text-center max-w-2xl">
      <div className="mb-12 flex h-24 w-24 items-center justify-center rounded-full bg-accent/10 mx-auto">
        <svg
          className="h-12 w-12 text-accent"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="mb-4 font-serif text-5xl">Order Placed!</h1>
      <p className="mb-10 text-muted-foreground text-lg">
        Thank you for your purchase. Your order number is{" "}
        <span className="text-primary font-bold">{order.order_number}</span>.
      </p>

      {/* Order Summary Snapshot */}
      <div className="mb-12 p-6 rounded-2xl border border-border/40 bg-card/20 text-left space-y-4">
        <h3 className="text-xs uppercase tracking-[0.2em] text-muted-foreground border-b border-border/20 pb-2">
          Order Summary
        </h3>
        <div className="flex justify-between items-center p-4 bg-accent/5 rounded-lg border border-accent/20">
          <div>
            <span className="block font-bold text-accent uppercase tracking-widest text-[10px] mb-1">
              Total to Pay
            </span>
            <span className="font-serif text-3xl text-accent font-bold">{formatMMK(totalMmk)}</span>
          </div>
        </div>
      </div>

      <div className="p-8 rounded-2xl border border-accent/20 bg-accent/5 text-left space-y-6 mb-12">
        <h2 className="font-serif text-2xl border-b border-accent/10 pb-4">Payment Instructions</h2>
        <div className="space-y-4 font-sans">
          <p className="text-sm">To complete your purchase, please follow these steps:</p>
          <ol className="list-decimal list-inside text-sm space-y-3 text-muted-foreground">
            <li>
              Use{" "}
              <span className="text-primary font-bold">
                {paymentMethod === "kbz_pay" ? "KBZ Pay" : "bank transfer"}
              </span>
            </li>
            <li>
              Transfer <span className="text-accent font-bold">{formatMMK(totalMmk)}</span> to the
              account below
            </li>
            <li>
              Take a <span className="text-primary">screenshot</span> of the successful transaction
            </li>
          </ol>
          <div className="mt-6 p-4 bg-background/50 rounded-lg border border-border/50">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
              {paymentMethod === "kbz_pay" ? "KBZ Pay Information" : "Bank Transfer Information"}
            </p>
            {paymentMethodConfigured && paymentMethod === "kbz_pay" && paymentDetails?.kbz ? (
              <div className="space-y-2 mt-2">
                {(paymentDetails.kbz.merchant_name || paymentDetails.kbz.account_name) && (
                  <p className="font-mono font-bold text-lg">
                    {paymentDetails.kbz.merchant_name || paymentDetails.kbz.account_name}
                  </p>
                )}
                {(paymentDetails.kbz.merchant_id ||
                  paymentDetails.kbz.phone_number ||
                  paymentDetails.kbz.account_number) && (
                  <div className="space-y-1 font-mono text-sm text-accent">
                    {paymentDetails.kbz.merchant_id && (
                      <p>Merchant ID: {paymentDetails.kbz.merchant_id}</p>
                    )}
                    {paymentDetails.kbz.phone_number && (
                      <p>Phone: {paymentDetails.kbz.phone_number}</p>
                    )}
                    {paymentDetails.kbz.account_number && (
                      <p>Account: {paymentDetails.kbz.account_number}</p>
                    )}
                  </div>
                )}
                {paymentDetails.kbz.instructions && (
                  <p className="text-sm text-muted-foreground mt-2 whitespace-pre-line">
                    {paymentDetails.kbz.instructions}
                  </p>
                )}
                {paymentDetails.kbz.qr_code_url && (
                  <div className="mt-4 flex justify-center">
                    <img
                      src={paymentDetails.kbz.qr_code_url}
                      alt="KBZ Pay QR"
                      className="h-32 w-32 border border-border/50 rounded-lg"
                    />
                  </div>
                )}
              </div>
            ) : paymentMethodConfigured && paymentDetails?.bank ? (
              <div className="space-y-2 mt-2 text-sm">
                <p className="font-mono font-bold text-lg">{paymentDetails.bank.bank_name}</p>
                <p>Account name: {paymentDetails.bank.account_name}</p>
                <p>Account number: {paymentDetails.bank.account_number}</p>
                {paymentDetails.bank.branch && <p>Branch: {paymentDetails.bank.branch}</p>}
                {paymentDetails.bank.instructions && (
                  <p className="text-muted-foreground whitespace-pre-line">
                    {paymentDetails.bank.instructions}
                  </p>
                )}
              </div>
            ) : (
              <p role="alert" className="text-sm text-destructive">
                Payment details are not configured. Do not transfer money; contact the store.
              </p>
            )}
          </div>
          {hasSubmittedProof ? (
            <p className="mt-8 font-bold text-emerald-600">
              Payment proof uploaded successfully. Our team will verify it shortly.
            </p>
          ) : payment && paymentMethodConfigured ? (
            <div className="mt-8">
              <h4 className="text-sm font-bold uppercase tracking-widest mb-4">
                Submit Payment Proof
              </h4>
              <PaymentProofUpload paymentId={payment.id} orderId={order.id} />
            </div>
          ) : (
            <div className="mt-8 p-4 bg-destructive/5 border border-destructive/20 rounded-xl">
              <p className="text-xs text-destructive">
                {!payment
                  ? "Payment record not found. Please contact support; do not place the order again."
                  : "Payment details are unavailable. Do not transfer money until the store configures an account."}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          to="/shop"
          search={{}}
          className="flex items-center justify-center gap-2 rounded-xl border border-border/50 bg-background/50 px-8 py-4 font-serif font-bold transition-all hover:bg-background/80"
        >
          <ShoppingBag className="h-5 w-5" />
          Continue Shopping
        </Link>
        <Link
          to="/account"
          className="flex items-center justify-center gap-2 rounded-xl bg-accent px-8 py-4 font-serif font-bold text-accent-foreground transition-all hover:bg-accent/90"
        >
          View Order History
          <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </div>
  );
}
