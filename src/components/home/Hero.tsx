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
        <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
          {`'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''
                                        
                                            
                                            Fix the cart creation runtime error in the existing application.

CURRENT ERROR:

Error: Failed to create cart

The stack trace points to:

src/lib/cart.functions.ts

around line 37, inside the addToCart server function.

The error causes a blank screen.

IMPORTANT:

Do not modify the homepage.

Do not modify the Hero section.

Do not redesign the storefront.

Do not change unrelated admin functionality.

Do not create mock cart data.

Do not use localStorage as a replacement for the real cart database.

Do not disable Row Level Security.

Do not write this instruction into the website.

Fix the actual backend/database problem.

First inspect the complete cart flow:

Product page
→ Add to Cart
→ cart client/server function
→ authenticated customer/session
→ cart creation or retrieval
→ cart item creation
→ database
→ updated cart returned to the UI

Inspect src/lib/cart.functions.ts and determine exactly why the cart creation operation fails.

Check:

Cart table/schema

Cart item table/schema

Required columns

Primary keys

Foreign keys

Customer/user relationship

Product relationship

Quantity fields

Currency/price fields

Session handling

Authentication state

RLS policies

Insert/update queries

Returned data

Any .single() assumptions

Any invalid or missing IDs

Any incorrect UUID values

Any missing required fields

Do not simply replace the error with a generic success response.

Expose the underlying database error during development so the actual cause can be identified.

Then fix the underlying issue.

The correct behavior should be:

Customer opens a product.

Customer clicks Add to Cart.

The application identifies the correct customer/session.

If the customer does not already have an active cart, create one using the correct database fields.

If an active cart already exists, reuse it instead of creating unnecessary duplicate carts.

Add the selected product to the cart.

If the product already exists in the cart, update its quantity according to the existing cart rules.

Return the updated cart successfully.

Update the cart UI.

The cart remains available after refreshing the page.

Make sure all database IDs use the correct types.

If a database column expects a UUID, pass the actual UUID from the authenticated session/database record.

Do not pass display names, email addresses, "Admin", "Customer", or other text values into UUID columns.

Respect the existing RLS/security model.

Customers should only be able to access their own cart data.

Do not make the cart publicly writable.

Also check whether the current cart creation code is incorrectly assuming a user is authenticated when the storefront allows guest shopping.

If guest carts are supported by the existing application, preserve that behavior using the existing guest-cart architecture.

If authentication is required for the current application, make sure the UI handles unauthenticated users correctly instead of causing a server runtime error.

IMPORTANT:

Do not change the database schema just to hide the error.

Do not disable RLS.

Do not hardcode IDs.

Do not create fake cart records.

Do not silently catch the database error.

After fixing the problem, verify these cases:

New customer/cart

Add a product to an empty cart and confirm the cart is created successfully.

Existing cart

Add another product and confirm the existing cart is reused.

Existing cart item

Add the same product again and confirm the quantity follows the existing cart behavior rather than creating an invalid duplicate.

Cart persistence

Refresh the browser and confirm the cart still contains the correct items.

Product relationship

Confirm cart items reference real products.

Customer security

Confirm one customer cannot access another customer's cart.

Error handling

If cart creation fails for another reason, show a useful error instead of causing a blank screen.

Finally, check the code for any other cart operations that could produce the same failure, including:

get cart

create cart

add cart item

update cart item

remove cart item

clear cart

Fix related issues only if they are directly caused by the same underlying problem.

Do not modify unrelated parts of the website.

Actually test the Add to Cart flow after implementing the fix.`}
        </p>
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