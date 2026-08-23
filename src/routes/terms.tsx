import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
});

function TermsPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-24 space-y-12 max-w-4xl">
      <h1 className="text-4xl font-serif font-bold italic">Terms of Service</h1>
      <div className="premium-card p-12 rounded-3xl space-y-10 prose prose-invert">
        <section className="space-y-4">
          <h2 className="text-xl font-bold uppercase tracking-widest text-primary">1. Age Requirement</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            By accessing UNITED 42, you confirm that you are of legal drinking age in Myanmar (18+). We reserve the right to verify age upon delivery.
          </p>
        </section>
        <section className="space-y-4">
          <h2 className="text-xl font-bold uppercase tracking-widest text-primary">2. Orders & Verification</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            All orders are subject to manual verification. A member of our team may contact you to confirm details before dispatching.
          </p>
        </section>
        <section className="space-y-4">
          <h2 className="text-xl font-bold uppercase tracking-widest text-primary">3. Delivery Policy</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Delivery times are estimates and may vary based on township and availability. Express delivery is usually fulfilled within 24 hours.
          </p>
        </section>
      </div>
    </div>
  );
}
