import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getPromotions } from "@/lib/content.functions";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Badge } from "@/components/ui/badge";
import { Tag } from "lucide-react";
import { isCatalogProduct } from "@/components/catalog/catalog-types";
import type { Database } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";

type PromotionRow = Database["public"]["Tables"]["promotions"]["Row"];
type PromotionPageEntry = Pick<
  PromotionRow,
  "id" | "title" | "description" | "code" | "discount_percent"
> & {
  promotion_products: { product: unknown }[];
  promotion_categories: unknown[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPromotionPageEntry(value: unknown): value is PromotionPageEntry {
  return (
    isRecord(value) &&
    typeof value["id"] === "string" &&
    typeof value["title"] === "string" &&
    ["description", "code"].every((key) => value[key] === null || typeof value[key] === "string") &&
    (value["discount_percent"] === null || typeof value["discount_percent"] === "number") &&
    Array.isArray(value["promotion_products"]) &&
    Array.isArray(value["promotion_categories"])
  );
}

async function fetchPromotions(): Promise<PromotionPageEntry[]> {
  const result: unknown = await getPromotions();
  return Array.isArray(result) ? result.filter(isPromotionPageEntry) : [];
}

export const Route = createFileRoute("/promotions")({
  head: () => ({
    meta: [
      { title: "Exclusive Offers & Promotions | UNITED 42" },
      {
        name: "description",
        content:
          "Explore exclusive limited-time offers on premium whiskies, wines, and spirits at UNITED 42. Wholesale and retail promotions for Myanmar.",
      },
      { property: "og:title", content: "Exclusive Offers | UNITED 42" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PromotionsPage,
});

function PromotionsPage() {
  const {
    data: promotions = [],
    error,
    isPending,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["promotions"],
    queryFn: fetchPromotions,
  });

  if (isPending) {
    return <div className="container mx-auto px-4 py-24 text-center">Loading promotions…</div>;
  }

  if (error) {
    return (
      <div className="container mx-auto flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-serif text-3xl text-primary">Promotions couldn’t be loaded</h1>
        <p className="text-muted-foreground">Please try again in a moment.</p>
        <Button onClick={() => void refetch()} disabled={isFetching}>
          {isFetching ? "Retrying…" : "Retry"}
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-24 md:py-32">
      <header className="max-w-3xl mx-auto text-center mb-20 space-y-6">
        <h1 className="font-serif text-5xl md:text-7xl text-primary italic">Exclusive Offers</h1>
        <p className="text-muted-foreground text-lg">
          Discover seasonal curated selections and limited-time opportunities from our master
          merchant portfolio.
        </p>
      </header>

      {promotions.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border/50 rounded-3xl">
          <p className="font-serif text-2xl text-muted-foreground italic">
            No active promotions right now
          </p>
          <p className="text-xs uppercase tracking-widest mt-4">
            Check back soon for seasonal offers
          </p>
        </div>
      ) : (
        <div className="space-y-32">
          {promotions.map((promo) => (
            <section key={promo.id} className="space-y-12">
              <div className="rounded-3xl border bg-primary/5 p-8 md:p-12">
                <div className="max-w-2xl space-y-4">
                  <Badge variant="outline" className="border-primary text-primary bg-primary/10">
                    Active Promotion
                  </Badge>
                  <h2 className="font-serif text-4xl md:text-6xl text-primary">{promo.title}</h2>
                  <p className="text-muted-foreground text-lg">{promo.description}</p>
                  {promo.discount_percent !== null && (
                    <p className="font-semibold">{promo.discount_percent}% off</p>
                  )}
                  {promo.code && <p className="text-sm">Use code: {promo.code}</p>}
                </div>
              </div>

              {promo.promotion_products && promo.promotion_products.length > 0 && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between border-b border-border/30 pb-4">
                    <h3 className="font-serif text-2xl">Included Products</h3>
                    <Link
                      to="/shop"
                      className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary hover:text-primary/80 transition-colors"
                    >
                      Shop products
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {promo.promotion_products
                      .flatMap((item) =>
                        isRecord(item) && isCatalogProduct(item["product"])
                          ? [item["product"]]
                          : [],
                      )
                      .map((product) => (
                        <ProductCard key={product.id} product={product} />
                      ))}
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
