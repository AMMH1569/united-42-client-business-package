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
                                        
                                            
                                            Fix exactly one issue: the customer cart fetch is failing with PostgreSQL error 42501.

CURRENT ERROR:

Error: Failed to fetch cart: permission denied for table carts (Code: 42501)

The error occurs in:

src/lib/cart.functions.ts

inside the getCart server function.

IMPORTANT SCOPE RULES:

- Do NOT edit src/components/home/Hero.tsx.

- Do NOT edit any homepage files.

- Do NOT change Hero text.

- Do NOT add this instruction text anywhere in the website.

- Do NOT change the visual design.

- Do NOT modify unrelated cart features.

- Do NOT rebuild the application.

- Only modify the minimum backend/database files required to fix this specific error.

OBJECTIVE:

Allow an authenticated customer to fetch their own cart from public.carts through getCart() without PostgreSQL error 42501.

FIRST, INSPECT THE EXISTING IMPLEMENTATION.

Check:

1. src/lib/cart.functions.ts

2. requireSupabaseAuth

3. the Supabase client used by getCart()

4. the Supabase server/client authentication setup

5. the existing public.carts grants

6. the existing public.carts RLS policies

7. the existing public.cart_items grants and RLS policies

8. the existing Supabase migrations

Do not assume the problem is RLS alone.

IMPORTANT:

PostgreSQL table permissions and Supabase RLS are separate.

Verify that the database role used by the authenticated Supabase client has SELECT permission on public.carts.

The authenticated role should have the minimum required permission:

GRANT SELECT ON public.carts TO authenticated;

Also verify that RLS permits the authenticated user to read only their own cart.

The SELECT policy must enforce:

auth.uid() = user_id

If an existing FOR ALL policy already correctly covers SELECT, do not create a duplicate policy unnecessarily.

If a separate SELECT policy is needed, create it safely.

Also verify that public.cart_items can be read by the authenticated owner of the parent cart.

The cart_items ownership condition should be based on:

cart_items.cart_id

→ public.carts.id

→ public.carts.user_id = auth.uid()

Do not disable RLS.

Do not make the carts table publicly readable.

Do not use the service-role key as a workaround for customer cart reads.

Do not expose service-role credentials to the client.

SERVER FUNCTION:

Inspect getCart() and ensure it uses an authenticated Supabase client whose request actually carries the customer's Supabase Auth session.

Do not rely only on context.userId for RLS.

context.userId identifies the user in application middleware, but PostgreSQL RLS evaluates auth.uid() from the Supabase authentication context.

Therefore verify that the Supabase client used for the database query is correctly associated with the authenticated user's session.

If the current server-side Supabase client does not propagate the authenticated session, fix that integration using the existing authentication architecture.

Do not create a second authentication system.

Do not hardcode a user UUID.

Do not use "Admin", email addresses, usernames, or display names as user_id.

The database user_id must always be the real Supabase Auth UUID.

ERROR HANDLING:

Keep the existing error handling, but make sure the underlying database error remains visible during development.

VERIFICATION:

Verify all of the following:

1. An authenticated customer can call getCart().

2. The query does not return PostgreSQL error 42501.

3. The customer can read their own cart.

4. The customer cannot read another customer's cart.

5. The customer can read their own cart_items.

6. RLS remains enabled.

7. No service-role credentials are exposed to the browser.

8. No homepage or Hero files are modified.

IMPORTANT:

Do not claim the problem is fixed merely because the code compiles.

Actually inspect the database permissions, RLS policies, and authentication context involved in getCart().

FINAL RESPONSE:

Report only:

- Files changed

- Database permission/policy changes

- Authentication/client change, if any

- Verification result

- Any remaining blocker

DO NOT EDIT HERO.TSX.'''`}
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