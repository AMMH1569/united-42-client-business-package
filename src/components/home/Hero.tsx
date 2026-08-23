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
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            Continue developing UNITED 42.\n\nImplement the complete customer account system.\n\nCUSTOMER PROFILE:\n\nCustomer can manage:\n\n- Name\n\n- Phone\n\n- Email\n\n- Profile information\n\nACCOUNT PAGES:\n\nCreate:\n\n/account\n\n/account/profile\n\n/account/orders\n\n/account/addresses\n\n/account/favorites\n\n/account/settings\n\nACCOUNT DASHBOARD:\n\nShow:\n\n- Customer name\n\n- Recent orders\n\n- Order count\n\n- Saved addresses\n\n- Favorites count\n\n- Current account information\n\nFAVORITES / WISHLIST:\n\nCustomers can:\n\n- Add product to favorites\n\n- Remove product\n\n- View favorites\n\n- Add favorite product to cart\n\nFavorites must be customer-specific.\n\nStore in:\n\nWishlist\n\nWishlistItem\n\nDo NOT use a global shared favorites list.\n\nIf customer logs in from another device, favorites should load from their account.\n\nORDER HISTORY:\n\nCustomer can view:\n\n- Order number\n\n- Date\n\n- Status\n\n- Payment status\n\n- Total\n\n- Items\n\nClicking an order opens detailed order history.\n\nADDRESS MANAGEMENT:\n\nCustomer can:\n\n- Add address\n\n- Edit address\n\n- Delete address\n\n- Set default address\n\n- Save latitude\n\n- Save longitude\n\nSECURITY:\n\nEvery account query must be restricted to the authenticated customer.\n\nA customer must never be able to change another customer's:\n\n- profile\n\n- addresses\n\n- orders\n\n- favorites\n\nNever trust customer IDs supplied by the client.\n\nUse authenticated session identity server-side.\n\nMOBILE:\n\nDesign account pages for easy mobile use.\n\nUse:\n\n- clear navigation\n\n- touch-friendly controls\n\n- readable order cards\n\n- responsive tables\n\n- mobile-friendly address forms"}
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
