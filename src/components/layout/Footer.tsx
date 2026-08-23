import { Link } from "@tanstack/react-router";
import { Phone, Facebook, Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-background pt-16 pb-8">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-4 lg:gap-8">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <h3 className="font-serif text-2xl font-bold">UNITED 42</h3>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Premium retail and wholesale international liquor supplier in Myanmar. Delivering excellence across Yangon.
            </p>
          </div>

          {/* Column 2: Shop */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold tracking-wider text-primary uppercase">Shop</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/shop" className="hover:text-primary transition-colors">All Products</Link></li>
              <li><Link to="/brands" className="hover:text-primary transition-colors">Brands</Link></li>
              <li><Link to="/categories" className="hover:text-primary transition-colors">Categories</Link></li>
              <li><Link to="/promotions" className="hover:text-primary transition-colors">Promotions</Link></li>
              <li><Link to="/wholesale" className="hover:text-primary transition-colors">Wholesale</Link></li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold tracking-wider text-primary uppercase">Information</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/about" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
              <li><Link to="/about" className="hover:text-primary transition-colors">FAQ</Link></li>
              <li><Link to="/account" className="hover:text-primary transition-colors">Track Order</Link></li>
              <li><Link to="/account" className="hover:text-primary transition-colors">My Account</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold tracking-wider text-primary uppercase">Contact</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-primary" />
                <span>+95 9 123 456 789</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-primary" />
                <span>Viber: +95 9 123 456 789</span>
              </li>
              <li className="flex items-center gap-3">
                <Facebook className="h-4 w-4 text-primary" />
                <span>UNITED 42 Myanmar</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-primary" />
                <span>info@united42.shop</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 mt-0.5 text-primary" />
                <span>Yangon, Myanmar</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 border-t border-border/50 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] md:text-xs text-muted-foreground uppercase tracking-widest">
          <p>© {new Date().getFullYear()} UNITED 42. ALL RIGHTS RESERVED.</p>
          <p className="text-center font-medium">Payment is manually verified before order dispatch.</p>
          <div className="flex gap-4">
            <Link to="/about" className="hover:text-primary">Privacy</Link>
            <Link to="/about" className="hover:text-primary">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
