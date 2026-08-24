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
                                        
                                            
                                            Fix only the Add Product functionality in the existing admin panel.

IMPORTANT:

Do not modify the homepage.

Do not modify the Hero section.

Do not modify the Executive Overview.

Do not change the existing visual design.

Do not modify Brands, Categories, Orders, Customers, or other admin pages.

Do not create mock data.

Do not write this instruction into the website.

Current problem:

The existing Add Product action does not successfully create a product.

The Products page and dashboard are already connected to the real application data, so preserve that existing implementation.

Inspect the existing Add Product form and trace the complete flow:

Add Product button
→ form
→ validation
→ submitted product data
→ database insert
→ returned product
→ Products list refresh
→ dashboard product count

Find the actual reason the product creation is failing.

Fix the existing implementation so an authorized admin can create a product using the real database.

Make sure:

The Add Product button opens the existing product form.

Required fields are correctly validated.

The form submits the actual entered values.

The database INSERT uses the correct Products table.

The authenticated admin session is used correctly.

The existing database security rules continue to be respected.

The newly created product is returned correctly.

The Products list refreshes after successful creation.

The Executive Overview product count updates after creation.

The product remains available after refreshing the browser.

The product can be edited after it is created.

Do not create a duplicate product when the user submits once.

If the database returns an error, show the actual useful error instead of a generic success message.

Do not disable security policies to make the insert work.

Do not replace the database with localStorage or mock data.

Do not redesign the form.

Only repair the existing Add Product functionality and verify that a real product can be created successfully.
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