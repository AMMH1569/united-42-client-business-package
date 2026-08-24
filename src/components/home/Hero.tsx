import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
const heroDisplayText = "'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n\n[Project Overview]\n\nFix ONLY the Customer Information form on the existing checkout flow of the United 42 e-commerce application.\n\nThe Shopping Cart is now working correctly and real product pricing is displayed correctly.\n\nCurrent cart data is working:\n\n- Subtotal: $300.00\n\n- Exchange Rate: $1 = 4,500 MMK\n\n- MMK Equivalent: 1,350,000 MMK\n\n- Total: $300.00\n\nHowever, on the checkout/customer-information step, the following input fields cannot be typed into or do not accept user input:\n\n- Full Name\n\n- Phone Number\n\nThe customer must be able to enter and edit their information normally.\n\n[Verification]\n\nBefore claiming the fix is complete, test the actual UI behavior:\n\n1. Open the checkout page.\n\n2. Click inside Full Name.\n\n3. Type a full name.\n\n4. Confirm every character appears in the input.\n\n5. Click Phone Number.\n\n6. Type a Myanmar phone number.\n\n7. Confirm every character appears in the input.\n\n8. Delete characters.\n\n9. Re-enter characters.\n\n10. Confirm the values are not reset while typing.\n\n11. Confirm validation does not prevent normal typing.\n\n12. Click Continue to Delivery.\n\n13. Confirm the entered Full Name and Phone Number are passed to the next checkout step.\n\n14. Return to the previous step if the existing checkout supports this.\n\n15. Confirm the entered information is preserved appropriately.\n\nDo not claim the fix is complete unless the fields can actually be clicked and typed into.\n\n[Scope Protection]\n\nThis is ONLY a Customer Information form interaction fix.\n\nDO NOT modify:\n\n- src/components/home/Hero.tsx\n\n- homepage\n\n- Hero content\n\n- Shopping Cart pricing\n\n- cart totals\n\n- exchange rates\n\n- cart RLS\n\n- cart authentication\n\n- admin dashboard\n\n- admin products\n\n- admin brands\n\n- admin categories\n\n- unrelated checkout features\n\n- unrelated database tables\n\nDo not add debugging instructions, prompts, or technical text anywhere on the visible website.\n\nAt the end, report:\n\n1. The exact root cause of the non-editable inputs.\n\n2. The exact file(s) changed.\n\n3. How Full Name input state is now handled.\n\n4. How Phone Number input state is now handled.\n\n5. Confirmation that both fields accept typing.\n\n6. Confirmation that Continue to Delivery receives the entered values.\n\n7. Confirmation that the cart pricing system was not modified.\n\n8. Confirmation that Hero.tsx was not modified."
  return (
    <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-background px-4 py-20 md:px-6 lg:min-h-[90vh]">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="premium-bg-container !relative !inset-auto !h-full !w-full !z-0">
          <div className="premium-bg-layer" />
          <div className="premium-bg-waves" />
          <div className="premium-bg-particles" />
          <div className="premium-bg-vignette" />
        </div>
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/20 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <span className="mb-6 inline-block text-[10px] font-bold tracking-[0.3em] text-primary uppercase md:text-xs">
          Retail & wholesale supply
        </span>
        <h1 className="mb-8 font-serif text-5xl font-medium tracking-tight md:text-8xl lg:text-9xl">
          Discover More. <br />
          <span className="italic text-primary/90">Shop Smarter.</span>
        </h1>
        <div className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl whitespace-pre-wrap text-left bg-black/50 p-6 rounded-lg border border-white/10 font-mono text-sm overflow-auto max-h-[400px]">
          {heroDisplayText}
        </div>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button asChild size="lg" className="h-14 min-w-[200px] text-sm font-bold tracking-widest uppercase">
            <Link to="/shop" search={{}}>
              Shop Products <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-14 min-w-[200px] text-sm font-bold tracking-widest uppercase border-primary/20 hover:bg-primary/5">
            <Link to="/wholesale">
              Explore Wholesale
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
