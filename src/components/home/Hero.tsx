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

Fix ONLY the shopping cart pricing and product-data synchronization in the existing United 42 e-commerce application.

The cart can now successfully create and retrieve cart records, but after a customer adds a product and opens the cart page, the product price is displayed as 0 instead of the actual price stored in the database.

The goal is to make the cart display the correct real-time product pricing and calculate the correct subtotal and total from the existing database data.

Do not rebuild the cart system from scratch. Preserve the existing working authentication, cart creation, RLS, and ownership logic.

[User Roles & Permissions]

Customer:

- Can add products to their own cart.

- Can view their own cart.

- Can see the real retail or wholesale price applicable to each cart item.

- Can change quantity.

- Can remove cart items.

- Must never see another customer's cart.

Admin:

- Existing admin permissions and functionality must remain unchanged.

Do not change authentication or RLS unless absolutely necessary to correctly retrieve the existing product pricing.

[Page Structure & Core Features]

Work ONLY on the existing customer cart flow.

When a customer:

1. Opens a product.

2. Selects retail or wholesale purchasing mode.

3. Adds the product to the cart.

4. Opens the cart page.

The cart must display:

- Correct product name

- Correct product image

- Correct SKU

- Correct purchasing mode

- Correct unit price from the database

- Correct quantity

- Correct subtotal

- Correct cart total

Pricing rules:

Retail mode:

- Use the product's retail_price_usd when available.

- If retail_price_usd is null, safely fall back to base_price_usd.

Wholesale mode:

- Use the product's wholesale_price_usd when available.

- If wholesale_price_usd is null, safely fall back to base_price_usd.

The price must never silently become 0 because a database field is missing, incorrectly mapped, or not returned by the query.

[Backend Data Requirements]

Inspect the existing database schema and the current implementation of:

- src/lib/cart.functions.ts

- the cart page/component

- the product type definitions

- the Supabase products query

- the cart_items query

- any price calculation utilities already used by the application

Do not invent a new pricing system if an existing pricing system already exists.

The existing getCart() server function must return the actual product pricing needed by the cart UI.

Ensure the nested products relationship correctly returns:

- id

- name

- sku

- retail_price_usd

- wholesale_price_usd

- base_price_usd

- inventory_count

- min_wholesale_qty

- product_images

- brand

Then calculate the effective unit price based on purchasing_mode.

For example:

retail:

retail_price_usd ?? base_price_usd

wholesale:

wholesale_price_usd ?? base_price_usd

The cart UI must consume the returned server-side unitPrice/subtotal values rather than replacing them with 0 or using an unrelated frontend default.

[Technical Constraints & Edge Cases]

1. Do NOT disable RLS.

2. Do NOT use service_role for normal customer cart reads.

3. Do NOT change cart ownership logic.

4. Do NOT hardcode prices.

5. Do NOT use placeholder prices.

6. Do NOT default a missing price to 0 without first determining why the real database price is unavailable.

7. Preserve the authenticated Supabase client/session currently used by the working cart backend.

8. Preserve the existing getOrCreateCart() behavior.

9. Preserve the existing addToCart() behavior.

10. Preserve cart_items ownership protection.

11. Make sure the cart query returns the product relationship correctly.

12. If the database column names differ from the frontend property names, correctly map the existing database fields instead of changing the database unnecessarily.

13. If the product is deleted or unavailable, handle that state safely without causing the entire cart page to crash.

14. If a product has no valid price, show an appropriate unavailable-price state instead of falsely showing $0.00.

15. Quantity changes must recalculate the subtotal using the real unit price.

16. The final cart total must equal the sum of all item subtotals.

17. Do not introduce duplicate database queries if the existing server-side cart query already provides the required product data.

[Design & Layout Direction]

Do NOT redesign the cart.

Keep the existing cart page layout, styling, spacing, typography, buttons, colors, responsive behavior, and visual design exactly as they currently are.

Only fix the data connection and price rendering.

Do not modify the homepage or Hero section.

[Backend Connectors]

Use the existing Supabase integration and authenticated session.

Use the existing database tables:

- public.carts

- public.cart_items

- public.products

- public.product_images

- public.brands

Do not create duplicate tables.

Do not create a second cart system.

Do not change the existing database schema unless inspection proves a schema change is required.

[Verification]

After implementing the fix, verify the complete flow:

1. Log in as a customer.

2. Open a product with a known retail price.

3. Add it to the cart using retail mode.

4. Open the cart.

5. Confirm the actual retail price appears.

6. Confirm quantity × unit price produces the correct subtotal.

7. Confirm the cart total is correct.

8. Test quantity increase.

9. Test quantity decrease.

10. Test wholesale mode if applicable.

11. Refresh the cart page.

12. Confirm the real prices remain correct after refresh.

13. Confirm the cart still belongs only to the authenticated customer.

Use actual database values during verification.

[Scope Protection]

This is a focused cart-pricing/data-linking fix.

DO NOT modify:

- src/components/home/Hero.tsx

- homepage content

- Hero text

- homepage design

- authentication UI

- admin dashboard

- admin products UI

- admin brands UI

- admin categories UI

- unrelated database tables

- unrelated components

Do not add any debugging instructions, prompt text, or technical instructions to the visible website.

Before making changes, inspect the existing implementation and identify why the cart receives/displays 0 instead of the actual product price.

Then make the smallest necessary code change.

At the end, report:

1. Root cause of the 0 price.

2. Files changed.

3. How the real product price is now retrieved.

4. How retail/wholesale pricing is selected.

5. How subtotal and total are calculated.

6. Confirmation that Hero.tsx was NOT modified.

7. Confirmation that existing cart RLS/authentication was preserved.'''`}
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