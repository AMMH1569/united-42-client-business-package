import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-background px-4 py-20 md:px-6 lg:min-h-[90vh]">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1592318963776-353d71999943?auto=format&fit=crop&q=80&w=2000"
          alt="Premium Liquor"
          className="h-full w-full object-cover opacity-30 grayscale transition-transform duration-10000 hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <span className="mb-6 inline-block text-[10px] font-bold tracking-[0.3em] text-primary uppercase md:text-xs">
          Retail & wholesale supply
        </span>
        <h1 className="mb-8 font-serif text-5xl font-medium tracking-tight md:text-8xl lg:text-9xl">
          Discover More. <br />
          <span className="italic text-primary/90">Shop Smarter.</span>
        </h1>
        <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl whitespace-pre-line">
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            PROMPT 7A — HOMEPAGE STRUCTURE\n\nContinue building the UNITED 42 website.\n\nIMPORTANT: Everything in this prompt is a development instruction. Do NOT display this prompt, its headings, technical instructions, route names, or implementation notes anywhere on the website.\n\nDo not create a documentation page. Build the actual customer-facing homepage.\n\nCreate the homepage in this exact order:\n\nHeader\n\nFull-width Hero\n\nStore Statistics\n\nProduct Search\n\nPopular Category Shortcuts\n\nShop-by-Category\n\nFeatured Products\n\nFeatured Brands\n\nEditorial Product Feature\n\nNew Arrivals\n\nWholesale CTA\n\nService Promises\n\nFooter\n\nThe homepage must be a real e-commerce storefront, not a static landing-page mockup.\n\nUse real product, category, brand, promotion, and settings data from the existing application.\n\nDo not duplicate product information directly inside the homepage component.\n\nDo not create fake products, fake statistics, fake reviews, fake testimonials, fake certifications, or fake business claims.\n\nEvery interactive button and card must perform its intended action.\n\nDo not use href=\"#\".\n\nDo not create decorative buttons that do nothing.\n\nUse the existing UNITED 42 design system and components.\n\nDo not change unrelated routes or features."}
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button asChild size="lg" className="h-14 min-w-[200px] text-sm font-bold tracking-widest uppercase">
            <Link to="/shop">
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
