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
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            Continue developing UNITED 42.\n\nImplement the content, promotions, and collection system.\n\nPROMOTIONS:\n\nAdmin can create promotions.\n\nFields:\n\n- Name\n\n- Description\n\n- Image\n\n- Start date\n\n- End date\n\n- Active status\n\n- Products\n\n- Categories\n\n- Discount configuration\n\nCustomer page:\n\n/promotions\n\nShow:\n\n- Active promotions\n\n- Promotion details\n\n- Products included\n\n- Validity\n\nCOLLECTIONS:\n\nSupport:\n\nFeatured Products\n\nNew Arrivals\n\nPremium Selections\n\nPopular Products\n\nSeasonal Promotions\n\nSpecial Campaigns\n\nCustom Collections\n\nAdmin can:\n\n- Create collection\n\n- Add products\n\n- Remove products\n\n- Reorder products\n\n- Publish/unpublish\n\nCustomer collection pages should be premium editorial catalog experiences.\n\nARTICLES:\n\nCreate:\n\n/articles\n\n/articles/article-slug\n\nArticle types:\n\n- Product information\n\n- Brand information\n\n- Buying guides\n\n- Educational articles\n\n- Announcements\n\n- Promotions\n\n- Business information\n\nEach article supports:\n\n- Title\n\n- Slug\n\n- Cover image\n\n- Content\n\n- Author\n\n- Published date\n\n- SEO title\n\n- SEO description\n\n- Keywords\n\n- Published status\n\nAdmin can manage all articles.\n\nSEO:\n\nEach article must generate:\n\n- Unique title\n\n- Description\n\n- Canonical URL\n\n- Open Graph metadata\n\n- Twitter metadata\n\nUse semantic article markup where appropriate.\n\nDo not use fake content claiming real facts unless the information is verified in the database/content management system."}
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
