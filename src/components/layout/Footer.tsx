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
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12.007 2c-4.33 0-8.27 1.58-9.78 3.92C1.14 7.36.61 9.2.61 11.45c0 2.36.6 4.5 1.72 6.18.3.44.48.95.48 1.5v2.25c0 .83.67 1.5 1.5 1.5h.75c.83 0 1.5-.67 1.5-1.5V18.5c0-.28.22-.5.5-.5h1.25c2.48 0 4.75-.9 6.5-2.4 1.92-1.64 3.12-3.97 3.12-6.56 0-3.86-3.64-7-8.12-7zm-2.38 4.25c.28 0 .5.22.5.5v.75c0 .28-.22.5-.5.5-.83 0-1.5.67-1.5 1.5v.75c0 .28-.22.5-.5.5h-.75c-.28 0-.5-.22-.5-.5V8.5c0-1.66 1.34-3 3-3zm4.5 0c1.66 0 3 1.34 3 3v1.25c0 .28-.22.5-.5.5h-.75c-.28 0-.5-.22-.5-.5V8.5c0-.83-.67-1.5-1.5-1.5-.28 0-.5-.22-.5-.5v-.75c0-.28.22-.5.5-.5zm-6 4.5c.28 0 .5.22.5.5v.75c0 .28-.22.5-.5.5-.28 0-.5.22-.5.5v.75c0 .28.22.5.5.5h.75c.28 0 .5.22.5.5v.75c0 .28-.22.5-.5.5h-.75c-1.24 0-2.25-1.01-2.25-2.25V11.5c0-.97.79-1.75 1.75-1.75zm7.5 0c.97 0 1.75.78 1.75 1.75v1.25c0 1.24-1.01 2.25-2.25 2.25h-.75c-.28 0-.5-.22-.5-.5v-.75c0-.28.22-.5.5-.5h.75c.28 0 .5-.22.5-.5v-.75c0-.28-.22-.5-.5-.5-.28 0-.5-.22-.5-.5v-.75c0-.28.22-.5.5-.5z"/>
                </svg>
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
