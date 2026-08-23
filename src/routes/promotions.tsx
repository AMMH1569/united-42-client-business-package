import { createFileRoute, Link } from '@tanstack/react-router';
import { products } from '@/data/products';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Sparkles, Percent } from 'lucide-react';

export const Route = createFileRoute('/promotions')({
  component: PromotionsPage,
  head: () => ({
    title: 'Promotions & Special Offers | UNITED 42',
    meta: [
      { name: 'description', content: 'Exclusive deals and rare finds from UNITED 42. Save up to 18% with our volume-based wholesale pricing.' },
      { property: 'og:title', content: 'Promotions & Special Offers | UNITED 42' },
      { property: 'og:description', content: 'Discover curated premium spirits at exceptional value.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' }
    ],
  }),
});

function PromotionsPage() {
  const promotionProducts = products.filter(p => p.isFeatured).slice(0, 8);

  return (
    <div className="flex flex-col min-h-screen">
      <div className="bg-[#1a1512] py-20 border-b border-border relative overflow-hidden">
        <div className="container relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-primary/20 border border-primary/30 text-primary text-[10px] font-bold uppercase tracking-[0.2em] mb-6">
            <Sparkles className="h-3 w-3" /> Special Offers
          </div>
          <h1 className="text-5xl md:text-7xl font-serif mb-6 italic">Rare Finds & Deals</h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-lg">
            Curated selections at exceptional value. Limited stock available 
            for these exclusive promotions.
          </p>
        </div>
      </div>

      <div className="container py-16">
        <div className="flex items-center justify-between mb-12">
           <h2 className="text-3xl font-serif">Featured Offers</h2>
           <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-widest">
             <Percent className="h-4 w-4" /> Save up to 18% at volume
           </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
          {promotionProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-24 p-12 rounded-3xl bg-surface border border-border flex flex-col md:flex-row items-center justify-between gap-8">
           <div className="max-w-xl">
              <h2 className="text-3xl font-serif mb-4">Unlock Wholesale Value</h2>
              <p className="text-muted-foreground leading-relaxed">
                Remember, all products qualify for significant savings when purchased 
                in quantities of 24 or more. Perfect for weddings, events, or restocking.
              </p>
           </div>
           <Button asChild className="h-14 px-10 rounded-full text-md font-bold shrink-0">
             <Link to="/wholesale">Learn About Wholesale</Link>
           </Button>
        </div>
      </div>
    </div>
  );
}
