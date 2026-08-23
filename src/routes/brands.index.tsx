import { createFileRoute } from "@tanstack/react-router";
import { brands } from "@/data/brands";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/brands/")({
  component: BrandsPage,
});

function BrandsPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-24 space-y-16">
      <div className="max-w-xl mx-auto text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-serif font-bold italic">The Houses</h1>
        <p className="text-muted-foreground uppercase tracking-widest text-[10px] font-bold">Heritage, craft, and prestige</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {brands.map((brand) => (
          <Link 
            key={brand.slug}
            to="/brands/$slug"
            params={{ slug: brand.slug }}
            className="group premium-card p-12 rounded-2xl flex flex-col items-center justify-center text-center space-y-8 hover:border-primary/40 transition-all border border-white/5 h-[320px]"
          >
            <div className="w-24 h-24 flex items-center justify-center grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110">
              <img 
                src={brand.logo} 
                alt={brand.name} 
                className="max-w-full max-h-full object-contain"
              />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-serif font-bold uppercase tracking-widest">{brand.name}</h3>
              <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em]">{brand.origin}</p>
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold uppercase tracking-widest text-primary">
              View Collection
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
