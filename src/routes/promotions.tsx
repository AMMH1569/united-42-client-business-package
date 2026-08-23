import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard } from "@/components/catalog/ProductCard";

const getPromotions = createServerFn({ method: "GET" }).handler(async () => {
  const { data: promotions } = await supabase
    .from("promotions")
    .select("*")
    .eq("active", true)
    .gte("expires_at", new Date().toISOString());
  
  return promotions || [];
});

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
        <h1 className="font-serif text-5xl md:text-7xl text-primary italic">Exclusive Collections</h1>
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
              <div className="flex flex-col md:flex-row justify-between items-end border-b border-border/30 pb-8 gap-6">
                <div className="space-y-2">
                  <h2 className="font-serif text-4xl text-primary">{promo.title}</h2>
                  <p className="text-muted-foreground max-w-xl">{promo.description}</p>
                </div>
                {promo.expires_at && (
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent block mb-2">Offer Valid Until</span>
                    <span className="font-serif text-xl">{new Date(promo.expires_at).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
              <div className="text-center py-10 bg-accent/5 rounded-3xl">
                <p className="italic text-muted-foreground">Curated selections for {promo.title} will appear here.</p>
                {promo.link_url && (
                  <a href={promo.link_url} className="mt-4 inline-block text-accent hover:underline uppercase tracking-widest text-xs font-bold">
                    View Collection
                  </a>
                )}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}