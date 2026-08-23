import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/wholesale")({
  head: () => ({
    meta: [
      { title: "Wholesale & Bulk Supply | UNITED 42 Myanmar" },
      { name: "description", content: "Premium wholesale beverage supply for bars, restaurants, and retailers in Myanmar. Volume pricing and scheduled delivery available." },
      { property: "og:title", content: "Wholesale & Bulk Supply | UNITED 42" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="container mx-auto px-4 py-32 text-center max-w-3xl space-y-8">
      <h1 className="font-serif text-5xl md:text-6xl text-primary">Wholesale Partnerships</h1>
      <p className="text-muted-foreground text-lg leading-relaxed">
        We provide professional beverage solutions for the hospitality and retail industries in Myanmar. 
        Gain access to exclusive volume pricing, dedicated account management, and reliable supply chains.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-12">
        <div className="p-6 border border-border/50 rounded-2xl bg-card/30">
          <h3 className="font-serif text-xl mb-2">Volume Pricing</h3>
          <p className="text-xs text-muted-foreground">Significant discounts for case-lot and bulk orders.</p>
        </div>
        <div className="p-6 border border-border/50 rounded-2xl bg-card/30">
          <h3 className="font-serif text-xl mb-2">Priority Delivery</h3>
          <p className="text-xs text-muted-foreground">Scheduled logistics tailored to your business operations.</p>
        </div>
        <div className="p-6 border border-border/50 rounded-2xl bg-card/30">
          <h3 className="font-serif text-xl mb-2">Expert Curation</h3>
          <p className="text-xs text-muted-foreground">Portfolio consulting and staff training for our partners.</p>
        </div>
      </div>
      <a 
        href="/contact" 
        className="inline-block rounded-full bg-accent px-12 py-4 font-serif text-xl font-bold text-accent-foreground transition-all hover:bg-accent/90"
      >
        Apply for Wholesale Account
      </a>
    </div>
  ),
});