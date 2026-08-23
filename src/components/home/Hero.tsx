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
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            PROMPT 7F — RESPONSIVE AND FUNCTIONAL VERIFICATION\n\nFinish the UNITED 42 homepage implementation.\n\nIMPORTANT: Everything here is an implementation instruction. Do NOT display any of this text on the website.\n\nVerify the homepage at mobile, tablet, and desktop widths.\n\nMOBILE\n\nMinimum 16px horizontal padding\n\nTwo-column product/category grids where readable\n\nOne-column major editorial sections\n\nResponsive hero\n\nLarge touch-friendly buttons\n\nNo horizontal overflow\n\nNo content hidden behind fixed navigation\n\nTABLET\n\nTwo- or three-column grids where appropriate\n\nComfortable spacing\n\nCorrect typography scaling\n\nCorrect navigation behavior\n\nDESKTOP\n\nMaximum content width approximately 1280px\n\nFour-column product/category grids where appropriate\n\nLarge editorial sections\n\nDesktop navigation\n\nStrong spacing and visual hierarchy\n\nFUNCTIONAL VERIFICATION\n\nVerify:\n\nShop Products → /shop\n\nExplore Wholesale → /wholesale\n\nSearch → /shop?q=...\n\nCategory cards → /categories/$slug\n\nProduct cards → /products/$slug\n\nBrand cards → /brands/$slug\n\nEditorial product → /products/$slug\n\nShop wholesale → /wholesale\n\nContact UNITED 42 → /contact\n\nVerify that:\n\nNo homepage button is decorative.\n\nNo href=\"#\" exists.\n\nNo broken links exist.\n\nReal catalog data is used.\n\nNo prompt/specification text appears on the homepage.\n\nNo technical instructions appear as customer-facing content.\n\nNo console errors are introduced.\n\nNo broken images appear.\n\nExisting e-commerce functionality remains intact.\n\nDo not modify unrelated features."}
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
