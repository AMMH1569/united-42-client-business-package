import { Link } from "@tanstack/react-router";
import { Wine, Facebook, Instagram, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-secondary/30 border-t border-white/5 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <Wine className="w-8 h-8 text-primary" />
              <span className="text-xl font-serif font-bold tracking-tighter uppercase">United 42</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Myanmar's premier destination for premium imported liquor, wine, and beverages. Quality guaranteed.
            </p>
          </div>

          <div>
            <h4 className="font-serif text-lg mb-6 text-foreground">Explore</h4>
            <ul className="space-y-4 text-sm text-muted-foreground font-medium uppercase tracking-wider">
              <li><Link to="/shop" className="hover:text-primary transition-colors">Shop All</Link></li>
              <li><Link to="/categories" className="hover:text-primary transition-colors">Categories</Link></li>
              <li><Link to="/brands" className="hover:text-primary transition-colors">Brands</Link></li>
              <li><Link to="/wholesale" className="hover:text-primary transition-colors">Wholesale Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg mb-6 text-foreground">Support</h4>
            <ul className="space-y-4 text-sm text-muted-foreground font-medium uppercase tracking-wider">
              <li><Link to="/track" className="hover:text-primary transition-colors">Track Order</Link></li>
              <li><Link to="/faq" className="hover:text-primary transition-colors">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
              <li><Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg mb-6 text-foreground">Follow Us</h4>
            <div className="flex gap-4">
              <a href="#" className="p-3 bg-white/5 rounded-full hover:bg-primary/20 transition-colors"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="p-3 bg-white/5 rounded-full hover:bg-primary/20 transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="p-3 bg-white/5 rounded-full hover:bg-primary/20 transition-colors"><Twitter className="w-5 h-5" /></a>
            </div>
            <div className="mt-8">
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-2">Subscribe for updates</p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Email address" 
                  className="bg-white/5 border border-white/10 px-4 py-2 text-sm rounded-md focus:outline-none focus:border-primary w-full"
                />
                <button className="bg-primary text-primary-foreground px-4 py-2 text-sm font-bold rounded-md">Join</button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground uppercase tracking-[0.2em]">
          <p>© 2026 United 42 Beverages. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms & Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
