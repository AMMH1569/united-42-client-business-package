import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { formatMMK } from "@/lib/commerce.server";

import { z } from "zod";

const getOrderById = createServerFn({ method: "GET" })
  .inputValidator((data) => z.string().parse(data))
  .handler(async ({ data: orderNumber }) => {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("order_number", orderNumber)
      .single();
    
    if (error) throw new Error(error.message);
    return data;
  });

export const Route = createFileRoute("/checkout/success/$orderId")({
  head: ({ params }) => ({
    meta: [
      { title: `Order Confirmed - ${params.orderId} | UNITED 42` },
      { name: "description", content: "Your order at UNITED 42 has been successfully placed. Follow the instructions to complete your payment via KBZ Pay." },
      { property: "og:title", content: "Order Confirmed | UNITED 42" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ params, context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["order", params.orderId],
      queryFn: () => getOrderById({ data: params.orderId }),
    });
  },
  component: SuccessPage,
});

function SuccessPage() {
  const { orderId } = Route.useParams();

  return (
    <div className="container mx-auto px-4 py-32 text-center max-w-2xl">
      <div className="mb-12 flex h-24 w-24 items-center justify-center rounded-full bg-accent/10 mx-auto">
        <svg className="h-12 w-12 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="mb-4 font-serif text-5xl">Order Placed!</h1>
      <p className="mb-10 text-muted-foreground text-lg">
        Thank you for your purchase. Your order number is <span className="text-primary font-bold">{orderId}</span>.
      </p>
      
      <div className="p-8 rounded-2xl border border-accent/20 bg-accent/5 text-left space-y-6">
        <h2 className="font-serif text-2xl border-b border-accent/10 pb-4">Payment Instructions</h2>
        <div className="space-y-4 font-sans">
          <p className="text-sm">To complete your purchase, please follow these steps:</p>
          <ol className="list-decimal list-inside text-sm space-y-2 text-muted-foreground">
            <li>Open your KBZ Pay app</li>
            <li>Transfer the MMK total to our merchant account</li>
            <li>Take a screenshot of the successful transaction</li>
            <li>Upload the screenshot in your order history</li>
          </ol>
          <div className="mt-6 p-4 bg-background/50 rounded-lg border border-border/50">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">KBZ Pay Merchant ID</p>
            <p className="font-mono font-bold">1234567890 (UNITED 42 CO.)</p>
          </div>
        </div>
      </div>

      <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
        <a 
          href="/account" 
          className="rounded-full bg-accent px-8 py-4 font-serif text-lg font-bold text-accent-foreground transition-all hover:bg-accent/90"
        >
          View Order Status
        </a>
        <a 
          href="/shop" 
          className="rounded-full border border-border px-8 py-4 font-serif text-lg font-bold transition-all hover:bg-accent/5"
        >
          Continue Shopping
        </a>
      </div>
    </div>
  );
}