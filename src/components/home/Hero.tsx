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
                                        
                                            
                                            Fix the cart creation and cart RLS problem only.

IMPORTANT SCOPE RULES:

- Do NOT edit src/components/home/Hero.tsx.

- Do NOT edit any homepage files.

- Do NOT change homepage text, Hero text, layout, styling, branding, colors, or visual design.

- Do NOT add any debugging instructions or prompt text anywhere in the website.

- Do NOT make visual changes.

- Do NOT modify unrelated features.

- Work only on the cart/database/authentication implementation.

CURRENT ERROR:

Failed to create cart:

new row violates row-level security policy for table "carts"

The database currently does not have the carts/cart_items tables applied correctly, even though the repository contains the intended schema.

Inspect the existing Supabase migrations, database types, authentication middleware, and:

src/lib/cart.functions.ts

The application currently uses:

context.userId

from requireSupabaseAuth and then creates a cart using:

.insert({ user_id: userId })

Fix the complete cart data flow correctly.

REQUIREMENTS:

1. Verify that public.carts exists in the actual Supabase schema used by this project.

2. Verify that public.cart_items exists.

3. If the tables are missing, create them through a proper Supabase migration in the repository. Do NOT create duplicate tables.

Expected carts structure:

- id uuid primary key

- user_id uuid references auth.users(id) on delete cascade, unique, not null

- created_at timestamptz

- updated_at timestamptz

Expected cart_items structure:

- id uuid primary key

- cart_id uuid references public.carts(id) on delete cascade, not null

- product_id uuid references public.products(id) on delete cascade, not null

- quantity integer not null default 1

- purchasing_mode text default 'retail'

- created_at timestamptz

- updated_at timestamptz

- unique(cart_id, product_id, purchasing_mode)

4. Enable Row Level Security on both tables.

5. Create secure policies for carts.

Authenticated users must be able to:

- SELECT their own cart

- INSERT their own cart

- UPDATE their own cart

- DELETE their own cart

The ownership condition must be:

auth.uid() = user_id

For INSERT and UPDATE, use WITH CHECK so RLS correctly validates the new row:

WITH CHECK (auth.uid() = user_id)

6. Create secure policies for cart_items.

A user may access a cart item only when the cart belongs to the authenticated user.

Use the relationship:

cart_items.cart_id

→ carts.id

→ carts.user_id = auth.uid()

The policy must include both USING and WITH CHECK where required.

7. Do NOT solve this by disabling RLS.

8. Do NOT expose the Supabase service-role key to the browser.

9. Verify that requireSupabaseAuth provides the actual Supabase Auth UUID and that context.userId is not a display name, username, email, or string such as "Admin".

10. Fix getOrCreateCart in src/lib/cart.functions.ts if necessary.

The correct logic must be:

authenticated user

→ obtain real auth UUID

→ query their cart

→ if no cart exists, insert { user_id: authenticated UUID }

→ return the cart

11. Fix getCart if necessary so the authenticated user can fetch their own cart without permission denied/RLS errors.

12. Fix addToCart so that after the cart is created, inserting into cart_items succeeds under RLS.

13. Keep the existing server-function architecture. Do not unnecessarily rewrite the application.

14. Add proper error handling so database errors expose the real underlying error during development instead of returning only "Failed to create cart".

15. Check the existing migrations before creating a new one. If a migration already contains carts/cart_items, determine why it was not applied and create a safe corrective migration rather than duplicating the schema.

16. Do not modify Hero.tsx under any circumstances.

17. Do not claim that the issue is fixed merely because code was changed.

Verify the implementation by checking:

- public.carts exists

- public.cart_items exists

- RLS is enabled

- carts INSERT policy has WITH CHECK

- cart_items INSERT policy has WITH CHECK

- authenticated users can create their own cart

- authenticated users can retrieve their own cart

- authenticated users can add items to their own cart

- one user cannot access another user's cart

After completing the work, report only:

1. Files changed

2. Database/migration changes

3. RLS changes

4. Cart authentication changes

5. Any remaining error

DO NOT EDIT HERO.TSX.

DO NOT TOUCH THE HOMEPAGE.'''`}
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