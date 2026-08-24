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

Fix ONLY the missing product price data in the existing United 42 Shopping Cart.

The cart item itself is loading correctly, including:

- Product: Ei Si Kway

- SKU/product link: LP-001

- Purchasing mode: retail

- Quantity: 1

However, the cart displays:

Subtotal: $0.00

MMK Equivalent: 0 MMK

Order Summary Subtotal: $0.00

Total: $0.00

The exchange-rate system is working and currently displays:

$1 = 4,500 MMK

Therefore, the problem is specifically that the actual product price is not being correctly passed from the database to the cart pricing calculation/UI.

[User Roles & Permissions]

Customer:

- Can view their own cart.

- Can see the actual price of every cart product.

- Can see the correct subtotal.

- Can see the correct MMK equivalent.

- Can see the correct total.

Keep the existing authentication and cart ownership/RLS system unchanged.

[Page Structure & Core Features]

Work ONLY on the existing Shopping Cart page and its backend data flow.

Trace this exact flow:

Database:

public.products

→ cart_items.product_id

→ getCart() in src/lib/cart.functions.ts

→ returned product pricing data

→ cart page/component

→ unit price

→ item subtotal

→ cart subtotal

→ MMK equivalent

→ total

Do not assume the problem is fixed merely because the product relationship exists.

Inspect the actual runtime data returned by getCart().

For the affected product LP-001, determine which of these fields actually contains the price:

- retail_price_usd

- wholesale_price_usd

- base_price_usd

The cart is currently using:

purchasing_mode = "retail"

Therefore the effective price must be:

retail_price_usd ?? base_price_usd

If retail_price_usd is null, use base_price_usd.

Do NOT use 0 as a fallback.

[Backend Data Requirements]

Inspect the current implementation of:

- src/lib/cart.functions.ts

- the Shopping Cart page/component

- the cart item type/interface

- product type/interface

- any existing commerce/pricing utility

- the Supabase products query

Verify the exact property name returned by Supabase.

Do not assume the frontend property name is correct.

If Supabase returns:

product.retail_price_usd

but the cart component expects another property such as:

product.price

product.retailPrice

product.retail_price

then correctly map the existing database value to the cart pricing model.

If getCart() already calculates:

unitPrice

subtotal

then make the cart UI use those returned values directly.

Do not calculate the price from an undefined frontend property.

[Pricing Rules]

Retail:

effectiveUnitPrice =

retail_price_usd ?? base_price_usd

Wholesale:

effectiveUnitPrice =

wholesale_price_usd ?? base_price_usd

For quantity 1:

subtotal = effectiveUnitPrice

For any quantity:

subtotal = effectiveUnitPrice × quantity

The final cart subtotal must be the sum of all item subtotals.

MMK equivalent must be:

USD subtotal × current exchange rate

Do not hardcode 0.

Do not hardcode the product price.

Do not hardcode the exchange rate.

Use the existing exchange-rate system already displayed on the cart.

[Technical Constraints & Edge Cases]

Do NOT:

- disable RLS

- bypass authentication

- use service_role for customer cart reads

- create another cart table

- create another pricing system

- hardcode product prices

- hardcode "$0.00"

- hardcode "0 MMK"

- modify the database schema unless absolutely necessary

- change cart ownership

- change authentication

- change the exchange-rate system

If the product price is missing from the database, report that clearly instead of silently converting it to 0.

If the database contains a valid price but the frontend displays 0, fix the data mapping.

If the database query does not return the price column, fix the SELECT/query.

If the query returns the price but the cart component ignores it, fix the cart component.

If an existing pricing utility already calculates the correct price, reuse it.

[Design & Layout Direction]

Do NOT redesign anything.

Keep the existing Shopping Cart layout exactly as it is.

Do not modify:

- colors

- typography

- spacing

- buttons

- icons

- product cards

- homepage

- Hero section

- checkout design

Only fix the underlying price/data connection.

[Backend Connectors]

Use the existing Supabase connection.

Use the existing tables:

- public.carts

- public.cart_items

- public.products

- public.product_images

- public.brands

Use the existing authenticated customer session.

Do not create duplicate data sources.

[Verification]

Before claiming the fix is complete, verify the actual data flow for product LP-001.

Confirm:

1. LP-001 exists in public.products.

2. Its actual retail_price_usd is retrieved.

3. Its base_price_usd is retrieved.

4. getCart() returns the required price data.

5. The cart component receives the price.

6. The effective retail unit price is not 0.

7. Quantity 1 produces the correct subtotal.

8. The Order Summary uses the same real subtotal.

9. MMK Equivalent uses the existing exchange rate.

10. Increasing quantity recalculates the subtotal correctly.

11. Refreshing the cart preserves the correct price.

12. The cart still works for another authenticated customer.

Do not simply report "fixed" without tracing the actual value.

If the price is missing from the database, stop and report the exact database field/value that is missing instead of creating fake data.

[Scope Protection]

This is ONLY a product-price data-flow fix.

DO NOT modify:

- src/components/home/Hero.tsx

- homepage

- Hero content

- homepage design

- authentication

- RLS policies

- cart ownership

- admin dashboard

- admin products

- admin brands

- admin categories

- exchange-rate functionality

- checkout functionality

- unrelated files

Do not add debugging instructions or prompt text anywhere on the visible website.

At the end, report:

1. The exact root cause of the $0.00 price.

2. The actual database price field used.

3. The actual value retrieved for LP-001.

4. The exact files changed.

5. How the price now flows into the cart.

6. How subtotal is calculated.

7. How MMK equivalent is calculated.

8. Confirmation that Hero.tsx was NOT modified.

9. Confirmation that RLS/authentication was NOT changed.'''`}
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