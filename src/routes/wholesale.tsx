import { createFileRoute } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/wholesale')({
  component: WholesalePage,
  head: () => ({
    title: 'Wholesale & Trade | UNITED 42',
    meta: [
      { name: 'description', content: 'Premium beverage supply for bars, hotels, and retailers across Myanmar. Volume-based pricing and priority logistics.' },
      { property: 'og:title', content: 'Wholesale & Trade | UNITED 42' },
      { property: 'og:description', content: 'Unlock professional pricing and supply solutions for your business.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' }
    ],
  }),
});

function WholesalePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <div className="relative py-24 md:py-32 overflow-hidden bg-[#1a1512] border-b border-border">
        <div className="container relative z-10">
          <div className="max-w-3xl">
            <span className="text-primary font-bold tracking-[0.2em] uppercase text-xs mb-6 block">Professional Supply Partner</span>
            <h1 className="text-5xl md:text-8xl font-serif mb-8 leading-tight italic">Wholesale<br />Solutions.</h1>
            <p className="text-muted-foreground max-w-xl text-lg md:text-xl leading-relaxed mb-12">
              Direct supply for bars, hotels, and retailers across Myanmar. 
              Unlock volume-based pricing, dedicated account management, and priority logistics.
            </p>
            <div className="flex flex-wrap gap-4">
               <Button className="h-14 px-10 rounded-full text-md font-bold bg-primary text-primary-foreground hover:bg-primary/90">Inquire Now</Button>
               <Button variant="outline" className="h-14 px-10 rounded-full text-md font-bold border-primary text-primary hover:bg-primary/10 transition-colors">Download Price List</Button>
            </div>
          </div>
        </div>
        
        {/* Abstract Background Element */}
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none hidden lg:block">
           <img 
            src="https://images.unsplash.com/photo-1597290282695-edc43d0e7129?q=80&w=1200" 
            alt="Wholesale background" 
            className="w-full h-full object-cover grayscale"
           />
           <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#1a1512]" />
        </div>
      </div>

      <div className="container py-24 md:py-32">
        <div className="grid md:grid-cols-2 gap-24 items-center mb-32">
           <div>
             <h2 className="text-4xl md:text-5xl font-serif mb-8">Why Partner With UNITED 42?</h2>
             <div className="space-y-12">
                <div className="flex gap-6">
                  <div className="w-12 h-12 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-serif text-xl italic">01</div>
                  <div>
                    <h3 className="text-xl font-bold mb-3 tracking-wide uppercase">Tiered Pricing</h3>
                    <p className="text-muted-foreground leading-relaxed">Our dynamic pricing model automatically applies wholesale rates starting at just 24 units. Save significantly on your high-turnover inventory.</p>
                  </div>
                </div>
                <div className="flex gap-6">
                  <div className="w-12 h-12 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-serif text-xl italic">02</div>
                  <div>
                    <h3 className="text-xl font-bold mb-3 tracking-wide uppercase">Guaranteed Authenticity</h3>
                    <p className="text-muted-foreground leading-relaxed">We source directly from global distilleries and authorized distributors, ensuring every bottle in your venue is 100% authentic.</p>
                  </div>
                </div>
                <div className="flex gap-6">
                  <div className="w-12 h-12 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-serif text-xl italic">03</div>
                  <div>
                    <h3 className="text-xl font-bold mb-3 tracking-wide uppercase">Priority Distribution</h3>
                    <p className="text-muted-foreground leading-relaxed">Wholesale partners receive dedicated delivery slots and temperature-controlled logistics to maintain product integrity during transit.</p>
                  </div>
                </div>
             </div>
           </div>
           <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-border group">
             <img 
               src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=1000" 
               alt="Bar setup" 
               className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
             />
             <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
             <div className="absolute bottom-12 left-12 right-12 p-8 bg-surface/90 backdrop-blur-md rounded-2xl border border-primary/20">
               <p className="text-primary italic font-serif text-lg mb-2">"UNITED 42 has transformed our beverage program with their consistent supply and professional service."</p>
               <p className="text-xs font-bold uppercase tracking-widest">— Beverage Director, The Strand Yangon</p>
             </div>
           </div>
        </div>

        <div className="p-16 md:p-24 rounded-[3rem] bg-surface border border-border relative overflow-hidden text-center">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
          <h2 className="text-4xl md:text-6xl font-serif mb-8 italic">Ready to elevate your supply chain?</h2>
          <p className="text-muted-foreground mb-12 max-w-2xl mx-auto text-lg">
            Connect with our wholesale trade team to discuss customized logistics, 
            recurring orders, and volume allocations for rare spirits.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
             <Button className="h-16 px-12 rounded-full text-lg font-bold">Apply for Trade Account</Button>
             <Button variant="outline" className="h-16 px-12 rounded-full text-lg font-bold">Speak with a Specialist</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
