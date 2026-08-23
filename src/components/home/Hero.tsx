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
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            PROMPT 7D — BRANDS AND EDITORIAL SECTIONS\n\nContinue implementing the UNITED 42 homepage.\n\nIMPORTANT: These are development instructions. Do NOT display them on the website.\n\nFEATURED BRANDS\n\nCreate a premium full-width surface section.\n\nHeading:\n\n“Houses we stock deep”\n\nDisplay approximately six featured brands from the actual brand data.\n\nEach brand item should contain:\n\nBrand image\n\nBrand name\n\nOrigin\n\nShort description\n\nNavigation arrow\n\nClicking a brand must navigate to:\n\n/brands/$slug\n\nOnly use brands that exist in the application.\n\nEDITORIAL PRODUCT FEATURE\n\nCreate a large two-column editorial section using a real featured product.\n\nOne side:\n\nLarge product image\n\nOther side:\n\nCategory\n\nProduct name\n\nDescription\n\nUp to four specifications\n\nAdvantages\n\nProduct information\n\n“View product” button\n\nThe button must navigate to:\n\n/products/$slug\n\nDo not hardcode product information into this section.\n\nNEW ARRIVALS\n\nCreate a section titled:\n\n“New arrivals”\n\nUse real products where isNew === true.\n\nDisplay four products.\n\nIf fewer than four products are marked new, safely use the newest available products.\n\nReuse ProductCard.\n\nAll product navigation must use the real product slug."}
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
