import { createFileRoute } from "@tanstack/react-router";
import { getCategoryBySlug } from "@/lib/catalog";
import { products } from "@/data/products";
import { ProductCard } from "@/components/catalog/ProductCard";
import { notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/categories/$slug")({
  loader: ({ params }) => {
    const category = getCategoryBySlug(params.slug);
    if (!category) throw notFound();
    return { category };
  },
  component: CategoryDetailPage,
});

function CategoryDetailPage() {
  const { category } = Route.useLoaderData();
  const categoryProducts = products.filter(p => p.categorySlug === category.slug);

  return (
    <div className="container mx-auto px-4 py-12 md:py-24 space-y-12">
      <div className="space-y-4">
        <h1 className="text-4xl md:text-5xl font-serif font-bold italic">{category.name}</h1>
        <p className="text-muted-foreground max-w-2xl">{category.description}</p>
        <div className="h-1 w-24 bg-primary rounded-full" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {categoryProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
