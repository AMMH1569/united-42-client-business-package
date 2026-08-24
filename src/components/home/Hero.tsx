import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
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
{`'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''

[Project Overview]

Fix ONLY the Customer Information form on the existing checkout flow of the United 42 e-commerce application.

The Shopping Cart is now working correctly and real product pricing is displayed correctly.

Current cart data is working:

- Subtotal: $300.00

- Exchange Rate: $1 = 4,500 MMK

- MMK Equivalent: 1,350,000 MMK

- Total: $300.00

However, on the checkout/customer-information step, the following input fields cannot be typed into or do not accept user input:

- Full Name

- Phone Number

The customer must be able to enter and edit their information normally.

[User Roles & Permissions]

Customer:

- Can enter their own Full Name.

- Can enter their own Phone Number.

- Can edit both fields before continuing to Delivery.

- Can continue to the Delivery step only after the required information is valid.

Do not change customer authentication or cart ownership/RLS.

[Page Structure & Core Features]

Work ONLY on the existing Customer Information section.

Required fields:

1. Full Name

2. Phone Number

Both fields must:

- Render as normal editable inputs.

- Accept keyboard typing.

- Update React/component state correctly on every change.

- Preserve the entered value while navigating between checkout steps when appropriate.

- Display validation errors only when the value is actually invalid.

- Allow the customer to correct an invalid value.

- Allow the \"Continue to Delivery\" button to proceed when valid.

Inspect the existing form implementation rather than replacing the entire checkout page.

Determine why the inputs are currently non-editable.

Possible causes to inspect include:

- readOnly being incorrectly applied

- disabled being incorrectly applied

- incorrect controlled-input state

- missing onChange handlers

- incorrect form state initialization

- state being overwritten on every render

- incorrect field names

- validation logic preventing state updates

- parent component re-render resetting the form values

- an overlay or pointer-event issue preventing interaction

- incorrect form library registration

- incorrect defaultValue/value usage

Fix the actual root cause.

[Technical Constraints & Edge Cases]

Do NOT:

- disable the inputs

- make the inputs readOnly

- hardcode customer information

- automatically replace typed values

- modify the cart pricing system

- modify the exchange-rate system

- modify cart RLS

- modify authentication

- create a new checkout system

The Full Name field must accept normal text input.

The Phone Number field must accept normal phone-number input appropriate for the existing application's Myanmar customer flow.

Do not over-restrict the phone number input in a way that prevents legitimate Myanmar phone numbers.

Existing validation should be preserved unless it is the reason the fields cannot be edited.

The Continue to Delivery action must use the values currently entered by the customer.

[Backend Connectors]

Preserve the existing Supabase integration and checkout architecture.

Do not create new database tables.

Do not modify:

- public.carts

- public.cart_items

- public.products

- cart RLS policies

- authentication

Only connect the existing Customer Information form correctly to its existing checkout state/logic.

[Design & Layout Direction]

Do NOT redesign the checkout page.

Keep the existing:

- layout

- styling

- colors

- typography

- spacing

- icons

- buttons

- responsive behavior

Only make the Customer Information inputs functional.

[Verification]

Before claiming the fix is complete, test the actual UI behavior:

1. Open the checkout page.

2. Click inside Full Name.

3. Type a full name.

4. Confirm every character appears in the input.

5. Click Phone Number.

6. Type a Myanmar phone number.

7. Confirm every character appears in the input.

8. Delete characters.

9. Re-enter characters.

10. Confirm the values are not reset while typing.

11. Confirm validation does not prevent normal typing.

12. Click Continue to Delivery.

13. Confirm the entered Full Name and Phone Number are passed to the next checkout step.

14. Return to the previous step if the existing checkout supports this.

15. Confirm the entered information is preserved appropriately.

Do not claim the fix is complete unless the fields can actually be clicked and typed into.

[Scope Protection]

This is ONLY a Customer Information form interaction fix.

DO NOT modify:

- src/components/home/Hero.tsx

- homepage

- Hero content

- Shopping Cart pricing

- cart totals

- exchange rates

- cart RLS

- cart authentication

- admin dashboard

- admin products

- admin brands

- admin categories

- unrelated checkout features

- unrelated database tables

Do not add debugging instructions, prompts, or technical text anywhere on the visible website.

At the end, report:

1. The exact root cause of the non-editable inputs.

2. The exact file(s) changed.

3. How Full Name input state is now handled.

4. How Phone Number input state is now handled.

5. Confirmation that both fields accept typing.

6. Confirmation that Continue to Delivery receives the entered values.

7. Confirmation that the cart pricing system was not modified.

8. Confirmation that Hero.tsx was not modified.'''`}}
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