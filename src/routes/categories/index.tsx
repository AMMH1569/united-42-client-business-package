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
              className="group relative aspect-[4/5] rounded-3xl overflow-hidden bg-surface border border-border hover:border-primary transition-all duration-500"
            >
              <img 
                src={category.image} 
                alt={category.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-8 flex flex-col justify-end items-center text-center">
                <h2 className="text-2xl font-serif mb-2 group-hover:text-primary transition-colors">{category.name}</h2>
                <span className="text-[10px] text-white/70 uppercase font-bold tracking-[0.2em]">{productCount} Selections</span>
              </div>
            </Link>
              <span className="text-xs text-muted-foreground uppercase tracking-widest">{productCount} Selections</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
