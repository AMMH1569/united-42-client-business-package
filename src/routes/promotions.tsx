import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getPromotions } from "@/lib/content.functions";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Badge } from "@/components/ui/badge";
import { Calendar, Tag, ArrowRight } from "lucide-react";
import { optimizedImage } from "@/lib/image";

export const Route = createFileRoute("/promotions")({
  head: () => ({
    meta: [
      { title: "Exclusive Offers & Promotions | UNITED 42" },
      { name: "description", content: "Explore exclusive limited-time offers on premium whiskies, wines, and spirits at UNITED 42. Wholesale and retail promotions for Myanmar." },
      { property: "og:title", content: "Exclusive Offers | UNITED 42" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["promotions"],
      queryFn: () => getPromotions(),
    });
  },
  component: PromotionsPage,
});

function PromotionsPage() {
  const { data: promotions } = useSuspenseQuery({
    queryKey: ["promotions"],
    queryFn: () => getPromotions(),
  });

  return (
    <div className="container mx-auto px-4 py-24 md:py-32">
      <header className="max-w-3xl mx-auto text-center mb-20 space-y-6">
        <h1 className="font-serif text-5xl md:text-7xl text-primary italic">Exclusive Offers</h1>
        <p className="text-muted-foreground text-lg">
          Discover seasonal curated selections and limited-time opportunities from our master merchant portfolio.
        </p>
      </header>

      {promotions.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border/50 rounded-3xl">
          <p className="font-serif text-2xl text-muted-foreground italic">No active promotions at this time.</p>
          <p className="text-xs uppercase tracking-widest mt-4">Check back soon for seasonal offers</p>
        </div>
      ) : (
        <div className="space-y-32">
          {promotions.map((promo: any) => (
            <section key={promo.id} className="space-y-12">
              <div className="relative group overflow-hidden rounded-3xl aspect-21/9 bg-muted">
                {promo.image_url ? (
                  <img 
                    src={optimizedImage(promo.image_url, 800)} 
                    alt={promo.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
              decoding="async"
            />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary/5">
                    <Tag className="w-20 h-20 text-primary/10" />
                  </div>
                )}
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8 md:p-12">
                  <div className="max-w-2xl space-y-4">
                    <Badge variant="outline" className="border-primary text-primary bg-primary/10">
                      Limited Time Offer
                    </Badge>
                    <h2 className="font-serif text-4xl md:text-6xl text-white">{promo.title}</h2>
                    <p className="text-gray-300 text-lg line-clamp-2">{promo.description}</p>
                    <div className="flex items-center gap-6 text-sm text-gray-400">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>Valid until {new Date(promo.expires_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {promo.promotion_products && promo.promotion_products.length > 0 && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between border-b border-border/30 pb-4">
                    <h3 className="font-serif text-2xl">Included Products</h3>
                    {promo.link_url && (
                      <Link 
                        to={promo.link_url} 
                        className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary hover:text-primary/80 transition-colors"
                      >
                        View Collection <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {promo.promotion_products.map((item: any) => (
                      <ProductCard key={item.product.id} product={item.product} />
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
