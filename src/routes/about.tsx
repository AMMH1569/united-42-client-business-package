import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/about')({
  component: AboutPage,
  head: () => ({
    title: 'Our Story | UNITED 42',
    meta: [
      { name: 'description', content: 'Learn about UNITED 42, Myanmar\'s premier online storefront for premium beverages and authentic spirits.' },
      { property: 'og:title', content: 'Our Story | UNITED 42' },
      { property: 'og:description', content: 'Elevating the Spirit of Myanmar through authenticity and luxury service.' },
      { property: 'og:type', content: 'website' },
    ],
  }),
});

function AboutPage() {
  return (
    <div className="container py-20 max-w-4xl">
      <nav className="flex mb-12 text-xs text-muted-foreground uppercase tracking-widest gap-2">
        <span>Home</span> <span>/</span> <span className="text-foreground font-bold">About</span>
      </nav>
      
      <h1 className="text-5xl md:text-6xl font-serif mb-12 leading-tight">
        Elevating the Spirit of Myanmar Since 2024.
      </h1>

      <div className="space-y-12 text-lg text-muted-foreground leading-relaxed">
        <p>
          UNITED 42 was founded on a simple premise: that the finest spirits in the world 
          should be accessible, authentic, and delivered with the care they deserve.
        </p>
        
        <div className="aspect-[21/9] rounded-3xl overflow-hidden bg-surface border border-border">
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-surface flex items-center justify-center">
             <span className="text-2xl font-serif text-primary italic">United in Quality</span>
          </div>
        </div>

        <p>
          Based in Yangon, we have grown from a boutique distributor into Myanmar's 
          premier online storefront for premium beverages. Our curators travel the globe 
          to source rare whiskies, award-winning cognacs, and artisanal spirits that 
          define their categories.
        </p>

        <div className="grid sm:grid-cols-2 gap-12 pt-12 border-t border-border">
          <div>
            <h3 className="text-xl font-serif text-foreground mb-4">Our Commitment</h3>
            <p className="text-sm">
              Authenticity is our cornerstone. Every bottle in our collection is 
              guaranteed to be genuine, imported through official channels, and 
              stored in climate-controlled environments.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-serif text-foreground mb-4">The Experience</h3>
            <p className="text-sm">
              Luxury is in the details. From our white-glove delivery service in 
              Yangon to our expert consultations for private collections, we strive 
              to exceed expectations at every touchpoint.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
