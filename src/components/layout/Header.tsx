import { Link } from "@tanstack/react-router";
import { Search, Heart, ShoppingCart, User, Menu, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { getCart } from "@/lib/cart.functions";
import { formatMMK, getCurrentExchangeRate } from "@/lib/commerce.server";
import { useAuth } from "@/hooks/use-auth";
import { getUserRole } from "@/lib/auth.functions";
import { Suspense, lazy } from "react";

const SearchOverlay = lazy(() => import("../search/SearchOverlay").then(m => ({ default: m.SearchOverlay })));

export function Header() {
  const { session } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { data: cart } = useQuery({
    queryKey: ["cart", session?.user?.id],
    queryFn: () => getCart(),
    enabled: !!session,
  });

  
  const { data: rate } = useQuery({
    queryKey: ["exchange-rate"],
    queryFn: () => getCurrentExchangeRate(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const cartItemCount = cart?.cart_items?.length || 0;

  const { data: userRole } = useQuery({
    queryKey: ["user-role", session?.user?.id],
    queryFn: () => getUserRole(),
    enabled: !!session,
  });

  const profileLink = !session 
    ? "/auth" 
    : userRole === "admin" 
      ? "/admin/dashboard" 
      : "/account";


  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
        {/* Left: Logo */}
        <div className="flex flex-1 items-center">
          <Link to="/" className="font-serif text-xl font-bold tracking-tight md:text-2xl">
            UNITED 42
          </Link>
        </div>

        {/* Center: Desktop Navigation */}
        <div className="hidden lg:flex lg:items-center lg:gap-7">
          {[
            { label: "Home", to: "/" },
            { label: "Shop", to: "/shop", search: {} },
            { label: "Brands", to: "/brands" },
            { label: "Categories", to: "/categories" },
            { label: "Promotions", to: "/promotions" },
            { label: "Wholesale", to: "/wholesale" },
            { label: "Journal", to: "/articles" },
            { label: "About", to: "/about" },
            { label: "Contact", to: "/contact" },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to as any}
              search={(item as any).search}
              className="relative text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Right: Actions */}
        <div className="flex flex-1 items-center justify-end gap-4">
          <button
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search products"
            className="hidden rounded-md p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground md:block"
          >
            <Search className="h-5 w-5" aria-hidden />
          </button>
          
          {isSearchOpen && (
            <Suspense>
              <SearchOverlay onClose={() => setIsSearchOpen(false)} />
            </Suspense>
          )}
          <Link to="/account/favorites" aria-label="View favorites" className="hidden rounded-md p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground md:block">
            <Heart className="h-5 w-5" aria-hidden />
          </Link>
          <Link to="/cart" aria-label="View cart" className="relative rounded-md p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
            <ShoppingCart className="h-5 w-5" aria-hidden />
            {cartItemCount > 0 && (
              <span className="absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {cartItemCount}
              </span>
            )}

          </Link>
          <Link to={profileLink as any} aria-label="Account" className="hidden rounded-md p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground md:block">
            <User className="h-5 w-5" aria-hidden />
          </Link>

          {/* Mobile Menu Trigger */}
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <button aria-label="Open menu" className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground lg:hidden">
                <Menu className="h-6 w-6" aria-hidden />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] border-l border-border bg-background p-0">
              <div className="flex flex-col h-full">
                <div className="flex items-center border-b p-4">
                  <span className="font-serif text-xl font-bold">UNITED 42</span>
                </div>
                <div className="flex-1 overflow-y-auto py-4">
                  {[
                    { label: "Home", to: "/" },
                    { label: "Shop", to: "/shop", search: {} },
                    { label: "Brands", to: "/brands" },
                    { label: "Categories", to: "/categories" },
                    { label: "Promotions", to: "/promotions" },
                    { label: "Wholesale", to: "/wholesale" },
                    { label: "Journal", to: "/articles" },
                    { label: "About", to: "/about" },
                    { label: "Contact", to: "/contact" },
                    { label: "Favorites", to: "/account/favorites" },
                    { label: "Track Order", to: "/account/orders" },
                    { label: "Account", to: profileLink },
                  ].map((item) => (
                    <Link
                      key={item.label}
                      to={item.to as any}
                      search={(item as any).search}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] border-b border-border/40 transition-colors hover:bg-secondary/60"
                    >
                      {item.label}
                      <ChevronRight className="h-3 w-3 text-muted-foreground" />
                    </Link>
                  ))}
                  
                  {/* Mobile Search */}
                  <div className="p-6">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input 
                        type="text" 
                        placeholder="Search collection..."
                        className="w-full rounded-lg border border-border bg-secondary/50 py-3 pl-10 pr-4 text-sm outline-none transition-colors focus:border-primary"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            window.location.href = `/shop?searchTerm=${encodeURIComponent(e.currentTarget.value)}`;
                            setIsMobileMenuOpen(false);
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
      {/* Announcement Bar */}
      <div className="border-t border-border/50 bg-card/60 py-2 px-4 text-center text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase md:text-[11px]">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-center gap-2 md:gap-8">
          <span>Yangon-wide delivery · Retail & wholesale supply</span>
          <span aria-hidden className="hidden md:inline h-1 w-1 rounded-full bg-border" />
          <span className="flex items-center gap-2 min-h-[1em] min-w-[12ch]" aria-hidden={!rate}>
            {rate ? (
              <>
                <span className="opacity-70">Exchange Rate:</span>
                <span className="font-semibold text-primary">$1 USD = {formatMMK(rate)}</span>
              </>
            ) : null}
          </span>
          <span aria-hidden className="hidden md:inline h-1 w-1 rounded-full bg-border" />
          <span className="flex items-center gap-2">
            <span className="opacity-70">Manual Verification Required</span>
          </span>
        </div>
      </div>

    </header>
  );
}
