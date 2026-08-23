import { Link } from "@tanstack/react-router";
import { ShoppingCart, Heart, Search, Menu, User, Wine } from "lucide-react";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { useState } from "react";

export function Header() {
  const totalItems = useCart((state) => state.totalItems());
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <Wine className="w-8 h-8 text-primary" />
            <span className="text-xl font-serif font-bold tracking-tighter uppercase">United 42</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium uppercase tracking-wider">
            <Link to="/shop" activeProps={{ className: "text-primary" }} className="hover:text-primary transition-colors">Shop</Link>
            <Link to="/categories" activeProps={{ className: "text-primary" }} className="hover:text-primary transition-colors">Categories</Link>
            <Link to="/brands" activeProps={{ className: "text-primary" }} className="hover:text-primary transition-colors">Brands</Link>
            <Link to="/wholesale" activeProps={{ className: "text-primary" }} className="hover:text-primary transition-colors">Wholesale</Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-white/5 rounded-full transition-colors hidden sm:block">
            <Search className="w-5 h-5" />
          </button>
          
          <Link to="/favorites" className="p-2 hover:bg-white/5 rounded-full transition-colors relative">
            <Heart className="w-5 h-5" />
          </Link>

          <Link to="/cart" className="p-2 hover:bg-white/5 rounded-full transition-colors relative">
            <ShoppingCart className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center rounded-full">
                {totalItems}
              </span>
            )}
          </Link>

          <Link to="/profile" className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <User className="w-5 h-5" />
          </Link>

          <button 
            className="md:hidden p-2 hover:bg-white/5 rounded-full transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={cn(
        "fixed inset-0 top-16 bg-background z-40 md:hidden transition-transform duration-300",
        isMenuOpen ? "translate-x-0" : "translate-x-full"
      )}>
        <nav className="flex flex-col p-6 gap-6 text-lg font-serif uppercase tracking-widest">
          <Link to="/shop" onClick={() => setIsMenuOpen(false)}>Shop</Link>
          <Link to="/categories" onClick={() => setIsMenuOpen(false)}>Categories</Link>
          <Link to="/brands" onClick={() => setIsMenuOpen(false)}>Brands</Link>
          <Link to="/wholesale" onClick={() => setIsMenuOpen(false)}>Wholesale</Link>
          <Link to="/track" onClick={() => setIsMenuOpen(false)}>Track Order</Link>
        </nav>
      </div>
    </header>
  );
}
