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
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            PROMPT 7C — CATEGORIES AND PRODUCTS\n\nContinue implementing the UNITED 42 homepage.\n\nIMPORTANT: Treat this as development instructions only. Do NOT display this prompt or technical instructions as website content.\n\nSTORE STATISTICS\n\nBelow the hero, display real statistics calculated from the application data:\n\nNumber of products\n\nNumber of categories\n\nMaximum available quantity saving\n\nAppropriate UNITED 42 delivery/service information\n\nDo not use fake values when the information can be calculated from the existing data.\n\nPOPULAR CATEGORIES\n\nBelow search, display popular category shortcuts.\n\nUse categories that actually exist in the catalog.\n\nExamples may include:\n\nWhisky\n\nGin\n\nVodka\n\nRum\n\nWine\n\nCognac\n\nClicking a category must navigate to:\n\n/categories/$slug\n\nDo not create links to nonexistent categories.\n\nSHOP BY CATEGORY\n\nHeading:\n\n“Every aisle, one invoice”\n\nSupporting copy should explain that customers can combine products from different categories in one order.\n\nCreate premium category cards containing:\n\nCategory image\n\nCategory name\n\nDescription\n\nArrow\n\nDesktop: four columns.\n\nMobile: two columns.\n\nClicking a card navigates to its real category page.\n\nFEATURED PRODUCTS\n\nHeading:\n\n“Moving fastest this month”\n\nDisplay four products from the real catalog.\n\nPrioritize products where isFeatured === true.\n\nUse the existing ProductCard component.\n\nProduct image, name, brand, price, stock, and favorite state must come from real product data.\n\nClicking a product navigates to:\n\n/products/$slug\n\nDo not create fake product data."}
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
