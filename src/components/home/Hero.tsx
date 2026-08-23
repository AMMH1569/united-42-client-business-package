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
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            Continue developing UNITED 42.\n\nBuild the complete protected Admin Dashboard.\n\nRoute:\n\n/admin\n\nOnly authenticated authorized administrators may access it.\n\nADMIN SIDEBAR:\n\nDashboard\n\nProducts\n\nBrands\n\nCategories\n\nInventory\n\nOrders\n\nPayments\n\nCustomers\n\nExchange Rates\n\nPromotions\n\nCollections\n\nArticles\n\nAI Knowledge\n\nKBZ Pay\n\nWebsite Content\n\nSEO\n\nSettings\n\nDASHBOARD OVERVIEW:\n\nShow:\n\n- Total orders\n\n- Pending payments\n\n- Revenue\n\n- Customers\n\n- Products\n\n- Low-stock products\n\n- Out-of-stock products\n\n- Recent orders\n\n- Recent payments\n\nPRODUCT MANAGEMENT:\n\nAdmin can:\n\n- Create product\n\n- Edit product\n\n- Delete/archive product\n\n- Upload images\n\n- Manage prices\n\n- Manage stock\n\n- Set featured\n\n- Set new arrival\n\n- Configure SEO\n\nBRAND MANAGEMENT:\n\n- Create\n\n- Edit\n\n- Delete/archive\n\n- Image\n\n- Description\n\n- Origin\n\n- Featured\n\nCATEGORY MANAGEMENT:\n\n- Create\n\n- Edit\n\n- Delete/archive\n\n- Image\n\n- Description\n\n- SEO\n\nORDER MANAGEMENT:\n\nAdmin can:\n\n- Search\n\n- Filter\n\n- Open\n\n- Update status\n\n- Review payment\n\n- View customer\n\n- View delivery location\n\n- View order history\n\nPAYMENT MANAGEMENT:\n\nAdmin can:\n\n- View pending payments\n\n- Open screenshot\n\n- Confirm\n\n- Reject\n\n- Add internal note\n\nCUSTOMER MANAGEMENT:\n\nAdmin can:\n\n- Search customers\n\n- View profile\n\n- View addresses\n\n- View order history\n\n- View account status\n\nDo not expose customer passwords.\n\nINVENTORY:\n\n- Stock levels\n\n- Stock adjustment\n\n- Inventory history\n\n- Low stock alerts\n\n- Out-of-stock products\n\nEXCHANGE RATE:\n\n- Current rate\n\n- Change rate\n\n- History\n\nPROMOTIONS:\n\n- Create\n\n- Edit\n\n- Activate/deactivate\n\n- Set dates\n\n- Assign products/categories\n\nCOLLECTIONS:\n\nSupport:\n\n- Featured\n\n- New Arrivals\n\n- Premium Selection\n\n- Popular Products\n\n- Seasonal\n\n- Custom collections\n\nARTICLES:\n\nAdmin can:\n\n- Create\n\n- Edit\n\n- Publish\n\n- Unpublish\n\n- Delete\n\n- Manage SEO\n\nWEBSITE CONTENT:\n\nManage:\n\n- Contact information\n\n- Footer content\n\n- Homepage sections\n\n- Business information\n\nKBZ PAY:\n\nManage payment information.\n\nAI KNOWLEDGE:\n\nManage AI knowledge sources.\n\nSEO:\n\nManage:\n\n- Meta title\n\n- Meta description\n\n- Keywords\n\n- Open Graph image\n\n- Canonical URL\n\nAll admin actions must be server-authorized."}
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
