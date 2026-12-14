import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { getProductBySlug } from "@/lib/catalog.functions";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import { ProductCard } from "@/components/catalog/ProductCard";
import {
  ShoppingCart,
  Heart,
  ShieldCheck,
  Truck,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useState, useTransition } from "react";
import { addToCart } from "@/lib/cart.functions";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { toggleWishlist } from "@/lib/auth.functions";
import { useQueryClient } from "@tanstack/react-query";
import { formatMMK, convertUsdToMmk, getCurrentExchangeRate } from "@/lib/commerce.server";
import { hasRetailPrice, resolveMmk } from "@/lib/pricing";
import { getProductImageUrl } from "@/lib/image";
import type { Database } from "@/integrations/supabase/types";
import {
  isCatalogProduct,
  isCatalogProductImage,
  type CatalogProductImage,
} from "@/components/catalog/catalog-types";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type ProductSpecification = Database["public"]["Tables"]["product_specifications"]["Row"];
type ProductDetail = Omit<ProductRow, "images"> & {
  brand: { name: string; slug: string } | null;
  images: CatalogProductImage[] | null;
  specifications: ProductSpecification[];
};
type ProductPageData = { product: ProductDetail | null; related: unknown[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProductDetail(value: unknown): value is ProductDetail {
  if (!isRecord(value)) return false;
  const record = value;
  const brand = record["brand"];
  const specifications = record["specifications"];
  if (
    !isCatalogProduct(value) ||
    !(
      brand === null ||
      (isRecord(brand) && typeof brand["name"] === "string" && typeof brand["slug"] === "string")
    ) ||
    !(
      record["description"] === null ||
      record["description"] === undefined ||
      typeof record["description"] === "string"
    ) ||
    !(record["sku"] === null || record["sku"] === undefined || typeof record["sku"] === "string") ||
    !(
      record["min_wholesale_qty"] === null ||
      record["min_wholesale_qty"] === undefined ||
      typeof record["min_wholesale_qty"] === "number"
    ) ||
    !(
      record["in_stock"] === null ||
      record["in_stock"] === undefined ||
      typeof record["in_stock"] === "boolean"
    ) ||
    !Array.isArray(specifications) ||
    !specifications.every(
      (specification): specification is ProductSpecification =>
        isRecord(specification) &&
        typeof specification["id"] === "string" &&
        typeof specification["product_id"] === "string" &&
        typeof specification["key"] === "string" &&
        typeof specification["value"] === "string" &&
        (specification["created_at"] === null || typeof specification["created_at"] === "string"),
    )
  ) {
    return false;
  }
  return (
    record["images"] === null ||
    (Array.isArray(record["images"]) && record["images"].every(isCatalogProductImage))
  );
}

function isProductPageData(value: unknown): value is ProductPageData {
  return (
    isRecord(value) &&
    (value["product"] === null || isProductDetail(value["product"])) &&
    Array.isArray(value["related"])
  );
}

async function fetchProduct(slug: string): Promise<ProductPageData> {
  const result: unknown = await getProductBySlug({ data: slug });
  return isProductPageData(result) ? result : { product: null, related: [] };
}

export const Route = createFileRoute("/products/$slug")({
  head: ({ loaderData }) => {
    const result: unknown = loaderData;
    const product =
      isRecord(result) && isProductDetail(result["product"]) ? result["product"] : null;
    if (!isProductDetail(product))
      return { meta: [{ title: "Not found | UNITED 42" }, { name: "robots", content: "noindex" }] };
    const title = `${product.name} | ${product.brand?.name || "United 42"}`;
    const description = product.description?.substring(0, 160);
    const exchangeRate = isRecord(result) ? Number(result["exchangeRate"]) : Number.NaN;
    const price =
      Number.isFinite(exchangeRate) && exchangeRate > 0
        ? resolveMmk(
            product.final_price_mmk,
            product.retail_price_usd || product.base_price_usd,
            exchangeRate,
            1,
            product.bottle_price_sgd,
          )
        : undefined;
    const imageUrl = getProductImageUrl(product.images?.[0]?.url, 1100);

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(imageUrl
          ? [
              { property: "og:image", content: imageUrl },
              { name: "twitter:image", content: imageUrl },
            ]
          : []),
      ],
      script: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org/",
            "@type": "Product",
            name: product.name,
            image: imageUrl ? [imageUrl] : [],
            description: product.description,
            sku: product.sku,
            brand: {
              "@type": "Brand",
              name: product.brand?.name,
            },
            offers: {
              "@type": "Offer",
              url: `https://united42.lovable.app/products/${product.slug}`,
              priceCurrency: "MMK",
              price: price,
              availability:
                Number(product.stock_quantity) > 0
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
            },
          }),
        },
      ],
    };
  },
  loader: async ({ params, context }) => {
    const [result, exchangeRate] = await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["product", params.slug],
        queryFn: () => fetchProduct(params.slug),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["exchangeRate"],
        queryFn: () => getCurrentExchangeRate(),
      }),
    ]);
    if (!result.product) throw notFound();
    return { ...result, exchangeRate };
  },
  component: ProductDetail,
});

