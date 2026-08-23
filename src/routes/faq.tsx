import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/faq')({
  component: FAQPage,
  head: () => ({
    title: 'FAQ | UNITED 42',
    meta: [
      { name: 'description', content: 'Answers to common questions about UNITED 42 delivery, authenticity, payments, and wholesale.' },
      { property: 'og:title', content: 'FAQ | UNITED 42' },
      { property: 'og:type', content: 'website' },
    ],
  }),
});

function FAQPage() {
  const faqs = [
    {
      q: "Is delivery free?",
      a: "Yes, we offer free standard delivery for all orders within Yangon. Wholesale orders may qualify for priority shipping."
    },
    {
      q: "Are the products authentic?",
      a: "Absolutely. We only source products through official brand representatives and verified international distributors. Each bottle is guaranteed authentic."
    },
    {
      q: "What payment methods do you accept?",
      a: "We accept KBZPay, CB Bank transfers, AYA Bank transfers, and Cash on Delivery (COD) for orders under 500,000 MMK."
    },
    {
      q: "How does wholesale pricing work?",
      a: "Our wholesale pricing is automatically applied when you add 24 or more units of a single product to your cart. No special account is required to see these rates."
    },
    {
      q: "Do you deliver outside of Yangon?",
      a: "Currently, we offer door-to-door delivery within Yangon. For other cities, please contact our support team to arrange bus-station delivery."
    }
  ];

  return (
    <div className="container py-20 max-w-3xl">
      <h1 className="text-5xl font-serif mb-4 text-center">Frequently Asked Questions</h1>
      <p className="text-muted-foreground text-center mb-16">Everything you need to know about our service and products.</p>
      
      <div className="space-y-6">
        {faqs.map((faq, i) => (
          <div key={i} className="p-8 rounded-2xl bg-surface border border-border">
            <h3 className="text-xl font-serif mb-4">{faq.q}</h3>
            <p className="text-muted-foreground leading-relaxed">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
