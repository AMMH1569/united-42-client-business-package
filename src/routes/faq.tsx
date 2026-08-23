import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/faq")({
  component: FAQPage,
});

function FAQPage() {
  const faqs = [
    { q: "What is your delivery radius?", a: "We currently offer express delivery within all townships of Yangon. For outer regions, please contact our concierge for specialized logistics." },
    { q: "Do you offer wholesale pricing?", a: "Yes, wholesale pricing is automatically applied for orders of 24+ bottles. Businesses can also apply for a dedicated wholesale account." },
    { q: "Are your spirits authentic?", a: "Every bottle is sourced directly from brand owners or authorized international distributors. We guarantee 100% authenticity on our entire collection." },
    { q: "What payment methods do you accept?", a: "We accept all major local bank transfers (KBZ, AYA, CB), KBZPay, and Cash on Delivery within Yangon." }
  ];

  return (
    <div className="container mx-auto px-4 py-12 md:py-24 space-y-16">
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-serif font-bold italic">Frequently Asked</h1>
        <p className="text-muted-foreground">Common inquiries regarding our collection and services.</p>
      </div>

      <div className="max-w-3xl mx-auto space-y-4">
        {faqs.map((faq, i) => (
          <div key={i} className="premium-card p-8 rounded-2xl border border-white/5 hover:border-white/10 transition-colors space-y-4">
            <h3 className="text-lg font-serif font-bold">{faq.q}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
