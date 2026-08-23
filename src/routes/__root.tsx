import {
  Outlet,
  Link,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import appCss from "../styles.css?url";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "UNITED 42 | Premium Imported Liquor Myanmar" },
      { name: "description", content: "Premium imported liquor & beverage supplier in Myanmar. Dark editorial storefront for fine spirits." },
      { property: "og:title", content: "UNITED 42 | Premium Imported Liquor Myanmar" },
      { property: "og:description", content: "Premium imported liquor & beverage supplier in Myanmar. Dark editorial storefront for fine spirits." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap" },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body className="antialiased selection:bg-primary selection:text-primary-foreground">
        {children}
        <Toaster position="bottom-right" theme="dark" closeButton />
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">
          <Outlet />
        </main>
        <Footer />
      </div>
    </QueryClientProvider>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-20 items-center justify-between px-4 max-w-7xl mx-auto">
        <nav className="hidden md:flex gap-8 text-[11px] uppercase tracking-widest font-medium">
          <Link to="/" className="hover:text-primary transition-colors">Shop</Link>
          <Link to="/" className="hover:text-primary transition-colors">Categories</Link>
          <Link to="/" className="hover:text-primary transition-colors">Brands</Link>
          <Link to="/" className="hover:text-primary transition-colors text-primary">Wholesale</Link>
        </nav>
        
        <Link to="/" className="absolute left-1/2 -translate-x-1/2">
          <h1 className="text-3xl font-serif font-bold tracking-tight">UNITED 42</h1>
        </Link>
        
        <div className="flex items-center gap-6">
           <button className="hover:text-primary transition-colors">
             <SearchIcon className="w-5 h-5" />
           </button>
           <Link to="/" className="hover:text-primary transition-colors relative">
             <ShoppingCartIcon className="w-5 h-5" />
             <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">0</span>
           </Link>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border mt-20 pt-20 pb-10 bg-card">
      <div className="container max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="space-y-6">
          <h2 className="text-2xl font-serif font-bold italic">UNITED 42</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Curating the world's finest imports for Myanmar's discerning palate. Authentic, reliable, and premium.
          </p>
        </div>
        <div>
          <span className="eyebrow">Shop</span>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-primary transition-colors">All Collections</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Best Sellers</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">New Arrivals</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Special Offers</Link></li>
          </ul>
        </div>
        <div>
          <span className="eyebrow">Company</span>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-primary transition-colors">About Us</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Contact</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">FAQ</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Wholesale</Link></li>
          </ul>
        </div>
        <div>
          <span className="eyebrow">Support</span>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-primary transition-colors">Track Order</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Shipping Policy</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Terms of Service</Link></li>
            <li><Link to="/" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="container max-w-7xl mx-auto px-4 mt-20 pt-8 border-t border-border/40 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] uppercase tracking-widest text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} UNITED 42. ALL RIGHTS RESERVED.</p>
        <div className="flex gap-8">
          <Link to="/" className="hover:text-primary transition-colors">Instagram</Link>
          <Link to="/" className="hover:text-primary transition-colors">Facebook</Link>
          <Link to="/" className="hover:text-primary transition-colors">Viber</Link>
        </div>
      </div>
    </footer>
  );
}

function SearchIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
  );
}

function ShoppingCartIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
  );
}
