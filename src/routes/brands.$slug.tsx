import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getBrandBySlug } from "@/lib/catalog.functions";
import { ProductCard } from "@/components/catalog/ProductCard";
import { optimizedImage } from "@/lib/image";
import { isCatalogProduct } from "@/components/catalog/catalog-types";
import type { Database } from "@/integrations/supabase/types";

type BrandDisplay = Pick<
  Database["public"]["Tables"]["brands"]["Row"],
  "name" | "slug" | "description" | "logo_url" | "origin" | "country" | "featured"
>;
type BrandPageData = { brand: BrandDisplay | null; products: unknown[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isBrandPageData(value: unknown): value is BrandPageData {
  if (!isRecord(value) || !Array.isArray(value["products"])) return false;
  const brand = value["brand"];
  return (
    brand === null ||
    (isRecord(brand) &&
      typeof brand["name"] === "string" &&
      typeof brand["slug"] === "string" &&
      ["description", "logo_url", "origin", "country"].every(
        (key) => brand[key] === null || typeof brand[key] === "string",
      ) &&
      (brand["featured"] === null || typeof brand["featured"] === "boolean"))
  );
}

async function fetchBrand(slug: string): Promise<BrandPageData> {
  const result: unknown = await getBrandBySlug({ data: slug });
  return isBrandPageData(result) ? result : { brand: null, products: [] };
}

export const Route = createFileRoute("/brands/$slug")({
  head: ({ loaderData }) => {
    const result: unknown = loaderData;
    const brand = isBrandPageData(result) ? result.brand : null;
    if (!brand)
      return { meta: [{ title: "Not found | UNITED 42" }, { name: "robots", content: "noindex" }] };
    const title = `${brand.name} - Premium Spirits | UNITED 42`;
    const description =
      brand.description ||
      `Explore the finest selection of spirits from ${brand.name} at UNITED 42.`;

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
      queryFn: () => fetchBrand(params.slug),
    });
    if (!result.brand) throw notFound();
    return result;
  },
  component: BrandDetail,
});

function BrandDetail() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery({
    queryKey: ["brand", slug],
    queryFn: () => fetchBrand(slug),
  });

  const { brand, products } = data;
  if (!brand) return null;
  const catalogProducts = products.filter(isCatalogProduct);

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
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-accent">
            {brand.origin || brand.country || "International"}
          </span>
          <h1 className="font-serif text-5xl md:text-7xl text-primary">{brand.name}</h1>
        </div>
        <p className="text-muted-foreground font-sans leading-relaxed text-lg italic">
          {brand.description || `Discover the exceptional range of spirits from ${brand.name}.`}
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {catalogProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {products.length === 0 && (
        <div className="text-center py-20">
          <p className="text-muted-foreground">No products found for this brand.</p>
          <Link
            to="/shop"
            search={{}}
            className="mt-4 inline-block text-accent hover:underline font-bold uppercase tracking-widest text-xs"
          >
            Back to Shop
          </Link>
        </div>
      )}
    </div>
  );
}
