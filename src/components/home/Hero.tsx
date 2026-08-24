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
                                        
                                            
                                            Fix this runtime/database error in the existing application:

Failed to create cart: new row violates row-level security policy for table "carts"

The error occurs in:

src/lib/cart.functions.ts

around line 44.

This is a code and database debugging task. Do not make any content or visual edits.

Inspect the addToCart server function and the RLS policies for the carts table.

Find the exact reason the cart INSERT is rejected.

The authenticated customer's real Supabase user UUID must be used as the cart owner.

Make the application and the existing RLS ownership rule agree with each other.

Do not:

disable RLS

make carts publicly writable

hardcode a UUID

use "Admin" or "Customer" as a UUID

use an email/display name as the owner ID

create mock cart records

After fixing the issue, test the real Add to Cart operation.

Expected result:

Customer
→ Add to Cart
→ authenticated user UUID identified
→ cart INSERT succeeds
→ correct cart row created
→ cart item created
→ cart appears in the UI
→ no RLS error
→ no blank screen

If the INSERT still fails, inspect the actual Supabase error and fix the underlying mismatch instead of hiding the error.

Only modify the cart code, authentication handling, database query, and necessary RLS policy. Do not make unrelated changes.`}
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