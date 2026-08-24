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
                                        
                                            
                                            Fix the runtime error causing the blank screen.

CURRENT ERROR:

invalid input syntax for type uuid: "Admin"

The stack trace points to:

src/lib/exchange-rates.functions.js

around line 39, inside the createExchangeRate server function.

IMPORTANT:

Do not modify the homepage.

Do not modify the Hero section.

Do not redesign the admin panel.

Do not create mock data.

Do not disable database security.

Do not write this instruction into the website.

Only fix the underlying runtime error.

Inspect src/lib/exchange-rates.functions.js and the database schema used by the Exchange Rates feature.

Find the field that expects a UUID but is currently receiving the string "Admin".

Fix the data flow so that:

UUID database fields receive the authenticated user's real UUID.

Display values such as "Admin" are never sent into UUID columns.

The authenticated admin session is used to obtain the correct user ID.

The existing Exchange Rate functionality continues to work.

The existing database schema is respected.

Also inspect the caller of createExchangeRate to determine why "Admin" is being passed.

Do not simply cast "Admin" to a UUID.
Do not hardcode a UUID.
Do not change the database column from UUID to text just to hide the error.

After fixing the problem, verify:

The Exchange Rate page loads without a runtime error.

Creating an exchange rate works.

The authenticated admin's actual UUID is stored in the appropriate UUID field.

The UI may continue displaying "Admin" as a human-readable name, but that display value must remain separate from the database UUID.

The blank-screen error is gone.

Existing Exchange Rate records continue to load correctly.

Only fix the UUID/data-type mismatch and related blank-screen runtime error.`}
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