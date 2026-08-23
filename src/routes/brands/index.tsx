import { createFileRoute, Link } from '@tanstack/react-router';
import { brands } from '@/data/brands';
import { products } from '@/data/products';

export const Route = createFileRoute('/brands/')({
  component: BrandsPage,
});

function BrandsPage() {
  return (
    <div className="container py-12">
      <nav className="flex mb-8 text-xs text-muted-foreground uppercase tracking-widest gap-2">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <span>/</span>
        <span className="text-foreground font-bold">Brands</span>
      </nav>

      <h1 className="text-4xl md:text-5xl font-serif mb-4">Our Distilleries</h1>
      <p className="text-muted-foreground max-w-2xl mb-12">
        We partner with the world's most prestigious spirits houses to bring you authentic, 
        premium beverages.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {brands.map(brand => {
          const productCount = products.filter(p => p.brandSlug === brand.slug).length;
          return (
            <Link 
              key={brand.id}
              to="/brands/$slug"
              params={{ slug: brand.slug }}
              className="group p-8 rounded-3xl bg-surface border border-border hover:border-primary transition-all duration-500 hover:-translate-y-1"
            >
              <span className="text-[10px] text-primary font-bold tracking-[0.2em] uppercase mb-4 block">{brand.origin}</span>
              <h2 className="text-3xl font-serif mb-4 group-hover:text-primary transition-colors">{brand.name}</h2>
              <p className="text-sm text-muted-foreground mb-8 line-clamp-2">
                Premium collection from the renowned spirits house in {brand.origin}.
              </p>
              <div className="flex justify-between items-center pt-4 border-t border-border/50">
                <span className="text-xs font-bold uppercase tracking-widest">{productCount} Products</span>
                <span className="text-primary text-xs font-bold uppercase tracking-widest group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  View Collection →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
