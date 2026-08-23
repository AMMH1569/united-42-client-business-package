import { createFileRoute } from "@tanstack/react-router";
import { categories } from "@/data/categories";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/categories/")({
  component: CategoriesPage,
});

function CategoriesPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-24 space-y-16">
      <div className="max-w-xl mx-auto text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-serif font-bold italic">The Collections</h1>
        <p className="text-muted-foreground uppercase tracking-widest text-[10px] font-bold">Refine by character and complexity</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {categories.map((category) => (
          <Link 
            key={category.slug}
            to="/categories/$slug"
            params={{ slug: category.slug }}
            className="group relative h-[400px] overflow-hidden rounded-2xl border border-white/10 premium-card"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
            <img 
              src={category.image} 
              alt={category.name} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60"
            />
            <div className="absolute inset-x-0 bottom-0 p-8 z-20 space-y-4">
              <div className="space-y-1">
                <h3 className="text-3xl font-serif font-bold">{category.name}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{category.description}</p>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-primary group-hover:gap-4 transition-all">
                Explore Collection
                <span>→</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
