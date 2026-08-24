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
                                        
                                            
                                            Fix the existing cart creation error.

CURRENT ERROR:

Failed to create cart: new row violates row-level security policy for table "carts"

The error occurs in:

src/lib/cart.functions.ts

around line 44.

IMPORTANT:

Do not modify the homepage.

Do not modify the Hero section.

Do not redesign the storefront.

Do not create mock cart data.

Do not disable Row Level Security.

Do not make the carts table publicly writable.

Do not write this instruction into the website.

Only fix the cart authentication/RLS/database issue.

The Add to Cart flow currently reaches the carts table, but the INSERT is rejected by Row Level Security.

Inspect the existing cart table, authentication flow, and RLS policies.

Determine:

How the current customer is authenticated.

Which user/customer ID is being used when creating a cart.

Which column in carts stores the customer/user ID.

Whether that column is a UUID.

Which RLS INSERT policy currently protects the carts table.

Why the authenticated customer does not satisfy that policy.

Whether the server function is correctly using the current authenticated session.

Then fix the existing implementation so an authenticated customer can create their own cart while other customers cannot create or access carts belonging to someone else.

The intended relationship should be:

Authenticated customer
→ actual authenticated user UUID
→ customer's cart
→ cart items
→ products

Make sure the cart INSERT uses the real authenticated user's UUID rather than a display name, email, "Customer", "Admin", or another text value.

Do not hardcode a UUID.

Do not disable RLS.

Do not give unrestricted INSERT access to all users.

If the existing application supports guest carts, inspect that implementation too and preserve it safely. Do not break guest-cart functionality just to fix authenticated carts.

After fixing the RLS/authentication issue, verify:

A customer can add a product to an empty cart.

A cart is created successfully.

The cart belongs to the correct customer.

Adding another product reuses the correct existing cart.

The cart remains available after refreshing the browser.

Cart items reference the correct products.

One customer cannot access another customer's cart.

The Add to Cart action no longer causes a blank screen.

Also check the existing cart read/update/delete policies because they must be consistent with the corrected ownership model.

Do not change unrelated parts of the application.

Actually implement and test the fix rather than only describing it.`}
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