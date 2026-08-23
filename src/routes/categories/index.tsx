import { createFileRoute, Link } from '@tanstack/react-router';
import { categories } from '@/data/categories';
import { products } from '@/data/products';

export const Route = createFileRoute('/categories/')({
  component: CategoriesPage,
});

function CategoriesPage() {
  return (
    <div className="container py-12">
      <nav className="flex mb-8 text-xs text-muted-foreground uppercase tracking-widest gap-2">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <span>/</span>
        <span className="text-foreground font-bold">Categories</span>
      </nav>

      <h1 className="text-4xl md:text-5xl font-serif mb-4">Shop by Spirit</h1>
      <p className="text-muted-foreground max-w-2xl mb-12">
        From the peated whiskies of Scotland to the artisanal Baijiu of China, 
        find your perfect pour.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {categories.map(category => {
          const productCount = products.filter(p => p.categorySlug === category.slug).length;
          return (
            <Link 
              key={category.id}
              to="/categories/$slug"
              params={{ slug: category.slug }}
              className="group p-8 rounded-3xl bg-surface border border-border hover:border-primary transition-all duration-500 flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-2xl font-serif text-primary italic">{category.name[0]}</span>
              </div>
              <h2 className="text-xl font-serif mb-2 group-hover:text-primary transition-colors">{category.name}</h2>
              <span className="text-xs text-muted-foreground uppercase tracking-widest">{productCount} Selections</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
