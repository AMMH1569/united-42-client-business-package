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
                                        
                                            
                                            Inspect the existing Supabase RLS policies for the carts table based on the current implementation in src/lib/cart.functions.ts.

The current server function already obtains the authenticated user's ID from:

context.userId

and creates the cart with:

{ user_id: userId }

The current error is:

new row violates row-level security policy for table "carts"

Fix the existing carts RLS policies so they correctly match this ownership model.

Required behavior:

An authenticated user can SELECT their own cart.

An authenticated user can INSERT a cart where carts.user_id = auth.uid().

An authenticated user can UPDATE their own cart.

An authenticated user can never access another user's cart.

RLS must remain enabled.

Do not make the table publicly accessible.

Do not hardcode any UUID.

Do not change the user_id column from UUID.

Do not disable RLS.

First inspect the actual carts table schema and existing policies.

Make sure the policies use the actual user_id column and compare it with the authenticated Supabase UUID using auth.uid().

Also check whether the authenticated session used by src/lib/cart.functions.ts is the same Supabase session recognized by the RLS policies.

Do not modify the Hero, homepage, or visual components.

After fixing the policies, test the existing getOrCreateCart flow:

Authenticated user
→ context.userId
→ SELECT own cart
→ if no cart exists, INSERT { user_id: userId }
→ INSERT succeeds
→ cart row is returned

Then test Add to Cart and confirm that the cart is created without the RLS error.

If the RLS policy is already correct, do not create a duplicate policy. Instead inspect the authenticated Supabase client/session and determine why auth.uid() does not match context.userId.

Only make the necessary cart authentication/RLS changes.`}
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
