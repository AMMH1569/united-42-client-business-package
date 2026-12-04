import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/terms-of-service")({
  component: TermsOfServicePage,
});

function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-background pt-32 pb-20">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <h1 className="mb-12 font-serif text-5xl font-medium tracking-tight md:text-6xl">
          Terms of Service
        </h1>

        <div className="prose prose-invert prose-stone max-w-none">
          <p className="text-muted-foreground text-lg mb-8 italic">Last updated: August 24, 2026</p>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4 uppercase tracking-widest">
              1. Acceptance of Terms
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              By accessing and using UNITED 42, you agree to be bound by these Terms of Service and
              all applicable laws and regulations in Myanmar.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4 uppercase tracking-widest">
              2. Age Requirement
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              You must be of legal drinking age in Myanmar to purchase alcoholic beverages from
              UNITED 42. By placing an order, you represent that you meet the minimum age
              requirement.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4 uppercase tracking-widest">
              3. Order Fulfillment
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              All orders are subject to stock availability and manual payment verification. We
              reserve the right to refuse service or cancel orders at our discretion.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4 uppercase tracking-widest">
              4. Retail and Wholesale
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Wholesale pricing is subject to minimum quantity requirements as specified on each
              product page. Our pricing tiers are transparent and apply based on the volume of your
              purchase.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4 uppercase tracking-widest">
              5. Delivery
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              We currently offer delivery services within Yangon. Delivery times are estimates and
              may vary based on weather, traffic, and other external factors.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
