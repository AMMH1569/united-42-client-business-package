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
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            Continue developing UNITED 42.\n\nNow perform the production-quality SEO, performance, security, and Myanmar accessibility implementation.\n\nSEO:\n\nImplement SEO-friendly URLs for:\n\nProducts\n\nBrands\n\nCategories\n\nArticles\n\nCollections\n\nEvery important page must have:\n\n- Unique title\n\n- Meta description\n\n- Canonical URL\n\n- Open Graph title\n\n- Open Graph description\n\n- Open Graph image\n\n- Twitter card\n\nCreate:\n\n- sitemap.xml\n\n- robots.txt\n\nAdd structured metadata where appropriate.\n\nPRODUCT SEO:\n\nProduct pages must include:\n\n- Product name\n\n- Brand\n\n- Description\n\n- Availability\n\n- Price\n\n- Currency\n\nCATEGORY SEO:\n\nCategory pages need unique metadata.\n\nBRAND SEO:\n\nBrand pages need unique metadata.\n\nARTICLE SEO:\n\nArticle pages need unique metadata.\n\nPERFORMANCE:\n\nUse:\n\n- Next.js image optimization\n\n- Lazy loading where appropriate\n\n- Server-side rendering where useful\n\n- Efficient database queries\n\n- Pagination\n\n- Proper indexes\n\n- Cached public content where appropriate\n\nDo not unnecessarily load the entire database.\n\nSECURITY:\n\nImplement:\n\n- Secure authentication\n\n- Authorization\n\n- Server-side validation\n\n- Input validation\n\n- Secure file uploads\n\n- Protected payment screenshots\n\n- Protected admin routes\n\n- Protected customer information\n\n- Safe database queries\n\n- Rate limiting where appropriate\n\n- Secure environment variables\n\nNever expose secrets in client code.\n\nMYANMAR ACCESSIBILITY:\n\nDesign with Myanmar network conditions in mind.\n\nAvoid unnecessary dependence on:\n\n- Heavy external scripts\n\n- Unnecessary external fonts\n\n- Excessive third-party trackers\n\n- Unnecessary external APIs\n\nWhere external services are required, architect them so they can be replaced.\n\nThe website should aim to work without VPN where the customer's ISP/network permits.\n\nDo not claim 100% availability across every Myanmar ISP.\n\nMOBILE:\n\nPrioritize:\n\n- Product browsing\n\n- Search\n\n- Cart\n\n- Checkout\n\n- Payment screenshot upload\n\n- Order tracking\n\n- Customer account\n\nEnsure:\n\n- No horizontal overflow\n\n- Fast loading\n\n- Touch-friendly buttons\n\n- Readable typography\n\n- Clear error messages"}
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
