import { createFileRoute } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/wholesale')({
  component: WholesalePage,
});

function WholesalePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <div className="relative py-24 overflow-hidden bg-[#1a1512] border-b border-border">
        <div className="container relative z-10 text-center">
          <span className="text-primary font-bold tracking-[0.2em] uppercase text-xs mb-4 block">Professional Supply</span>
          <h1 className="text-5xl md:text-7xl font-serif mb-6">Wholesale Solutions</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Direct supply for bars, hotels, and retailers across Myanmar. 
            Unlock volume-based pricing and priority logistics.
          </p>
        </div>
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background" />
          <div className="grid grid-cols-4 gap-4 h-full p-4">
             {Array.from({length: 8}).map((_, i) => (
               <div key={i} className="bg-primary/20 rounded-xl" />
             ))}
          </div>
        </div>
      </div>

      <div className="container py-20">
        <div className="grid md:grid-cols-3 gap-12">
          <div className="space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <span className="text-xl font-serif">01</span>
            </div>
            <h3 className="text-2xl font-serif">Volume Tiers</h3>
            <p className="text-muted-foreground leading-relaxed">
              Our dynamic pricing model automatically applies wholesale rates at 24+ units. 
              No application required—just add to cart.
            </p>
          </div>
          <div className="space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <span className="text-xl font-serif">02</span>
            </div>
            <h3 className="text-2xl font-serif">Priority Logistics</h3>
            <p className="text-muted-foreground leading-relaxed">
              Wholesale orders receive dedicated handling and temperature-controlled 
              transport to ensure product integrity.
            </p>
          </div>
          <div className="space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <span className="text-xl font-serif">03</span>
            </div>
            <h3 className="text-2xl font-serif">Exclusive Access</h3>
            <p className="text-muted-foreground leading-relaxed">
              Partner accounts gain early access to rare allocations, new arrivals, 
              and limited edition releases.
            </p>
          </div>
        </div>

        <div className="mt-32 p-12 rounded-3xl bg-surface border border-border text-center">
          <h2 className="text-3xl font-serif mb-6">Request Wholesale Account</h2>
          <p className="text-muted-foreground mb-12 max-w-xl mx-auto">
            Looking for larger volumes or recurring stock? Connect with our trade team 
            for a custom proposal tailored to your business needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
             <Button className="h-14 px-10 rounded-full text-md font-bold">Contact Trade Team</Button>
             <Button variant="outline" className="h-14 px-10 rounded-full text-md font-bold">Download Catalog</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
