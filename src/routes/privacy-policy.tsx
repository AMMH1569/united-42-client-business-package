import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy-policy")({
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background pt-32 pb-20">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <h1 className="mb-12 font-serif text-5xl font-medium tracking-tight md:text-6xl">
          Privacy Policy
        </h1>

        <div className="prose prose-invert prose-stone max-w-none">
          <p className="text-muted-foreground text-lg mb-8 italic">Last updated: August 24, 2026</p>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4 uppercase tracking-widest">
              1. Information We Collect
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              At UNITED 42, we collect information you provide directly to us when you create an
              account, make a purchase, or communicate with our support team. This may include your
              name, email address, phone number, delivery address, and payment information.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4 uppercase tracking-widest">
              2. How We Use Your Information
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              We use the information we collect to process your orders, provide customer support,
              and improve our services. We may also use your contact information to send you updates
              about your orders and promotional offers related to UNITED 42.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4 uppercase tracking-widest">
              3. Manual Payment Verification
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Our manual verification process for KBZ Pay and bank transfers requires customers to
              upload screenshots of transaction receipts. These images are stored securely and used
              only for the purpose of validating your payment and processing your order.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4 uppercase tracking-widest">
              4. Data Security
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              We implement industry-standard security measures to protect your personal information
              from unauthorized access, disclosure, or destruction. Your account information is
              protected by secure authentication protocols.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
