import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getCart, updateCartItem, removeFromCart } from "@/lib/cart.functions";
import { formatMMK } from "@/lib/commerce.server";
import {
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";
import { getProductImageUrl } from "@/lib/image";

type PurchasingMode = Database["public"]["Tables"]["cart_items"]["Row"]["purchasing_mode"];

export const Route = createFileRoute("/_authenticated/cart")({
  loader: async ({ context }) => {
    const cart = await context.queryClient.ensureQueryData({
      queryKey: ["cart"],
      queryFn: () => getCart(),
    });
    return { cart };
  },
  head: () => ({
    meta: [
      { title: "Shopping Cart | UNITED 42 Premium Spirits" },
      {
        name: "description",
        content:
          "Review your selection of premium spirits, whiskies, and wines at UNITED 42. Secure checkout for retail and wholesale orders in Myanmar.",
      },
      { property: "og:title", content: "Shopping Cart | UNITED 42" },
      {
        property: "og:description",
        content:
          "Review your selection of premium spirits at UNITED 42. Secure checkout for retail and wholesale orders in Myanmar.",
      },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();

  const { data: cart } = useSuspenseQuery({
    queryKey: ["cart"],
    queryFn: () => getCart(),
  });

  const handleUpdateQty = (itemId: string, newQty: number, mode: PurchasingMode) => {
    if (newQty < 1) return;
    startTransition(async () => {
      try {
        await updateCartItem({ data: { cartItemId: itemId, quantity: newQty, mode } });
        queryClient.invalidateQueries({ queryKey: ["cart"] });
      } catch (e: unknown) {
        toast.error(e instanceof Error ? e.message : "Failed to update cart item");
      }
    });
  };

  const handleRemove = (itemId: string) => {
    startTransition(async () => {
      try {
        await removeFromCart({ data: itemId });
        queryClient.invalidateQueries({ queryKey: ["cart"] });
        toast.success("Item removed");
      } catch (e: unknown) {
        toast.error(e instanceof Error ? e.message : "Failed to remove cart item");
      }
    });
  };

  if (!cart || cart.cart_items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-accent/5">
          <ShoppingCart className="h-10 w-10 text-muted-foreground/40" />
        </div>
        <h1 className="mb-4 font-serif text-4xl">Your cart is empty</h1>
        <p className="mb-10 text-muted-foreground">
          Discover our premium selection of spirits and wines.
        </p>
        <Link
          to="/shop"
          search={{}}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-8 py-4 font-serif text-lg font-bold text-accent-foreground transition-all hover:bg-accent/90"
        >
          Return to Shop
          <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-20">
      <h1 className="mb-12 font-serif text-5xl">Shopping Cart</h1>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          {cart.cart_items.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col sm:flex-row gap-6 rounded-2xl border border-border/40 bg-card/30 p-6 backdrop-blur-sm transition-all hover:border-accent/20"
            >
              <div className="h-32 w-full sm:w-32 shrink-0 overflow-hidden rounded-xl border border-border/50 bg-background/50">
                {item.product.product_images?.[0] ? (
                  <img
                    src={getProductImageUrl(item.product.product_images[0].url, 400)}
                    srcSet={[400, 800, 1100]
                      .map(
                        (width) =>
                          `${getProductImageUrl(item.product.product_images[0]?.url, width)} ${width}w`,
                      )
                      .join(", ")}
                    sizes="128px"
                    alt={item.product.name}
                    className="h-full w-full object-cover transition-transform group-hover:scale-110"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground/20">
                    <ShoppingCart className="h-8 w-8" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col">
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                      {item.product.brand?.name || "Premium"}
                    </span>
                    <h3 className="font-serif text-xl group-hover:text-accent transition-colors">
                      <Link
                        to="/products/$slug"
                        params={{ slug: item.product.sku || item.product.id }}
                      >
                        {item.product.name}
                      </Link>
                    </h3>
                    <div className="mt-1 flex items-center gap-3">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${
                          item.purchasing_mode === "wholesale"
                            ? "bg-accent/20 text-accent border border-accent/20"
                            : "bg-muted/50 text-muted-foreground border border-border/50"
                        }`}
                      >
                        {item.purchasing_mode}
                      </span>
                      {item.purchasing_mode === "wholesale" && (
                        <span className="text-[10px] text-muted-foreground italic">
                          Min. {item.product.min_wholesale_qty || 24} units
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="p-2 text-muted-foreground transition-colors hover:text-destructive"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-6">
                  <div className="flex items-center rounded-lg border border-border/50 bg-background/50 px-2 py-1">
                    <button
                      onClick={() =>
                        handleUpdateQty(item.id, item.quantity - 1, item.purchasing_mode)
                      }
                      disabled={
                        isPending ||
                        (item.purchasing_mode === "wholesale" &&
                          item.quantity <= (item.product.min_wholesale_qty || 24))
                      }
                      className="p-2 text-muted-foreground transition-colors hover:text-accent disabled:opacity-20"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center font-bold">{item.quantity}</span>
                    <button
                      onClick={() =>
                        handleUpdateQty(item.id, item.quantity + 1, item.purchasing_mode)
                      }
                      disabled={isPending}
                      className="p-2 text-muted-foreground transition-colors hover:text-accent disabled:opacity-20"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
                      Subtotal
                    </p>
                    <p className="font-serif text-2xl font-bold text-accent">
                      {formatMMK(item.subtotalMmk)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="space-y-8">
          <div className="rounded-2xl border border-border/40 bg-card/30 p-8 backdrop-blur-sm sticky top-24">
            <h2 className="mb-8 font-serif text-3xl">Order Summary</h2>

            <div className="space-y-4 text-sm font-sans">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="text-primary font-bold">{formatMMK(cart.totalMmk)}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-accent/5 rounded-xl border border-accent/20 my-4">
                <div>
                  <span className="block text-[10px] font-bold text-accent uppercase tracking-[0.2em] mb-1">
                    Total in MMK
                  </span>
                  <span className="text-2xl font-serif text-accent font-bold">
                    {formatMMK(cart.totalMmk)}
                  </span>
                </div>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="text-accent italic font-medium">Calculated at checkout</span>
              </div>

              <div className="my-6 h-[1px] bg-border/30" />

              <div className="flex justify-between text-xl font-bold">
                <span className="font-serif">Total</span>
                <div className="text-right">
                  <span className="text-accent font-serif">{formatMMK(cart.totalMmk)}</span>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">
                    Excl. Delivery
                  </p>
                </div>
              </div>
            </div>

            <Link
              to="/checkout"
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-4 font-serif text-xl font-bold text-accent-foreground transition-all hover:bg-accent/90 hover:scale-[1.02] active:scale-[0.98]"
            >
              Proceed to Checkout
              <ArrowRight className="h-5 w-5" />
            </Link>

            <div className="mt-8 space-y-4">
              <div className="flex gap-3 text-xs text-muted-foreground">
                <ShieldCheck className="h-5 w-5 text-accent shrink-0" />
                <p>Authenticity guaranteed on all premium spirits and wines.</p>
              </div>
              <div className="flex gap-3 text-xs text-muted-foreground">
                <AlertTriangle className="h-5 w-5 text-accent shrink-0" />
                <p>Manual payment verification via KBZ Pay screenshot is required after order.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
