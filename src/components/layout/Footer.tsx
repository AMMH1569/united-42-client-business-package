import { Link } from "@tanstack/react-router";
import { Phone, Facebook, Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-background pt-20 pb-10">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-4 lg:gap-16">
          {/* Column 1: Brand */}
          <div className="space-y-6">
            <h3 className="font-serif text-3xl font-bold tracking-tighter">UNITED 42</h3>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground italic">
              International spirits and beverage essentials for retail and wholesale customers across Myanmar. Delivering excellence, verified manually.
            </p>
            <div className="flex gap-4">
              <a
                href="https://www.facebook.com/united42liquorstore"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="UNITED 42 on Facebook"
                className="p-2 rounded-full border border-border/40 text-muted-foreground transition-colors hover:text-accent hover:border-accent/40"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="viber://chat?number=+9595092762"
                aria-label="Chat with UNITED 42 on Viber"
                className="p-2 rounded-full border border-border/40 text-muted-foreground transition-colors hover:text-accent hover:border-accent/40"
              >
                <span className="flex h-4 w-4 items-center justify-center text-[8px] font-bold">V</span>
              </a>
            </div>
          </div>

          {/* Column 2: Shop */}
          <div className="space-y-6">
            <h4 className="text-[10px] font-bold tracking-[0.3em] text-primary uppercase">Shop Collection</h4>
            <ul className="space-y-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <li><Link to="/shop" search={{}} className="hover:text-accent transition-colors">All Products</Link></li>
              <li><Link to="/brands" className="hover:text-accent transition-colors">Featured Brands</Link></li>
              <li><Link to="/categories" className="hover:text-accent transition-colors">Categories</Link></li>
              <li><Link to="/promotions" className="hover:text-accent transition-colors">Promotions</Link></li>
              <li><Link to="/wholesale" className="hover:text-accent transition-colors">Wholesale Portal</Link></li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="space-y-6">
            <h4 className="text-[10px] font-bold tracking-[0.3em] text-primary uppercase">Information</h4>
            <ul className="space-y-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <li><Link to="/about" className="hover:text-accent transition-colors">About UNITED 42</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition-colors">Contact Us</Link></li>
              <li><Link to="/faq" className="hover:text-accent transition-colors">FAQ</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-accent transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service" className="hover:text-accent transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="space-y-6">
            <h4 className="text-[10px] font-bold tracking-[0.3em] text-primary uppercase">Direct Contact</h4>
            <ul className="space-y-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-accent" />
                <a href="tel:+9595092762" className="hover:text-accent transition-colors">+95 9 509 2762</a>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[8px] text-accent-foreground">V</span>
                <a href="viber://chat?number=+9595092762" className="hover:text-accent transition-colors">Viber: +95 9 509 2762</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-accent" />
                <span>orders@united42.shop</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 mt-0.5 text-accent" />
                <span className="leading-relaxed">Yangon, Myanmar</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-20 border-t border-border/20 pt-10 flex flex-col md:flex-row items-center justify-between gap-6 text-[9px] md:text-[10px] text-muted-foreground uppercase tracking-[0.2em]">
          <p>© {new Date().getFullYear()} UNITED 42. PREMIUM SPIRITS & BEVERAGES.</p>
          <div className="flex items-center gap-4 bg-accent/5 px-6 py-2 rounded-full border border-accent/10">
            <span className="text-accent font-bold italic">Manual Payment Verification</span>
            <span className="w-1 h-1 rounded-full bg-accent/40" />
            <span>Secure Yangon Delivery</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
