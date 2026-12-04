import { createFileRoute } from "@tanstack/react-router";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "How do I pay for my order?",
    answer:
      "We currently accept KBZ Pay, Bank Transfers (KBZ, CB, AYA), and Cash on Delivery (COD) for certain orders. For KBZ Pay and Bank Transfers, you will need to upload a screenshot of your payment receipt in the order success page for manual verification.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "We aim for same-day or next-day delivery within Yangon for all orders placed before 2:00 PM. Our delivery team will contact you once your payment is verified and your order is out for delivery.",
  },
  {
    question: "What is the difference between Retail and Wholesale?",
    answer:
      "Retail prices apply to small quantity orders. Wholesale pricing is available when you meet the minimum wholesale quantity for a specific product. You can toggle between Retail and Wholesale modes on product pages to see the pricing tiers.",
  },
  {
    question: "Can I track my order status?",
    answer:
      "Yes, once you are logged in, you can view your order history and current status in your account dashboard. You will see when your payment is verified and when your order is out for delivery.",
  },
  {
    question: "Where do you deliver?",
    answer:
      "Currently, we focus on delivery within Yangon. We are working on expanding our reach to other major cities in Myanmar soon.",
  },
];

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ | Payment, Delivery & Wholesale — UNITED 42" },
      {
        name: "description",
        content:
          "Answers about KBZ Pay and bank transfer payments, Yangon delivery times, retail vs wholesale pricing, and order tracking at UNITED 42.",
      },
      { property: "og:title", content: "UNITED 42 FAQ — Payment, Delivery & Wholesale" },
      {
        property: "og:description",
        content:
          "How to pay with KBZ Pay, how fast we deliver in Yangon, and how wholesale pricing works.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://united42.shop/faq" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://united42.shop/faq" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }),
      },
    ],
  }),
  component: FAQPage,
});

function FAQPage() {
  return (
    <div className="min-h-screen bg-background pt-32 pb-20">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <h1 className="mb-12 font-serif text-5xl font-medium tracking-tight md:text-6xl">
          Frequently Asked Questions
        </h1>

        <div className="space-y-6">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border-border/40">
                <AccordionTrigger className="text-left text-lg font-medium hover:text-primary py-6 uppercase tracking-widest">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed text-base pb-6">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}
