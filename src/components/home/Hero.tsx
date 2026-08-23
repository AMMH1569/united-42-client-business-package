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
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            Continue developing UNITED 42.\n\nBuild the complete Shop experience.\n\nROUTE:\n\n/shop\n\nSHOP PAGE:\n\nShow:\n\n- Breadcrumb\n\n- Page title\n\n- Product count\n\n- Search\n\n- Filters\n\n- Sorting\n\n- Product grid\n\n- Pagination\n\nSEARCH:\n\nSearch:\n\n- Product name\n\n- Brand\n\n- Category\n\n- SKU\n\n- Keywords\n\n- Specifications\n\n- Origin\n\n- Size\n\n- ABV\n\nFILTERS:\n\n- Brand\n\n- Category\n\n- Price\n\n- Origin\n\n- Size\n\n- ABV\n\n- Availability\n\n- Featured\n\n- New arrivals\n\nSORT:\n\n- Featured\n\n- Newest\n\n- Name A-Z\n\n- Name Z-A\n\n- Price low-high\n\n- Price high-low\n\nURL:\n\nSynchronize filters with query parameters.\n\nExamples:\n\n/shop?q=whisky\n\n/shop?category=whisky\n\n/shop?brand=brand-name\n\n/shop?origin=scotland\n\n/shop?min=20&max=100\n\nUse clean URLs.\n\nDo not put all filtering only in client-side JavaScript.\n\nUse database queries for catalog filtering.\n\nDESKTOP:\n\nUse a left filter sidebar.\n\nMOBILE:\n\nUse a filter button that opens a Sheet.\n\nPRODUCT GRID:\n\nMobile:\n\n2 columns where readable\n\nTablet:\n\n2–3 columns\n\nDesktop:\n\n3–4 columns\n\nPRODUCT CARD:\n\n- Image\n\n- Brand\n\n- Product name\n\n- Price\n\n- MMK\n\n- Stock\n\n- Favorite\n\n- View details\n\nEMPTY STATE:\n\nIf no results:\n\n- Explain no products matched\n\n- Reset filters\n\n- Browse all products\n\nPAGINATION:\n\nImplement server-side pagination.\n\nDo not load thousands of products at once.\n\nSEARCH RESULTS must update correctly when:\n\n- Query changes\n\n- Filter changes\n\n- Sort changes\n\n- Page changes"}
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
