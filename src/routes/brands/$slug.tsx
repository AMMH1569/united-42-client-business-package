import { createFileRoute, Link, useParams } from '@tanstack/react-router';
import { products } from '@/data/products';
import { brands } from '@/data/brands';
import { ProductCard } from '@/components/ProductCard';

export const Route = createFileRoute('/brands/$slug')({
  component: BrandDetail,
});

function BrandDetail() {
  const { slug } = useParams({ from: '/brands/$slug' });
  const brand = brands.find(b => b.slug === slug);
  const filteredProducts = products.filter(p => p.brandSlug === slug);

  if (!brand) return <div className="container py-32 text-center">Brand not found</div>;

  return (
    <div className="flex flex-col min-h-screen">
      <div className="bg-surface border-b border-border py-16">
        <div className="container">
          <nav className="flex mb-6 text-xs text-muted-foreground uppercase tracking-widest gap-2">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <span>/</span>
            <Link to="/brands" className="hover:text-primary transition-colors">Brands</Link>
            <span>/</span>
            <span className="text-foreground font-bold">{brand.name}</span>
          </nav>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <span className="text-primary font-bold tracking-[0.2em] uppercase text-xs mb-4 block">Distillery & House</span>
              <h1 className="text-5xl md:text-6xl font-serif mb-6">{brand.name}</h1>
              <p className="text-muted-foreground text-lg leading-relaxed">
                {brand.description} Originating from {brand.origin}, this distillery is world-renowned for its dedication to quality and tradition.
              </p>
            </div>
            <div className="text-right">
               <span className="text-sm text-muted-foreground uppercase tracking-widest block mb-1">Collection Size</span>
               <span className="text-3xl font-serif text-primary">{filteredProducts.length} Selections</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-16">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        
        {filteredProducts.length === 0 && (
          <div className="text-center py-32 bg-surface rounded-3xl border border-dashed border-border">
            <p className="text-muted-foreground">No products currently available for this brand.</p>
          </div>
        )}
      </div>
    </div>
  );
}
