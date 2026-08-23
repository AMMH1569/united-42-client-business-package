import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { getProductBySlug } from "@/lib/catalog.functions";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ShoppingCart, Heart, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params, context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["product", params.slug],
      queryFn: () => getProductBySlug({ data: params.slug }),
    });
  },
  component: ProductDetail,
});

function ProductDetail() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery({
    queryKey: ["product", slug],
    queryFn: () => getProductBySlug({ data: slug }),
  });

  const { product, related } = data;
  const [quantity, setQuantity] = useState(1);
  const [purchaseMode, setPurchaseMode] = useState<"retail" | "wholesale">("retail");

  // Map database fields to display names
  const price = product.retail_price_usd || product.base_price_usd;
  const wholesalePrice = product.wholesale_price_usd;
  const size = product.volume_ml ? `${product.volume_ml}ml` : product.size;
  const isInStock = product.in_stock !== false && (product.inventory_count === null || product.inventory_count > 0);

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      {/* Breadcrumb */}
      <nav className="mb-8 flex text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
        <Link to="/" className="hover:text-accent transition-colors">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/shop" className="hover:text-accent transition-colors">Shop</Link>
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
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-primary leading-tight">{product.name}</h1>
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
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Retail Price</span>
                <p className="font-serif text-3xl font-bold text-accent">${price}</p>
              </div>
              {wholesalePrice && (
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Wholesale Price</span>
                  <p className="text-xl font-medium text-muted-foreground">${wholesalePrice}</p>
                </div>
              )}
            </div>
            <div className="mt-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Stock Status: <span className={isInStock ? "text-emerald-500" : "text-destructive"}>
                {isInStock ? "IN STOCK" : "OUT OF STOCK"}
              </span>
            </div>
          </div>

          {/* Purchase Controls */}
          <div className="mb-8 space-y-6">
            <div className="flex gap-4 p-1 bg-accent/5 rounded-lg border border-accent/10">
              <button 
                onClick={() => setPurchaseMode("retail")}
                className={`flex-1 rounded-md py-3 text-xs font-bold uppercase tracking-widest transition-all ${
                  purchaseMode === "retail" ? "bg-accent text-accent-foreground shadow-lg" : "hover:bg-accent/10"
                }`}
              >
                Retail
              </button>
              <button 
                onClick={() => setPurchaseMode("wholesale")}
                className={`flex-1 rounded-md py-3 text-xs font-bold uppercase tracking-widest transition-all ${
                  purchaseMode === "wholesale" ? "bg-accent text-accent-foreground shadow-lg" : "hover:bg-accent/10"
                }`}
              >
                Wholesale
              </button>
            </div>

            <div className="flex gap-4">
              <div className="flex h-14 items-center rounded-lg border border-border/50 bg-card/20 px-4">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2 hover:text-accent">-</button>
                <span className="w-12 text-center font-bold">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="p-2 hover:text-accent">+</button>
              </div>
              <button className="flex h-14 flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-8 font-serif text-lg font-bold text-accent-foreground transition-all hover:bg-accent/90 hover:scale-[1.02] active:scale-[0.98]">
                <ShoppingCart className="h-5 w-5" />
                Add to Cart
              </button>
              <button className="flex h-14 w-14 items-center justify-center rounded-lg border border-border/50 bg-card/20 transition-all hover:border-accent/50 hover:text-accent">
                <Heart className="h-6 w-6" />
              </button>
            </div>
          </div>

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
                <p className="text-xs font-bold uppercase tracking-widest text-primary">Authentic</p>
                <p className="text-[10px] text-muted-foreground">Guaranteed original spirits</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Truck className="h-6 w-6 text-accent shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary">Fast Delivery</p>
                <p className="text-[10px] text-muted-foreground">Yangon-wide within 24h</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RotateCcw className="h-6 w-6 text-accent shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary">Manual Verification</p>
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
            <h2 className="font-serif text-3xl mb-8 border-b border-border/30 pb-4">Specifications</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4">
              {product.specifications?.map((spec: any) => (
                <div key={spec.id} className="flex justify-between border-b border-border/10 py-3">
                  <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{spec.key}</dt>
                  <dd className="text-sm font-medium">{spec.value}</dd>
                </div>
              ))}
              <div className="flex justify-between border-b border-border/10 py-3">
                <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Origin</dt>
                <dd className="text-sm font-medium">{product.origin}</dd>
              </div>
              <div className="flex justify-between border-b border-border/10 py-3">
                <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Size</dt>
                <dd className="text-sm font-medium">{size}</dd>
              </div>
              <div className="flex justify-between border-b border-border/10 py-3">
                <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">ABV</dt>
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
            {related.map((prod: any) => (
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
