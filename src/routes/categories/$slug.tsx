import { createFileRoute } from '@tanstack/react-router';
import { products } from '@/data/products';
import { categories } from '@/data/categories';
import { ProductCard } from '@/components/ProductCard';

export const Route = createFileRoute('/categories/$slug')({
  component: CategoryDetail,
});

function CategoryDetail() {
  const { slug } = Route.useParams();
  const category = categories.find(c => c.slug === slug);
  const filteredProducts = products.filter(p => p.categorySlug === slug);

  if (!category) return <div>Category not found</div>;

  return (
    <div className="container py-12">
      <h1 className="text-4xl font-serif mb-4">{category.name}</h1>
      <p className="text-muted-foreground mb-8">
        Explore our curated selection of {category.name.toLowerCase()}.
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {filteredProducts.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
