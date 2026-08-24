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
                                        
                                            
                                            Fix the blank Add Product page at:

/admin/products/new

IMPORTANT:

Do not modify the homepage.

Do not modify the Hero section.

Do not modify the Executive Overview.

Do not modify Brands, Categories, Orders, Customers, or other admin pages.

Do not change the existing visual design.

Do not create mock data.

Do not write this instruction into the website.

CURRENT PROBLEM:

When I click Add Product, the browser correctly navigates to:

/admin/products/new

but the page is completely blank and the Product creation form does not appear.

Fix only this page rendering/routing problem.

Inspect the existing application and determine why /admin/products/new renders nothing.

Check for:

Missing route/page component

Incorrect route configuration

Incorrect import

Runtime JavaScript error

Component rendering null

Failed data-loading request preventing the page from rendering

Incorrect admin layout/route nesting

Missing required provider/context

Invalid component export

Broken Product form component

Console/runtime errors

Incorrect navigation target

The existing Add Product functionality should use the application's current Product form and database architecture.

Do not create a completely different product page if an existing Product form already exists.

The expected flow is:

/admin/products
→ click Add Product
→ /admin/products/new
→ Product creation form appears

The form should display the existing product fields required by the application.

The page must render even if optional data such as brands or categories is empty.

If a required data request fails, show a useful error state instead of making the entire page blank.

After fixing the rendering problem, verify:

/admin/products/new loads successfully.

The Product form is visible.

The form fields can be interacted with.

The Save/Create button is visible.

The Cancel/Back action works.

No runtime error prevents the page from rendering.

Do not modify unrelated pages.

Do NOT attempt to solve this by hiding errors or replacing the page with static HTML.

Actually inspect the existing route and component implementation and fix the underlying rendering problem.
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