import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getBrandBySlug } from "@/lib/catalog.functions";
import { ProductCard } from "@/components/catalog/ProductCard";
import { optimizedImage } from "@/lib/image";

export const Route = createFileRoute("/brands/$slug")({
  head: ({ loaderData }) => {
    const { brand } = (loaderData ?? {}) as any;
    if (!brand) return { meta: [{ title: "Not found | UNITED 42" }, { name: "robots", content: "noindex" }] };
    const title = `${brand.name} - Premium Spirits | UNITED 42`;
    const description = brand.description || `Explore the finest selection of spirits from ${brand.name} at UNITED 42.`;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { name: "twitter:card", content: "summary_large_image" },
        ...(brand.logo_url ? [{ property: "og:image", content: brand.logo_url }] : []),
      ],
    };
  },
  loader: async ({ params, context }) => {
    const result = await context.queryClient.ensureQueryData({
      queryKey: ["brand", params.slug],
      queryFn: () => getBrandBySlug({ data: params.slug }),
    });
    if (!(result as any)?.brand) throw notFound();
    return result;
  },
  component: BrandDetail,
});

function BrandDetail() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery({
    queryKey: ["brand", slug],
    queryFn: () => getBrandBySlug({ data: slug }),
  });

  const { brand, products } = data as { brand: any; products: any[] };

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <header className="mb-16 text-center max-w-4xl mx-auto space-y-6">
        {brand.logo_url && (
          <img 
            src={optimizedImage(brand.logo_url, 400)} 
            alt={brand.name} 
            className="h-24 w-auto mx-auto mb-8 grayscale hover:grayscale-0 transition-all duration-500"
              loading="lazy"
              decoding="async"
            />
        )}
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-accent">{(brand as any).origin || brand.country || "International"}</span>
          <h1 className="font-serif text-5xl md:text-7xl text-primary">{brand.name}</h1>
        </div>
        <p className="text-muted-foreground font-sans leading-relaxed text-lg italic">
          {(brand as any).description || `Discover the exceptional range of spirits from ${brand.name}.`}
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {products.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      
      {products.length === 0 && (
        <div className="text-center py-20">
          <p className="text-muted-foreground">No products found for this brand.</p>
          <Link to="/shop" search={{}} className="mt-4 inline-block text-accent hover:underline font-bold uppercase tracking-widest text-xs">
            Back to Shop
          </Link>
        </div>
      )}
    </div>
  );
}
