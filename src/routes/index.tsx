import { createFileRoute, Link } from '@tanstack/react-router';
import { products } from '@/data/products';
import { categories } from '@/data/categories';
import { brands } from '@/data/brands';
import { formatUSD, formatMMK, startingPrice, savingsPercent, bestPrice } from '@/lib/pricing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, ShoppingCart, Heart, Menu, ArrowRight, ShieldCheck, Truck, Percent, X } from 'lucide-react';
import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useCart } from '@/hooks/useCart';
import { useFavorites } from '@/hooks/useFavorites';
import { ProductCard } from '@/components/ProductCard';

export const Route = createFileRoute('/')({
  component: Index,
  head: () => ({
    title: 'UNITED 42 | Premium Liquor & Beverage Supply Myanmar',
    meta: [
      { name: 'description', content: 'Myanmar\'s premier dark editorial storefront for premium liquor and beverages. Wholesale supply for bars, hotels, and retailers.' },
      { property: 'og:title', content: 'UNITED 42 | Premium Liquor & Beverage Supply' },
      { property: 'og:description', content: 'The finest selection of spirits, wines, and wholesale beverage solutions in Myanmar.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' }
    ],
  }),
});

function Index() {
  const featuredProducts = products.filter(p => p.isFeatured).slice(0, 8);
  const { items } = useCart();
  const { favorites } = useFavorites();
  const [searchQuery, setSearchQuery] = useState('');
  
  return (
    <div className="flex flex-col min-h-screen">
      {/* Announcement Bar */}
      <div className="bg-primary text-primary-foreground py-2 text-center text-sm font-medium">
        Free delivery on orders over $500 • Wholesale pricing available for bulk orders
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container flex h-20 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/" className="text-2xl font-serif font-bold text-primary">
              UNITED <span className="text-foreground">42</span>
            </Link>
            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
              <Link to="/" className="hover:text-primary transition-colors">Home</Link>
              <Link to="/shop" search={{ sort: 'featured' }} className="hover:text-primary transition-colors">Shop</Link>
              <Link to="/brands" className="hover:text-primary transition-colors">Brands</Link>
              <Link to="/categories" className="hover:text-primary transition-colors">Categories</Link>
              <Link to="/promotions" className="hover:text-primary transition-colors">Promotions</Link>
              <Link to="/wholesale" className="hover:text-primary transition-colors">Wholesale</Link>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Search className="h-5 w-5" />
            </Button>
            <Button asChild variant="ghost" size="icon" className="h-9 w-9 relative">
              <Link to="/favorites">
                <Heart className="h-5 w-5" />
                {favorites.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {favorites.length}
                  </span>
                )}
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" className="h-9 w-9 relative">
              <Link to="/cart">
                <ShoppingCart className="h-5 w-5" />
                {items.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {items.length}
                  </span>
                )}
              </Link>
            </Button>
            
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden h-9 w-9">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 bg-background border-r border-border p-0">
                <div className="flex flex-col h-full">
                  <div className="p-6 border-b border-border">
                    <Link to="/" className="text-2xl font-serif font-bold text-primary">
                      UNITED <span className="text-foreground">42</span>
                    </Link>
                  </div>
                  <nav className="flex-1 p-6 flex flex-col gap-6 text-lg font-serif">
                    <Link to="/" className="hover:text-primary transition-colors">Home</Link>
                    <Link to="/shop" search={{ sort: 'featured' }} className="hover:text-primary transition-colors">Shop</Link>
                    <Link to="/brands" className="hover:text-primary transition-colors">Brands</Link>
                    <Link to="/categories" className="hover:text-primary transition-colors">Categories</Link>
                    <Link to="/promotions" className="hover:text-primary transition-colors">Promotions</Link>
                    <Link to="/wholesale" className="hover:text-primary transition-colors">Wholesale</Link>
                    <Link to="/about" className="hover:text-primary transition-colors">About</Link>
                    <Link to="/contact" className="hover:text-primary transition-colors">Contact</Link>
                  </nav>
                  <div className="p-6 border-t border-border grid grid-cols-2 gap-4">
                    <Link to="/favorites" className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                      <Heart className="h-6 w-6" />
                      Favorites
                    </Link>
                    <Link to="/cart" className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                      <ShoppingCart className="h-6 w-6" />
                      Cart
                    </Link>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-t border-border px-4 py-2 flex items-center justify-between shadow-[0_-4px_10px_rgba(0,0,0,0.1)]">
        <Link to="/" className="flex flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
          <Menu className="h-5 w-5" />
          Home
        </Link>
        <Link to="/shop" search={{ sort: 'featured' }} className="flex flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
          <Search className="h-5 w-5" />
          Shop
        </Link>
        <Link to="/promotions" className="flex flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
          <Percent className="h-5 w-5" />
          Deals
        </Link>
        <Link to="/cart" className="flex flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors relative">
          <ShoppingCart className="h-5 w-5" />
          Cart
          {items.length > 0 && (
            <span className="absolute -top-1 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[8px] font-bold text-primary-foreground">
              {items.length}
            </span>
          )}
        </Link>
        <Link to="/favorites" className="flex flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors relative">
          <Heart className="h-5 w-5" />
          Favorites
          {favorites.length > 0 && (
            <span className="absolute -top-1 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[8px] font-bold text-primary-foreground">
              {favorites.length}
            </span>
          )}
        </Link>
      </div>

      <main>
        {/* Hero Section */}
        <section className="relative h-[80vh] flex items-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              src="https://images.unsplash.com/photo-1592750475338-74b7b21085ab?q=80&w=2000" 
              alt="Premium Spirits" 
              className="w-full h-full object-cover brightness-50"
            />
          </div>
          <div className="container relative z-10">
            <div className="max-w-2xl">
              <span className="text-primary font-medium tracking-widest uppercase mb-4 block">Exquisite Collection</span>
              <h1 className="text-5xl md:text-7xl font-serif mb-6 leading-tight">
                The Finest Spirits <br /> in Myanmar
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-lg">
                Discover our curated selection of premium whiskies, cognacs, and fine spirits sourced from the world's most renowned distilleries.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button asChild size="lg" className="rounded-full px-8">
                  <Link to="/shop" search={{ sort: 'featured' }}>Shop Collection</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="rounded-full px-8">
                  <Link to="/wholesale">Wholesale Inquiry</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="border-y border-border bg-surface">
          <div className="container py-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-serif font-bold text-primary mb-1">500+</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider">Premium Products</div>
            </div>
            <div>
              <div className="text-3xl font-serif font-bold text-primary mb-1">50+</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider">Global Brands</div>
            </div>
            <div>
              <div className="text-3xl font-serif font-bold text-primary mb-1">12</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider">Categories</div>
            </div>
            <div>
              <div className="text-3xl font-serif font-bold text-primary mb-1">24h</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider">Fast Delivery</div>
            </div>
          </div>
        </section>

        {/* Search & Categories */}
        <section className="container py-20">
          <div className="max-w-3xl mx-auto mb-16">
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                window.location.href = `/shop?q=${encodeURIComponent(searchQuery)}`;
              }}
              className="relative"
            >
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                placeholder="Search for a bottle, brand or category..." 
                className="h-14 pl-12 pr-4 bg-surface-2 border-border rounded-full text-lg"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button 
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </form>
          </div>

          <div className="flex flex-col gap-16">
            <div>
              <div className="flex items-end justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-serif mb-2">Shop by Category</h2>
                  <p className="text-muted-foreground">Explore our diverse range of spirits</p>
                </div>
                <Button variant="link" asChild className="text-primary p-0 h-auto">
                  <Link to="/categories" className="flex items-center gap-2">
                    View All <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {categories.slice(0, 6).map(cat => (
                  <Link 
                    key={cat.id} 
                    to="/categories/$slug"
                    params={{ slug: cat.slug }}
                    className="group relative aspect-square overflow-hidden rounded-xl bg-surface-2"
                  >
                    <img 
                      src={cat.image} 
                      alt={cat.name} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-60 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 flex items-center justify-center p-4">
                      <span className="text-lg font-serif text-center font-bold">{cat.name}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-end justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-serif mb-2">Featured Products</h2>
                  <p className="text-muted-foreground">Handpicked selections for our discerning customers</p>
                </div>
                <Button variant="link" asChild className="text-primary p-0 h-auto">
                  <Link to="/shop" search={{ sort: 'featured' }} className="flex items-center gap-2">
                    Shop All <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {featuredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-end justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-serif mb-2">Featured Brands</h2>
                  <p className="text-muted-foreground">The world's most prestigious distilleries</p>
                </div>
                <Button variant="link" asChild className="text-primary p-0 h-auto">
                  <Link to="/brands" className="flex items-center gap-2">
                    View All <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-8 opacity-60 grayscale hover:grayscale-0 transition-all">
                {brands.slice(0, 6).map(brand => (
                  <Link key={brand.id} to="/brands/$slug" params={{ slug: brand.slug }} className="hover:opacity-100 transition-opacity">
                    <span className="text-2xl font-serif font-bold italic tracking-tighter">{brand.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Editorial Block */}
        <section className="py-24 bg-surface border-y border-border overflow-hidden relative">
          <div className="absolute top-0 right-0 w-1/3 h-full opacity-10 pointer-events-none hidden lg:block">
             <img src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=1200" alt="Editorial bg" className="w-full h-full object-cover" />
             <div className="absolute inset-0 bg-gradient-to-l from-transparent to-surface" />
          </div>
          <div className="container relative z-10">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="relative aspect-square rounded-3xl overflow-hidden group">
                <img 
                  src="https://images.unsplash.com/photo-1598373182133-52452f7691ef?q=80&w=1200" 
                  alt="Editorial Focus"
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/20" />
              </div>
              <div className="space-y-8">
                <span className="text-primary font-bold tracking-[0.2em] uppercase text-xs">Curator's Selection</span>
                <h2 className="text-5xl md:text-7xl font-serif italic leading-tight">The Art of the <br />Double Cask.</h2>
                <p className="text-muted-foreground text-lg md:text-xl leading-relaxed max-w-lg">
                  Discover the complex interplay of American and European oak. A journey through flavor that redefines the Highland style.
                </p>
                <Button asChild className="h-16 px-12 rounded-full text-lg font-bold">
                  <Link to="/shop">Explore Collection</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* New Arrivals */}
        <section className="container py-20">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-serif mb-2">New Arrivals</h2>
              <p className="text-muted-foreground">The latest additions to our cellar</p>
            </div>
            <Button variant="link" asChild className="text-primary p-0 h-auto">
              <Link to="/shop" search={{ sort: 'newest' }} className="flex items-center gap-2">
                View All <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.slice(0, 4).map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Wholesale Banner */}
        <section className="container py-20">
          <div className="bg-primary rounded-3xl p-12 md:p-20 text-center text-primary-foreground relative overflow-hidden">
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-4xl md:text-5xl font-serif mb-6">Elevate Your Business</h2>
              <p className="text-lg opacity-90 mb-10">
                Join our wholesale program and unlock exclusive pricing, priority shipping, and dedicated support for your establishment.
              </p>
              <Button asChild size="lg" variant="secondary" className="rounded-full px-10 bg-background text-foreground hover:bg-background/90 border-none">
                <Link to="/wholesale">Apply for Wholesale</Link>
              </Button>
            </div>
            {/* Abstract decorative elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          </div>
        </section>

        {/* Service Promises */}
        <section className="container py-20 border-t border-border">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="flex flex-col items-center text-center gap-4">
              <div className="h-16 w-16 rounded-full bg-surface-2 flex items-center justify-center text-primary">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-serif">100% Authentic</h3>
              <p className="text-muted-foreground">Every bottle in our collection is guaranteed authentic, sourced directly from verified distributors.</p>
            </div>
            <div className="flex flex-col items-center text-center gap-4">
              <div className="h-16 w-16 rounded-full bg-surface-2 flex items-center justify-center text-primary">
                <Truck className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-serif">Island-wide Delivery</h3>
              <p className="text-muted-foreground">We offer fast and secure delivery across Myanmar, ensuring your order arrives in perfect condition.</p>
            </div>
            <div className="flex flex-col items-center text-center gap-4">
              <div className="h-16 w-16 rounded-full bg-surface-2 flex items-center justify-center text-primary">
                <Percent className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-serif">Volume Savings</h3>
              <p className="text-muted-foreground">Our transparent tiered pricing model means the more you buy, the more you save on every bottle.</p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-border pt-20 pb-10">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
            <div className="space-y-6">
              <Link to="/" className="text-2xl font-serif font-bold text-primary">
                UNITED <span className="text-foreground">42</span>
              </Link>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Myanmar's premier destination for fine spirits and premium beverage supply. We bring the world's best distilleries to your doorstep.
              </p>
              <div className="flex gap-4">
                <Button variant="outline" size="icon" className="h-9 w-9 rounded-full border-border">
                  <span className="sr-only">Facebook</span>
                  <div className="h-4 w-4 bg-muted-foreground rounded-sm" />
                </Button>
                <Button variant="outline" size="icon" className="h-9 w-9 rounded-full border-border">
                  <span className="sr-only">Viber</span>
                  <div className="h-4 w-4 bg-muted-foreground rounded-sm" />
                </Button>
              </div>
            </div>
            <div>
              <h4 className="font-serif text-lg mb-6">Shop</h4>
              <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
                <li><Link to="/shop" search={{ sort: 'featured' }} className="hover:text-primary transition-colors">All Products</Link></li>
                <li><Link to="/categories/$slug" params={{ slug: 'whisky' }} className="hover:text-primary transition-colors">Whisky</Link></li>
                <li><Link to="/categories/$slug" params={{ slug: 'cognac' }} className="hover:text-primary transition-colors">Cognac</Link></li>
                <li><Link to="/promotions" className="hover:text-primary transition-colors">Special Offers</Link></li>
                <li><Link to="/wholesale" className="hover:text-primary transition-colors">Wholesale</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-serif text-lg mb-6">Company & Legal</h4>
              <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
                <li><Link to="/about" className="hover:text-primary transition-colors">About Us</Link></li>
                <li><Link to="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
                <li><Link to="/faq" className="hover:text-primary transition-colors">FAQ</Link></li>
                <li><Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-serif text-lg mb-6">Reach Us</h4>
              <ul className="flex flex-col gap-4 text-sm text-muted-foreground">
                <li className="flex flex-col">
                  <span className="text-foreground font-medium">Phone</span>
                  <span>+95 9 123 456 789</span>
                </li>
                <li className="flex flex-col">
                  <span className="text-foreground font-medium">Email</span>
                  <span>hello@united42.com</span>
                </li>
                <li className="flex flex-col">
                  <span className="text-foreground font-medium">Address</span>
                  <span>42 Merchant Rd, Yangon, Myanmar</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
            <p>© {new Date().getFullYear()} UNITED 42. All rights reserved.</p>
            <p className="font-bold text-primary tracking-widest uppercase">Manual Payment Verification</p>
          </div>
        </div>
      </footer>
      <div className="h-16 lg:hidden" /> {/* Spacer for mobile bottom bar */}
    </div>
  );
}
