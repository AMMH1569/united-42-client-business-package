import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our Story | UNITED 42 Premium Merchant" },
      {
        name: "description",
        content:
          "Discover the heritage of UNITED 42, Myanmar's leading merchant of premium international spirits and fine wines.",
      },
      { property: "og:title", content: "Our Story | UNITED 42" },
      {
        property: "og:description",
        content:
          "How UNITED 42 became Myanmar's trusted merchant of authenticated international spirits and fine wines.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://united42.shop/about" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://united42.shop/about" }],
  }),
  component: () => (
    <div className="container mx-auto px-4 py-32 max-w-4xl space-y-20">
      <section className="text-center space-y-8">
        <h1 className="font-serif text-5xl md:text-7xl text-primary">
          UNITED 42 — Premium International Liquor Merchant
        </h1>
        <p className="text-muted-foreground text-xl italic font-serif">
          Curators of Exceptional Spirits since 2024
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        <div className="aspect-square bg-accent/5 rounded-3xl border border-border/50 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1569529465841-dfecdab7503b?q=80&w=1974&auto=format&fit=crop"
            alt="Premium Cellar"
            className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="space-y-6">
          <h2 className="font-serif text-4xl">The Heritage of Quality</h2>
          <p className="text-muted-foreground leading-relaxed">
            UNITED 42 was founded on a simple principle: that the finest spirits in the world should
            be accessible to discerning palates in Myanmar. We started as a small boutique
            collection and have grown into the country's most trusted international merchant.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            Every bottle in our collection is authenticated, properly stored, and handled with the
            respect it deserves. From the highlands of Scotland to the vineyards of Bordeaux, we
            bring the world's best to your door.
          </p>
        </div>
      </section>
    </div>
  ),
});
