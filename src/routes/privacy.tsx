import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-24 space-y-12 max-w-4xl">
      <h1 className="text-4xl font-serif font-bold italic">Privacy Manifesto</h1>
      <div className="premium-card p-12 rounded-3xl space-y-10 prose prose-invert">
        <section className="space-y-4">
          <h2 className="text-xl font-bold uppercase tracking-widest text-primary">Data Sovereignty</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your privacy is paramount. We only collect essential information required to fulfill your orders and improve your shopping experience.
          </p>
        </section>
        <section className="space-y-4">
          <h2 className="text-xl font-bold uppercase tracking-widest text-primary">Guest Information</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Guest checkout data is stored locally in your browser for convenience and is only transmitted to our servers for order processing.
          </p>
        </section>
        <section className="space-y-4">
          <h2 className="text-xl font-bold uppercase tracking-widest text-primary">Security</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            We implement industry-standard security measures to protect your data from unauthorized access or disclosure.
          </p>
        </section>
      </div>
    </div>
  );
}
