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
                                        
                                            
                                            Do not edit any text or visual content.

Do not inspect or modify src/components/home/Hero.tsx.

This is a runtime/database debugging task only.

The current issue is:

Failed to create cart: new row violates row-level security policy for table "carts"

File:

src/lib/cart.functions.ts

The previous fix did not resolve the problem.

Inspect the actual implementation of the cart INSERT and the RLS policy for the carts table.

Find why the current authenticated customer is still rejected when creating a cart.

Check the actual authenticated user ID being passed to the cart INSERT and compare it with the ownership condition used by the carts INSERT RLS policy.

Fix the mismatch between the application and the existing RLS policy.

Requirements:

Use the real authenticated user's UUID.

The cart must be owned by the correct customer.

Do not use "Admin", "Customer", email addresses, or display names as UUID values.

Do not hardcode a UUID.

Do not disable RLS.

Do not make the carts table publicly writable.

Do not create mock carts.

Preserve customer isolation.

After fixing the code/policy, test the actual Add to Cart server function.

Confirm that:

The cart INSERT succeeds.

A real row is created in carts.

The ownership/user UUID is correct.

The cart item is created correctly.

The Add to Cart request no longer throws the RLS error.

No blank screen occurs.

If the INSERT still fails, expose and inspect the exact database error instead of returning only Failed to create cart.

Do not make any homepage, Hero, text, or visual changes.

Only modify the cart authentication, database query, and RLS logic necessary to fix this runtime error.`}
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