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
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            PROMPT 7B — HERO AND SEARCH\n\nContinue implementing the UNITED 42 homepage.\n\nIMPORTANT: This is a development instruction. Do NOT display this prompt or any of its technical instructions on the website.\n\nHERO\n\nCreate a premium, dark, editorial hero for UNITED 42.\n\nUse sophisticated liquor/beverage photography.\n\nIf a suitable existing hero image exists, use it. Otherwise use an appropriate local image asset.\n\nDesktop layout:\n\nText on the left\n\nProduct imagery on the right\n\nFull-width premium composition\n\nMobile layout:\n\nPrioritize headline and CTA\n\nKeep the hero visually strong\n\nDo not hide important actions\n\nHero eyebrow:\n\n“Retail & wholesale supply”\n\nHero heading:\n\n“Discover More.”\n\nSecond line:\n\n“Shop Smarter.”\n\nUse the brass/gold brand accent on the second line.\n\nSupporting copy should explain that UNITED 42 supplies spirits, wine, and beverage essentials to households, shops, restaurants, hotels, and venues across Myanmar, with quantity-based pricing.\n\nPrimary button:\n\n“Shop Products”\n\nNavigate to /shop.\n\nSecondary button:\n\n“Explore Wholesale”\n\nNavigate to /wholesale.\n\nBoth buttons must actually work.\n\nSEARCH\n\nBelow the hero, create a prominent product search section.\n\nPlaceholder:\n\n“Search whisky, gin, wine, sake…”\n\nInclude:\n\nSearch icon\n\nSearch field\n\nSearch button\n\nSubmitting a search must navigate to:\n\n/shop?q=<search-term>\n\nSearch should use the actual catalog and match product name, brand, category, origin, size, ABV, description, and search keywords.\n\nDo not hardcode search results."}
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