function ProductDetail() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery({
    queryKey: ["product", slug],
    queryFn: () => fetchProduct(slug),
  });

  const { product: productData, related } = data;
  const [quantity, setQuantity] = useState(1);
  const [purchaseMode, setPurchaseMode] = useState<"retail" | "wholesale">("retail");
  const [isAdding, startTransition] = useTransition();
  const queryClient = useQueryClient();
  const toggleWishlistFn = useServerFn(toggleWishlist);
  const { data: rate } = useSuspenseQuery({
    queryKey: ["exchangeRate"],
    queryFn: () => getCurrentExchangeRate(),
  });

  if (!productData) return null;
  const product = productData;

  // Map database fields to display names
  const retailPrice = product.retail_price_usd || product.base_price_usd;
  const retailPriceMmk = resolveMmk(
    product.final_price_mmk,
    retailPrice,
    rate,
    1,
    product.bottle_price_sgd,
  );
  const wholesalePrice = product.wholesale_price_usd;
  const minWholesaleQty = product.min_wholesale_qty || 24;
  const priceOnRequest = !hasRetailPrice({
    finalPriceMmk: product.final_price_mmk,
    retailPriceUsd: product.retail_price_usd,
    basePriceUsd: product.base_price_usd,
    productCost: product.bottle_price_sgd,
  });

  const size = product.volume_ml ? `${product.volume_ml}ml` : product.size;
  const isInStock = (product.stock_quantity ?? 0) > 0;

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      {/* Breadcrumb */}
      <nav className="mb-8 flex text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
        <Link to="/" className="hover:text-accent transition-colors">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link to="/shop" search={{}} className="hover:text-accent transition-colors">
          Shop
        </Link>
        <span className="mx-2">/</span>
        <span className="text-accent">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20">
        {/* Gallery Section */}
        <ProductGallery images={product.images || []} />

        {/* Product Info Section */}
        <div className="flex flex-col">
          <div className="mb-6">
            {product.brand && (
              <Link
                to="/brands/$slug"
                params={{ slug: product.brand.slug }}
                className="mb-2 inline-block text-xs font-bold uppercase tracking-[0.2em] text-accent hover:underline"
              >
                {product.brand.name}
              </Link>
            )}
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-primary leading-tight">
              {product.name}
            </h1>
            <div className="mt-4 flex items-center gap-6 text-sm text-muted-foreground font-sans">
              <span>{product.origin}</span>
              <span className="h-4 w-[1px] bg-border/50" />
              <span>{size}</span>
              <span className="h-4 w-[1px] bg-border/50" />
              <span>{product.abv}% ABV</span>
            </div>
          </div>

          <div className="mb-8 flex flex-col gap-2 rounded-xl border border-border/40 bg-card/30 p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div
                className={
                  purchaseMode === "retail"
                    ? "opacity-100 scale-105 transition-all"
                    : "opacity-40 grayscale transition-all"
                }
              >
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Retail Price
                </span>
                <p className="font-serif text-3xl font-bold text-accent">
                  {priceOnRequest ? "Price on request" : formatMMK(retailPriceMmk)}
                </p>
              </div>
              {!priceOnRequest && wholesalePrice && (
                <div
                  className={`text-right ${purchaseMode === "wholesale" ? "opacity-100 scale-105 transition-all" : "opacity-40 grayscale transition-all"}`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Wholesale Price
                  </span>
                  <p className="text-xs text-muted-foreground/80 font-sans">
                    {formatMMK(convertUsdToMmk(wholesalePrice, rate))}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Stock Status:{" "}
              <span className={isInStock ? "text-emerald-500" : "text-destructive"}>
                {isInStock ? "IN STOCK" : "OUT OF STOCK"}
              </span>
            </div>
          </div>

          {/* Purchase Controls */}
          {priceOnRequest ? (
            <a
              href="viber://chat?number=%2B9595092762"
              className="mb-8 flex h-14 items-center justify-center rounded-lg bg-accent px-8 font-serif text-lg font-bold text-accent-foreground transition-colors hover:bg-accent/90"
            >
              Ask on Viber
            </a>
          ) : (
            <div className="mb-8 space-y-6">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-primary">
                    Select Purchase Mode
                  </span>
                  {purchaseMode === "wholesale" && (
                    <span className="text-[10px] font-medium text-accent bg-accent/10 px-2 py-0.5 rounded flex items-center gap-1 animate-pulse">
                      <CheckCircle2 className="h-3 w-3" /> Minimum {minWholesaleQty} units
                    </span>
                  )}
                </div>
                <div className="flex gap-4 p-1 bg-accent/5 rounded-lg border border-accent/10">
                  <button
                    onClick={() => {
                      setPurchaseMode("retail");
                    }}
                    className={`flex-1 rounded-md py-3 text-xs font-bold uppercase tracking-widest transition-all ${
                      purchaseMode === "retail"
                        ? "bg-accent text-accent-foreground shadow-lg"
                        : "hover:bg-accent/10 text-muted-foreground"
                    }`}
                  >
                    Retail
                  </button>
                  <button
                    onClick={() => {
                      setPurchaseMode("wholesale");
                      if (quantity < minWholesaleQty) setQuantity(minWholesaleQty);
                    }}
                    className={`flex-1 rounded-md py-3 text-xs font-bold uppercase tracking-widest transition-all ${
                      purchaseMode === "wholesale"
                        ? "bg-accent text-accent-foreground shadow-lg"
                        : "hover:bg-accent/10 text-muted-foreground"
                    }`}
                  >
                    Wholesale
                  </button>
                </div>
              </div>

              <div className="flex gap-2 sm:gap-4">
                <div className="flex h-14 items-center rounded-lg border border-border/50 bg-card/20 px-2 sm:px-4">
                  <button
                    onClick={() =>
                      setQuantity(
                        Math.max(purchaseMode === "wholesale" ? minWholesaleQty : 1, quantity - 1),
                      )
                    }
                    className="p-1 hover:text-accent disabled:opacity-30 sm:p-2"
                    disabled={quantity <= (purchaseMode === "wholesale" ? minWholesaleQty : 1)}
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-bold sm:w-12">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-1 hover:text-accent sm:p-2"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={() => {
                    startTransition(async () => {
                      try {
                        await addToCart({
                          data: {
                            productId: product.id,
                            mode: purchaseMode,
                            quantity,
                          },
                        });
                        toast.success(`Added ${quantity} units to cart`);
                        queryClient.invalidateQueries({ queryKey: ["cart"] });
                      } catch (error: unknown) {
                        toast.error(
                          error instanceof Error ? error.message : "Failed to add to cart",
                        );
                      }
                    });
                  }}
                  disabled={!isInStock || isAdding}
                  className="flex h-14 min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-accent px-3 font-serif text-base font-bold text-accent-foreground transition-all hover:bg-accent/90 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:grayscale disabled:scale-100 sm:gap-2 sm:px-8 sm:text-lg"
                >
                  <ShoppingCart className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                  {isAdding ? "Adding..." : "Add to Cart"}
                </button>

                <button
                  onClick={async () => {
                    try {
                      const result: unknown = await toggleWishlistFn({
                        data: { product_id: product.id },
                      });
                      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
                      const wasRemoved = isRecord(result) && result["added"] === false;
                      toast.success(wasRemoved ? "Removed from favorites" : "Added to favorites");
                    } catch {
                      toast.error("Please sign in to save favorites");
                    }
                  }}
                  className="flex h-14 w-14 items-center justify-center rounded-lg border border-border/50 bg-card/20 transition-all hover:border-accent/50 hover:text-accent"
                >
                  <Heart className="h-6 w-6" />
                </button>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="prose prose-invert max-w-none font-sans text-muted-foreground mb-12">
            <h3 className="text-primary font-serif text-xl mb-4">Description</h3>
            <p className="leading-relaxed">{product.description}</p>
          </div>

          {/* Service Promises */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-border/30 pt-8">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-6 w-6 text-accent shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary">
                  Authentic
                </p>
                <p className="text-[10px] text-muted-foreground">Guaranteed original spirits</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Truck className="h-6 w-6 text-accent shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary">
                  Fast Delivery
                </p>
                <p className="text-[10px] text-muted-foreground">Yangon-wide within 24h</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RotateCcw className="h-6 w-6 text-accent shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary">
                  Manual Verification
                </p>
                <p className="text-[10px] text-muted-foreground">Secure manual payment</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications & More Section */}
      <div className="mt-20 grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <section>
            <h2 className="font-serif text-3xl mb-8 border-b border-border/30 pb-4">
              Specifications
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4">
              {product.specifications?.map((spec) => (
                <div key={spec.id} className="flex justify-between border-b border-border/10 py-3">
                  <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    {spec.key}
                  </dt>
                  <dd className="text-sm font-medium">{spec.value}</dd>
                </div>
              ))}
              <div className="flex justify-between border-b border-border/10 py-3">
                <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Origin
                </dt>
                <dd className="text-sm font-medium">{product.origin}</dd>
              </div>
              <div className="flex justify-between border-b border-border/10 py-3">
                <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Size
                </dt>
                <dd className="text-sm font-medium">{size}</dd>
              </div>
              <div className="flex justify-between border-b border-border/10 py-3">
                <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  ABV
                </dt>
                <dd className="text-sm font-medium">{product.abv}%</dd>
              </div>
            </dl>
          </section>
        </div>

        <aside className="space-y-8">
          <div className="bg-accent/5 rounded-xl border border-accent/10 p-8">
            <h3 className="font-serif text-xl mb-6 text-accent">Purchase Information</h3>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li className="flex gap-3">
                <span className="text-accent">•</span>
                <span>Wholesale pricing requires a minimum order quantity.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-accent">•</span>
                <span>Payment is verified manually via KBZ Pay screenshot.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-accent">•</span>
                <span>Delivery times may vary depending on location in Yangon.</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Related Products */}
      {related && related.length > 0 && (
        <section className="mt-32">
          <div className="mb-12 text-center">
            <h2 className="font-serif text-4xl mb-4">You may also like</h2>
            <div className="h-[2px] w-20 bg-accent mx-auto" />
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {related.filter(isCatalogProduct).map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// Fixed import for Breadcrumb Link
import { Link } from "@tanstack/react-router";
