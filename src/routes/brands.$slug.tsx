import { createFileRoute } from "@tanstack/react-router";
import { getBrandBySlug } from "@/lib/catalog";
import { products } from "@/data/products";
import { ProductCard } from "@/components/catalog/ProductCard";
import { notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/brands/$slug")({
  loader: ({ params }) => {
    const brand = getBrandBySlug(params.slug);
    if (!brand) throw notFound();
    return { brand };
  },
  component: BrandDetailPage,
});

function BrandDetailPage() {
  const { brand } = Route.useLoaderData();
  const brandProducts = products.filter(p => p.brandSlug === brand.slug);

  return (
    <div className="container mx-auto px-4 py-12 md:py-24 space-y-16">
      <div className="flex flex-col md:flex-row items-center gap-12 pb-16 border-b border-white/5">
        <div className="w-48 h-48 premium-card rounded-2xl p-8 flex items-center justify-center border border-white/10 shrink-0">
          <img src={brand.logo} alt={brand.name} className="max-w-full max-h-full object-contain" />
        </div>
        <div className="space-y-6 text-center md:text-left">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-serif font-bold uppercase tracking-widest">{brand.name}</h1>
            <p className="text-xs text-primary font-bold uppercase tracking-[0.3em]">{brand.origin}</p>
          </div>
          <p className="text-muted-foreground max-w-2xl leading-relaxed">{brand.description}</p>
        </div>
      </div>

      <div className="space-y-8">
        <h2 className="text-2xl font-serif font-bold italic">The {brand.name} Collection</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {brandProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
