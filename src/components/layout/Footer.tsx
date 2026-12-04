import { Link } from "@tanstack/react-router";
import { Phone, Facebook, Mail, MapPin } from "lucide-react";

function ViberIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4.7 3.8C6.28 2.35 9.12 2 12 2s5.72.35 7.3 1.8C20.86 5.24 21.25 7.77 21.25 12s-.39 6.76-1.95 8.2C17.72 21.65 14.88 22 12 22c-.64 0-1.29-.02-1.92-.06L6.3 23.38c-.55.21-1.12-.25-1.02-.83l.58-3.33c-.45-.22-.84-.49-1.16-.78C3.14 17 2.75 14.23 2.75 12s.39-6.76 1.95-8.2Z"
        fill="currentColor"
      />
      <path
        d="M8.45 7.25c-.42-.1-.82.18-.9.6-.46 2.6.45 5.25 2.5 7.27a8.35 8.35 0 0 0 5.87 2.42c.48 0 .95-.04 1.42-.13.42-.08.68-.49.58-.91l-.52-2.17a.78.78 0 0 0-.82-.58l-1.75.14a.78.78 0 0 0-.62.4l-.45.83a5.67 5.67 0 0 1-2.4-1.48 5.73 5.73 0 0 1-1.49-2.4l.84-.45c.21-.12.36-.34.38-.59l.14-1.75a.78.78 0 0 0-.58-.82L8.45 7.25Z"
        fill="hsl(var(--background))"
      />
      <path
        d="M14.2 6.45c1.87.35 3.01 1.54 3.26 3.33M13.77 8.4c.91.2 1.43.76 1.58 1.67M13.3 4.35c3.19.45 5.18 2.47 5.54 5.66"
        stroke="hsl(var(--background))"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t bg-background pt-20 pb-10">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-4 lg:gap-16">
          {/* Column 1: Brand */}
          <div className="space-y-6">
            <h3 className="font-serif text-3xl font-bold tracking-tighter">UNITED 42</h3>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground italic">
              International spirits and beverage essentials for retail and wholesale customers
              across Myanmar. Delivering excellence, verified manually.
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
                <ViberIcon className="h-4 w-4" />
              </a>
              <a
                href="mailto:united424242@gmail.com"
                aria-label="Email UNITED 42"
                className="p-2 rounded-full border border-border/40 text-muted-foreground transition-colors hover:text-accent hover:border-accent/40"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Shop */}
          <div className="space-y-6">
            <h4 className="text-[10px] font-bold tracking-[0.3em] text-primary uppercase">
              Shop Collection
            </h4>
            <ul className="space-y-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <li>
                <Link to="/shop" search={{}} className="hover:text-accent transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/brands" className="hover:text-accent transition-colors">
                  Featured Brands
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-accent transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link to="/promotions" className="hover:text-accent transition-colors">
                  Promotions
                </Link>
              </li>
              <li>
                <Link to="/wholesale" className="hover:text-accent transition-colors">
                  Wholesale Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="space-y-6">
            <h4 className="text-[10px] font-bold tracking-[0.3em] text-primary uppercase">
              Information
            </h4>
            <ul className="space-y-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <li>
                <Link to="/about" className="hover:text-accent transition-colors">
                  About UNITED 42
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-accent transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-accent transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-accent transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-of-service" className="hover:text-accent transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="space-y-6">
            <h4 className="text-[10px] font-bold tracking-[0.3em] text-primary uppercase">
              Direct Contact
            </h4>
            <ul className="space-y-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-accent" />
                <a href="tel:+9595092762" className="hover:text-accent transition-colors">
                  +95 9 509 2762
                </a>
              </li>
              <li className="flex items-center gap-3">
                <ViberIcon className="h-4 w-4 text-accent" />
                <a
                  href="viber://chat?number=+9595092762"
                  className="hover:text-accent transition-colors"
                >
                  Viber: +95 9 509 2762
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-accent" />
                <a
                  href="mailto:united424242@gmail.com"
                  className="hover:text-accent transition-colors"
                >
                  united424242@gmail.com
                </a>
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
