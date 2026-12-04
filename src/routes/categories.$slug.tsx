import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { getCategoryBySlug } from "@/lib/catalog.functions";
import { ProductCard } from "@/components/catalog/ProductCard";
import { optimizedImage } from "@/lib/image";
import { isCatalogProduct } from "@/components/catalog/catalog-types";
import type { Database } from "@/integrations/supabase/types";

type CategoryDisplay = Pick<
  Database["public"]["Tables"]["categories"]["Row"],
  "name" | "slug" | "description" | "image_url"
>;
type CategoryPageData = { category: CategoryDisplay | null; products: unknown[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCategoryPageData(value: unknown): value is CategoryPageData {
  if (!isRecord(value) || !Array.isArray(value["products"])) return false;
  const category = value["category"];
  return (
    category === null ||
    (isRecord(category) &&
      typeof category["name"] === "string" &&
      typeof category["slug"] === "string" &&
      ["description", "image_url"].every(
        (key) => category[key] === null || typeof category[key] === "string",
      ))
  );
}

async function fetchCategory(slug: string): Promise<CategoryPageData> {
  const result: unknown = await getCategoryBySlug({ data: slug });
  return isCategoryPageData(result) ? result : { category: null, products: [] };
}

export const Route = createFileRoute("/categories/$slug")({
  head: ({ loaderData }) => {
    const result: unknown = loaderData;
    const category = isCategoryPageData(result) ? result.category : null;
    if (!category)
      return { meta: [{ title: "Not found | UNITED 42" }, { name: "robots", content: "noindex" }] };
    const title = `${category.name} | Premium Spirits Category | UNITED 42`;
    const description =
      category.description || `Browse our premium collection of ${category.name} at UNITED 42.`;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { name: "twitter:card", content: "summary_large_image" },
        ...(category.image_url ? [{ property: "og:image", content: category.image_url }] : []),
      ],
    };
  },
  loader: async ({ params, context }) => {
    if (params.slug === "wines-champagnes") {
      throw redirect({
        to: "/categories/$slug",
        params: { slug: "wines-and-champagnes" },
      });
    }

    const result = await context.queryClient.ensureQueryData({
      queryKey: ["category", params.slug],
      queryFn: () => fetchCategory(params.slug),
    });
    if (!result.category) throw notFound();
    return result;
  },
  component: CategoryDetail,
});

function CategoryDetail() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery({
    queryKey: ["category", slug],
    queryFn: () => fetchCategory(slug),
  });

  const { category, products } = data;
  if (!category) return null;
  const catalogProducts = products.filter(isCatalogProduct);

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <header className="mb-16 flex flex-col md:flex-row items-center gap-8 md:gap-16 border-b border-border/30 pb-16">
        {category.image_url && (
          <div className="w-full md:w-1/3 aspect-square rounded-2xl overflow-hidden border border-border/50">
            <img
              src={optimizedImage(category.image_url, 700)}
              alt={category.name}
              className="h-full w-full object-cover"
              loading="lazy"
              decoding="async"
            />
          </div>
        )}
        <div className="flex-1 space-y-6 text-center md:text-left">
          <h1 className="font-serif text-5xl md:text-7xl text-primary leading-tight">
            {category.name}
          </h1>
          <p className="text-muted-foreground font-sans leading-relaxed text-lg max-w-2xl">
            {category.description ||
              `Explore our premium selection of ${category.name.toLowerCase()}.`}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {catalogProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {products.length === 0 && (
        <div className="text-center py-20">
          <p className="text-muted-foreground">No products found in this category.</p>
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
