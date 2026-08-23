import { createFileRoute } from "@tanstack/react-router";
import { settings } from "@/data/settings";

export const Route = createFileRoute("/wholesale")({
  component: WholesalePage,
});

function WholesalePage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-24 space-y-16">
      <div className="max-w-3xl mx-auto text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-serif font-bold">Partner with UNITED 42</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Unlock exclusive wholesale pricing, dedicated account management, and priority access to Myanmar's finest spirit collection. Perfect for bars, restaurants, hotels, and retail partners.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { title: "Volume Pricing", desc: "Unlock deeper discounts as you scale your order volume." },
          { title: "Priority Delivery", desc: "Swift, reliable shipping across all Yangon townships." },
          { title: "Account Management", desc: "A dedicated rep for your inventory needs and new arrivals." }
        ].map((feature, i) => (
          <div key={i} className="p-8 premium-card rounded-2xl space-y-4">
            <h3 className="text-lg font-serif font-bold">{feature.title}</h3>
            <p className="text-sm text-muted-foreground">{feature.desc}</p>
          </div>
        ))}
      </div>

      <div className="premium-card p-12 rounded-3xl grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="text-3xl font-serif font-bold">Apply for an Account</h2>
          <p className="text-sm text-muted-foreground">Ready to elevate your beverage program? Please reach out to our wholesale team to start your application.</p>
          <div className="space-y-4 pt-4">
            <p className="text-sm font-bold flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">@</span>
              wholesale@united42.mm
            </p>
            <p className="text-sm font-bold flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">☎</span>
              +95 9 123 456 789
            </p>
          </div>
        </div>
        <div className="bg-primary/5 rounded-2xl p-8 border border-primary/10 space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Pro Tip</p>
          <p className="text-sm">Our threshold for wholesale pricing starts at 24+ bottles per order. You can see tiered pricing directly on our product detail pages.</p>
        </div>
      </div>
    </div>
  );
}
