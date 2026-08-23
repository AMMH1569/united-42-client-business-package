import { createFileRoute, Link, useParams } from '@tanstack/react-router';
import { products } from '@/data/products';
import { categories } from '@/data/categories';
import { ProductCard } from '@/components/ProductCard';

export const Route = createFileRoute('/categories/$slug')({
  component: CategoryDetail,
});

function CategoryDetail() {
  const { slug } = useParams({ from: '/categories/$slug' });
  const category = categories.find(c => c.slug === slug);
  const filteredProducts = products.filter(p => p.categorySlug === slug);

  if (!category) return <div className="container py-32 text-center">Category not found</div>;

  return (
    <div className="flex flex-col min-h-screen">
      <div className="bg-surface border-b border-border py-16">
        <div className="container">
          <nav className="flex mb-6 text-xs text-muted-foreground uppercase tracking-widest gap-2">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <span>/</span>
            <Link to="/categories" className="hover:text-primary transition-colors">Categories</Link>
            <span>/</span>
            <span className="text-foreground font-bold">{category.name}</span>
          </nav>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <span className="text-primary font-bold tracking-[0.2em] uppercase text-xs mb-4 block">Collection Category</span>
              <h1 className="text-5xl md:text-6xl font-serif mb-6">{category.name}</h1>
              <p className="text-muted-foreground text-lg leading-relaxed">
                {category.description}
              </p>
            </div>
            <div className="text-right">
               <span className="text-sm text-muted-foreground uppercase tracking-widest block mb-1">Products</span>
               <span className="text-3xl font-serif text-primary">{filteredProducts.length} Items</span>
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
            <p className="text-muted-foreground">No products found in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
}
