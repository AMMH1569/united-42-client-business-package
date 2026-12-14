import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, Info, ShoppingCart, Zap } from "lucide-react";
import { useState } from "react";
import { formatMMK, convertUsdToMmk, getCurrentExchangeRate } from "@/lib/commerce.server";
import { hasRetailPrice, resolveMmk } from "@/lib/pricing";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toggleWishlist } from "@/lib/auth.functions";
import { addToCart } from "@/lib/cart.functions";
import { toast } from "sonner";
import { getProductImageUrl } from "@/lib/image";
import { isCatalogProduct, type CatalogProduct } from "./catalog-types";

interface ProductCardProps {
  product: unknown;
}

export function ProductCard({ product }: ProductCardProps) {
  if (!isCatalogProduct(product)) return null;
  return <ProductCardContent product={product} />;
}

function ProductCardContent({ product }: { product: CatalogProduct }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const toggleWishlistFn = useServerFn(toggleWishlist);
  const addToCartFn = useServerFn(addToCart);
  const [busy, setBusy] = useState<null | "cart" | "buy">(null);
  const { data: rate } = useSuspenseQuery({
    queryKey: ["exchangeRate"],
    queryFn: () => getCurrentExchangeRate(),
  });

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res: unknown = await toggleWishlistFn({ data: { product_id: product.id } });
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      const removed =
        typeof res === "object" && res !== null && "added" in res && res.added === false;
      toast.success(removed ? "Removed from favorites" : "Added to favorites");
    } catch {
      toast.error("Please sign in to save favorites");
    }
  };

  const addItem = async (mode: "cart" | "buy") => {
    if (busy) return;
    if ((product.stock_quantity ?? 0) <= 0) {
      toast.error("This product is out of stock");
      return;
    }
    setBusy(mode);
    try {
      await addToCartFn({ data: { productId: product.id, mode: "retail", quantity: 1 } });
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      if (mode === "buy") {
        navigate({ to: "/checkout" });
      } else {
        toast.success("Added to cart");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Please sign in to add items to your cart");
    } finally {
      setBusy(null);
    }
  };

  // Use display_order or sort_order for primary image
  const primaryImage =
    product.images?.find((img) => (img.display_order || img.sort_order) === 0) ||
    product.images?.[0];
  const placeholder = "/placeholder.svg";
  // Use base_price_usd or retail_price_usd
  const price = product.retail_price_usd || product.base_price_usd;
  const wholesalePrice = product.wholesale_price_usd;
  const priceOnRequest = !hasRetailPrice({
    finalPriceMmk: product.final_price_mmk,
    retailPriceUsd: product.retail_price_usd,
    basePriceUsd: product.base_price_usd,
    productCost: product.bottle_price_sgd,
  });
  const retailPriceMmk = resolveMmk(
    product.final_price_mmk,
    price,
    rate,
    1,
    product.bottle_price_sgd,
  );

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border/60 bg-card/60 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[var(--shadow-elegant)]">
      {/* Product Image */}
      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="relative aspect-[3/4] overflow-hidden"
      >
        <img
          src={getProductImageUrl(primaryImage?.url, 800) || placeholder}
          srcSet={
            primaryImage?.url
              ? [400, 800, 1100]
                  .map((width) => `${getProductImageUrl(primaryImage.url, width)} ${width}w`)
                  .join(", ")
              : undefined
          }
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          alt={primaryImage?.alt_text || product.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
          decoding="async"
        />

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-2">
          {product.is_new_arrival && (
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold tracking-widest text-accent-foreground uppercase shadow-lg">
              New
            </span>
          )}
          {product.featured && (
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold tracking-widest text-primary-foreground uppercase shadow-lg">
              Featured
            </span>
          )}
        </div>

        {/* Stock Status */}
        <div className="absolute right-3 top-3">
          {(product.stock_quantity ?? 0) > 0 ? (
            <span className="rounded-full bg-green-500/10 backdrop-blur-md border border-green-500/20 px-2 py-0.5 text-[8px] font-bold text-green-500 uppercase">
              In Stock
            </span>
          ) : (
            <span className="rounded-full bg-red-500/10 backdrop-blur-md border border-red-500/20 px-2 py-0.5 text-[8px] font-bold text-red-500 uppercase">
              Out of Stock
            </span>
          )}
        </div>

        {/* Action Overlay */}
        <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-black/20 backdrop-blur-[2px]">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label="Add to wishlist"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-foreground shadow-lg transition-transform hover:scale-110 hover:text-accent"
          >
            <Heart className="h-5 w-5" />
          </button>
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-lg transition-transform hover:scale-110"
          >
            <Info className="h-5 w-5" />
          </span>
        </div>
      </Link>

      {/* Product Details */}
      <div className="flex flex-col p-5">
        <div className="mb-1 flex items-center justify-between">
          {product.brand && (
            <Link
              to="/brands/$slug"
              params={{ slug: product.brand.slug }}
              className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase hover:text-accent transition-colors"
            >
              {product.brand.name}
            </Link>
          )}
          <span className="text-[10px] font-bold text-muted-foreground/60">{product.origin}</span>
        </div>

        <Link
          to="/products/$slug"
          params={{ slug: product.slug }}
          className="mb-3 line-clamp-1 font-serif text-lg font-medium transition-colors hover:text-accent"
        >
          {product.name}
        </Link>

        <div className="mb-4 flex items-center gap-4 text-xs text-muted-foreground">
          {product.abv && <span className="flex items-center gap-1">{product.abv}% ABV</span>}
          {(product.volume_ml || product.size) && (
            <span className="flex items-center gap-1 border-l border-border/50 pl-4">
              {product.volume_ml ? `${product.volume_ml}ml` : product.size}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-border/20 pt-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Retail
            </span>
            <div className="flex flex-col">
              <span className="font-serif text-xl font-bold text-accent">
                {priceOnRequest ? "Price on request" : formatMMK(retailPriceMmk)}
              </span>
            </div>
          </div>
          {!priceOnRequest && wholesalePrice && (
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Wholesale
              </span>
              <div className="flex flex-col items-end">
                <span className="text-[9px] text-muted-foreground/60 font-sans">
                  {formatMMK(convertUsdToMmk(wholesalePrice, rate))}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {priceOnRequest ? (
            <a
              href="viber://chat?number=%2B9595092762"
              className="col-span-2 flex items-center justify-center rounded-md bg-accent px-3 py-2.5 text-[11px] font-bold text-accent-foreground transition-all hover:bg-accent/90"
            >
              Ask on Viber
            </a>
          ) : (
            <>
              <button
                type="button"
                onClick={() => addItem("cart")}
                disabled={busy !== null}
                className="flex min-w-0 items-center justify-center gap-1 whitespace-nowrap rounded-md border border-accent/40 bg-accent/10 px-3 py-2.5 text-[11px] font-bold text-accent transition-all hover:bg-accent/20 disabled:opacity-50 sm:gap-2"
              >
                <ShoppingCart className="hidden h-4 w-4 sm:block" />
                {busy === "cart" ? "ADDING..." : "ADD TO CART"}
              </button>
              <button
                type="button"
                onClick={() => addItem("buy")}
                disabled={busy !== null}
                className="flex min-w-0 items-center justify-center gap-1 whitespace-nowrap rounded-md bg-accent px-3 py-2.5 text-[11px] font-bold text-accent-foreground transition-all hover:bg-accent/90 hover:shadow-lg hover:shadow-accent/20 disabled:opacity-50 sm:gap-2"
              >
                <Zap className="hidden h-4 w-4 sm:block" />
                {busy === "buy" ? "..." : "BUY NOW"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
