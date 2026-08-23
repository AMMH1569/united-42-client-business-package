import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/privacy')({
  component: PrivacyPage,
  head: () => ({
    title: 'Privacy Policy | UNITED 42',
    meta: [
      { name: 'description', content: 'Understand how UNITED 42 protects your privacy and manages your personal information.' },
      { property: 'og:title', content: 'Privacy Policy | UNITED 42' },
      { property: 'og:type', content: 'website' },
    ],
  }),
});

function PrivacyPage() {
  return (
    <div className="container py-20 max-w-3xl">
      <h1 className="text-4xl font-serif mb-8">Privacy Policy</h1>
      <div className="prose prose-invert text-muted-foreground space-y-6">
        <p>Last updated: June 2024</p>
        <p>
          At UNITED 42, we take your privacy seriously. This policy describes how we collect, 
          use, and protect your personal information when you use our storefront.
        </p>
        <h3 className="text-xl font-serif text-foreground">1. Information Collection</h3>
        <p>
          We collect information you provide directly to us when placing an order, including 
          name, phone number, email address, and delivery address.
        </p>
        <h3 className="text-xl font-serif text-foreground">2. Use of Information</h3>
        <p>
          Your information is used solely to process orders, arrange deliveries, and provide 
          customer support. We do not sell your data to third parties.
        </p>
        <h3 className="text-xl font-serif text-foreground">3. Local Storage</h3>
        <p>
          Our application uses your browser's local storage to save your cart, favorites, 
          and order history. This data remains on your device.
        </p>
      </div>
    </div>
  );
}
