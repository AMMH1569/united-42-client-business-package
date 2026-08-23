import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/terms')({
  component: TermsPage,
  head: () => ({
    title: 'Terms of Service | UNITED 42',
    meta: [
      { name: 'description', content: 'The terms and conditions for using UNITED 42 storefront and services.' },
      { property: 'og:title', content: 'Terms of Service | UNITED 42' },
      { property: 'og:type', content: 'website' },
    ],
  }),
});

function TermsPage() {
  return (
    <div className="container py-20 max-w-3xl">
      <h1 className="text-4xl font-serif mb-8">Terms of Service</h1>
      <div className="prose prose-invert text-muted-foreground space-y-6">
        <p>Last updated: June 2024</p>
        <h3 className="text-xl font-serif text-foreground">1. Age Requirement</h3>
        <p>
          By using this site, you represent that you are at least 18 years of age or the 
          legal age for purchasing alcoholic beverages in your jurisdiction.
        </p>
        <h3 className="text-xl font-serif text-foreground">2. Orders and Pricing</h3>
        <p>
          All orders are subject to availability. We reserve the right to cancel orders 
          due to pricing errors or stock discrepancies.
        </p>
        <h3 className="text-xl font-serif text-foreground">3. Delivery</h3>
        <p>
          Risk of loss and title for products pass to you upon delivery to the carrier 
          or provided address.
        </p>
      </div>
    </div>
  );
}
