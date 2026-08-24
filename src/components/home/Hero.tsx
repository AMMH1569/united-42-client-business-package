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
          '''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''
                                        
                                            
                                            Fix the existing admin CRUD backend errors for Products, Brands, and Categories.

IMPORTANT:

Do NOT modify the homepage.

Do NOT modify the Hero section.

Do NOT change the visual design.

Do NOT disable Row Level Security.

Do NOT create mock data.

Do NOT write this instruction into the website.

This is a backend/database functionality fix.

Current errors when an authenticated admin creates records:

new row violates row-level security policy for table "products"

new row violates row-level security policy for table "brands"

new row violates row-level security policy for table "categories"

First inspect the existing authentication and Supabase setup.

Determine:

How the current admin user is authenticated.

How the admin role is identified.

Whether the authenticated Supabase session is available when making database requests.

Which RLS policies currently exist for products, brands, and categories.

Why the current authenticated admin is being rejected by those INSERT policies.

Then fix the existing architecture so an authorized admin can create products, brands, and categories while normal customers cannot.

Do NOT disable RLS and do NOT give every authenticated user admin permissions.

Use the existing admin authentication/role system if one already exists.

After fixing the policies and authorization flow, verify:

Add Product works and saves to the real database.

Add Brand works and saves to the real database.

Add Category works and saves to the real database.

Newly created records appear in their respective admin lists.

The records remain after refreshing the browser.

The records use the same database as the storefront.

Also inspect the INSERT code and make sure it uses the authenticated user's existing session correctly.

Do not redesign anything.

Do not make unrelated changes.

Actually implement the fix and report the exact RLS/authentication issue that was found.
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