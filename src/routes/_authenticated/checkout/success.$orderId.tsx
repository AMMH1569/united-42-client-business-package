import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PaymentProofUpload } from "@/components/commerce/PaymentProofUpload";
import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { formatMMK } from "@/lib/commerce.server";
import { getKBZPaySettings } from "@/lib/payments.functions";
import { z } from "zod";
import { ArrowRight, ShoppingBag } from "lucide-react";

const getOrderById = createServerFn({ method: "GET" })
  .inputValidator((data) => z.string().parse(data))
  .handler(async ({ data: orderNumber }) => {
    const { data, error } = await supabase
      .from("orders")
      .select("*, payments(*)")
      .eq("order_number", orderNumber)
      .single();
    
    if (error) throw new Error(error.message);
    return data as any; // Cast to any because the relationship might not be fully typed in types.ts for auto-select
  });

export const Route = createFileRoute("/_authenticated/checkout/success/$orderId")({
  head: ({ params }) => ({
    meta: [
      { title: `Order Confirmed - ${params.orderId} | UNITED 42` },
      { name: "description", content: "Your order at UNITED 42 has been successfully placed. Follow the instructions to complete your payment via KBZ Pay." },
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
        queryKey: ["kbz-settings"],
        queryFn: () => getKBZPaySettings(),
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

  const { data: kbzSettings } = useSuspenseQuery({
    queryKey: ["kbz-settings"],
    queryFn: () => getKBZPaySettings(),
  });

  return (
    <div className="container mx-auto px-4 py-32 text-center max-w-2xl">
      <div className="mb-12 flex h-24 w-24 items-center justify-center rounded-full bg-accent/10 mx-auto">
        <svg className="h-12 w-12 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="mb-4 font-serif text-5xl">Order Placed!</h1>
      <p className="mb-10 text-muted-foreground text-lg">
        Thank you for your purchase. Your order number is <span className="text-primary font-bold">{order.order_number}</span>.
      </p>

      {/* Order Summary Snapshot */}
      <div className="mb-12 p-6 rounded-2xl border border-border/40 bg-card/20 text-left space-y-4">
        <h3 className="text-xs uppercase tracking-[0.2em] text-muted-foreground border-b border-border/20 pb-2">Order Summary</h3>
        <div className="flex justify-between items-center text-sm">
          <span className="text-muted-foreground">USD Total</span>
          <span className="font-serif text-xl">${order.total_amount_usd.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-muted-foreground">Exchange Rate Snapshot</span>
          <span className="text-accent font-bold">$1 = {formatMMK(order.usd_mmk_rate)} MMK</span>
        </div>
        <div className="flex justify-between items-center p-4 bg-accent/5 rounded-lg border border-accent/20">
          <div>
            <span className="block font-bold text-accent uppercase tracking-widest text-[10px] mb-1">MMK Total to Pay</span>
            <span className="font-serif text-3xl text-accent font-bold">{formatMMK(order.total_amount_mmk)} MMK</span>
          </div>
        </div>
      </div>
      
      <div className="p-8 rounded-2xl border border-accent/20 bg-accent/5 text-left space-y-6 mb-12">
        <h2 className="font-serif text-2xl border-b border-accent/10 pb-4">Payment Instructions</h2>
        <div className="space-y-4 font-sans">
          <p className="text-sm">To complete your purchase, please follow these steps:</p>
          <ol className="list-decimal list-inside text-sm space-y-3 text-muted-foreground">
            <li>Open your <span className="text-primary font-bold">KBZ Pay</span> app</li>
            <li>Transfer <span className="text-accent font-bold">{formatMMK(order.total_amount_mmk)} MMK</span> to our merchant account</li>
            <li>Take a <span className="text-primary">screenshot</span> of the successful transaction</li>
             {/* Placeholder until order history or a dedicated payment page exists */}
             <li>Go to <Link to="/account" className="text-accent underline decoration-accent/30 hover:decoration-accent transition-all">Order History</Link> to upload your proof of payment</li>
           </ol>
           {/* Add Payment Proof Component placeholder here or in a dedicated payment tab in account */}
           {order.payments && order.payments.length > 0 ? (
             <div className="mt-8">
               <h4 className="text-sm font-bold uppercase tracking-widest mb-4">Submit Payment Proof</h4>
               <PaymentProofUpload paymentId={order.payments[0].id} orderId={order.id} />
             </div>
           ) : (
             <div className="mt-8 p-4 bg-destructive/5 border border-destructive/20 rounded-xl">
               <p className="text-xs text-destructive">Payment record not found. Please contact support.</p>
             </div>
           )}
           <div className="mt-6 p-4 bg-background/50 rounded-lg border border-border/50">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">KBZ Pay Information</p>
            {kbzSettings ? (
              <div className="space-y-2 mt-2">
                <p className="font-mono font-bold text-lg">{(kbzSettings as any).merchant_name || (kbzSettings as any).account_name}</p>
                <p className="font-mono text-sm text-accent">ID/Phone: {(kbzSettings as any).merchant_id || (kbzSettings as any).phone_number}</p>
                {kbzSettings.instructions && (
                  <p className="text-[10px] text-muted-foreground mt-2 italic">{kbzSettings.instructions}</p>
                )}
                {kbzSettings.qr_code_url && (
                  <div className="mt-4 flex justify-center">
                    <img src={kbzSettings.qr_code_url} alt="KBZ Pay QR" className="h-32 w-32 border border-border/50 rounded-lg" />
                  </div>
                )}
              </div>
            ) : (
              <p className="font-mono font-bold text-lg">1234567890 (UNITED 42 CO.)</p>
            )}
          </div>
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
