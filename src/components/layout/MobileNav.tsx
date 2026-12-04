import { Link } from "@tanstack/react-router";
import { Home, Grid, Tag, ShoppingCart, User } from "lucide-react";

export function MobileNav() {
  return (
    <nav className="fixed bottom-0 left-0 z-50 flex w-full items-center justify-around border-t bg-background/95 pb-safe backdrop-blur-md lg:hidden h-16">
      <Link
        to="/"
        className="flex flex-col items-center gap-1 p-2 text-muted-foreground [&.active]:text-primary"
      >
        <Home className="h-5 w-5" />
        <span className="text-[10px] font-medium uppercase tracking-tighter">Home</span>
      </Link>
      <Link
        to="/shop"
        search={{}}
        className="flex flex-col items-center gap-1 p-2 text-muted-foreground [&.active]:text-primary"
      >
        <Grid className="h-5 w-5" />
        <span className="text-[10px] font-medium uppercase tracking-tighter">Shop</span>
      </Link>
      <Link
        to="/promotions"
        className="flex flex-col items-center gap-1 p-2 text-muted-foreground [&.active]:text-primary"
      >
        <Tag className="h-5 w-5" />
        <span className="text-[10px] font-medium uppercase tracking-tighter">Deals</span>
      </Link>
      <Link
        to="/cart"
        className="flex flex-col items-center gap-1 p-2 text-muted-foreground [&.active]:text-primary relative"
      >
        <ShoppingCart className="h-5 w-5" />
        <span className="text-[10px] font-medium uppercase tracking-tighter">Cart</span>
        <span className="absolute top-1 right-2 flex h-3 w-3 items-center justify-center rounded-full bg-primary text-[8px] text-primary-foreground">
          0
        </span>
      </Link>
      <Link
        to="/account"
        className="flex flex-col items-center gap-1 p-2 text-muted-foreground [&.active]:text-primary"
      >
        <User className="h-5 w-5" />
        <span className="text-[10px] font-medium uppercase tracking-tighter">Account</span>
      </Link>
    </nav>
  );
}
