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
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            Continue developing UNITED 42.\n\nNow build the complete customer-facing storefront.\n\nUse the existing original UNITED 42 design system.\n\nHomepage structure:\n\n1. Announcement bar\n\n2. Header\n\n3. Hero\n\n4. Search\n\n5. Categories\n\n6. Featured products\n\n7. Featured brands\n\n8. Promotions\n\n9. New arrivals\n\n10. Premium collection\n\n11. Wholesale section\n\n12. Service promises\n\n13. Articles\n\n14. Footer\n\nHEADER:\n\nDesktop:\n\n- UNITED 42 logo\n\n- Home\n\n- Shop\n\n- Brands\n\n- Categories\n\n- Promotions\n\n- Wholesale\n\n- About\n\n- Contact\n\n- Search\n\n- Favorites\n\n- Cart\n\n- Account\n\nMobile:\n\n- Hamburger menu\n\n- Logo\n\n- Search\n\n- Cart\n\nMobile menu must include:\n\n- Home\n\n- Shop\n\n- Brands\n\n- Categories\n\n- Promotions\n\n- Wholesale\n\n- About\n\n- Contact\n\n- Favorites\n\n- Account\n\n- Track Order\n\nHERO:\n\nUse an original premium editorial composition.\n\nMessaging:\n\n“Discover More.\n\nShop Smarter.”\n\nSupporting message:\n\n“International spirits and beverage essentials for retail and wholesale customers across Myanmar.”\n\nPrimary CTA:\n\nShop Products → /shop\n\nSecondary CTA:\n\nExplore Wholesale → /wholesale\n\nSEARCH:\n\nProminent search field.\n\nSearch should query actual products.\n\nCATEGORY SECTION:\n\nDisplay category cards.\n\nClicking a category:\n\n→ /categories/category-slug\n\nFEATURED PRODUCTS:\n\nLoad from database where:\n\nfeatured = true\n\nPRODUCT CARD:\n\nShow:\n\n- Product image\n\n- Brand\n\n- Product name\n\n- Starting price\n\n- MMK equivalent\n\n- Stock status\n\n- Favorite button\n\n- View details\n\nClicking:\n\nProduct image → product page\n\nProduct name → product page\n\nView details → product page\n\nHeart → favorites\n\nFEATURED BRANDS:\n\nDisplay selected brands.\n\nClicking:\n\nBrand → /brands/brand-slug\n\nPROMOTIONS:\n\nDisplay active promotions from database.\n\nWHOLESALE:\n\nExplain wholesale purchasing.\n\nCTA:\n\nShop Wholesale → /wholesale\n\nSERVICE PROMISES:\n\nInclude:\n\n- Quantity-based pricing\n\n- Manual payment verification\n\n- Yangon delivery\n\n- Local stock\n\n- Customer support\n\nFOOTER:\n\nInclude:\n\n- Shop links\n\n- Brand links\n\n- Category links\n\n- About\n\n- Contact\n\n- FAQ\n\n- Privacy\n\n- Terms\n\n- Facebook\n\n- Viber\n\n- Phone\n\n- Email\n\nMake the entire homepage feel like a premium international commerce platform rather than a generic template."}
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
