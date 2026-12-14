import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getCollectionBySlug } from "@/lib/content.functions";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Database } from "@/integrations/supabase/types";
import { isCatalogProduct } from "@/components/catalog/catalog-types";

type CollectionRow = Database["public"]["Tables"]["collections"]["Row"];
type CollectionData = Pick<CollectionRow, "name" | "description" | "image_url"> & {
  collection_products: Array<{ sort_order: number | null; product: unknown }>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCollectionData(value: unknown): value is CollectionData {
  return (
    isRecord(value) &&
    typeof value["name"] === "string" &&
    (value["description"] === null || typeof value["description"] === "string") &&
    (value["image_url"] === null || typeof value["image_url"] === "string") &&
    Array.isArray(value["collection_products"]) &&
    value["collection_products"].every(
      (item) =>
        isRecord(item) &&
        (item["sort_order"] === null || typeof item["sort_order"] === "number") &&
        "product" in item,
    )
  );
}

async function fetchCollection(slug: string): Promise<CollectionData | null> {
  const result: unknown = await getCollectionBySlug({ data: slug });
  return isCollectionData(result) ? result : null;
}

export const Route = createFileRoute("/collections/$slug")({
  head: ({ loaderData }) => {
    const loaderResult: unknown = loaderData;
    const data = isCollectionData(loaderResult) ? loaderResult : null;
    return {
      meta: [
        { title: `${data?.name || "Collection"} | Curated Selection | UNITED 42` },
        {
          name: "description",
          content:
            data?.description ||
            "Curated premium beverage collections from the master merchants at UNITED 42 Myanmar.",
        },
        { property: "og:title", content: data?.name ?? undefined },
        { property: "og:description", content: data?.description ?? undefined },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(data?.image_url ? [{ property: "og:image", content: data.image_url }] : []),
      ],
    };
  },
  loader: async ({ params, context }) => {
    const collection = await context.queryClient.ensureQueryData({
      queryKey: ["collection", params.slug],
      queryFn: () => fetchCollection(params.slug),
    });
    if (!collection) throw notFound();
    return collection;
  },
  component: CollectionPage,
});

function CollectionPage() {
  const { slug } = Route.useParams();
  const { data: collection } = useSuspenseQuery({
    queryKey: ["collection", slug],
    queryFn: () => fetchCollection(slug),
  });

  if (!isCollectionData(collection)) return null;
  const collectionData = collection;
  const products = collectionData.collection_products.flatMap((item) =>
    isCatalogProduct(item.product) ? [{ ...item, product: item.product }] : [],
  );

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      {/* Hero Section */}
      <div className="relative h-[60vh] min-h-[400px] overflow-hidden">
        {collectionData.image_url ? (
          <img
            src={collectionData.image_url}
            alt={collectionData.name}
            className="w-full h-full object-cover grayscale opacity-40"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="w-full h-full bg-primary/5" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-transparent" />

        <div className="absolute inset-0 flex items-center justify-center text-center px-4">
          <div className="max-w-4xl space-y-6">
            <Link to="/shop" search={{}}>
              <Button
                variant="ghost"
                size="sm"
                className="mb-8 text-primary uppercase tracking-[0.2em] text-[10px] font-bold"
              >
                <ArrowLeft className="mr-2 h-3 w-3" /> Back to Shop
              </Button>
            </Link>
            <h1 className="font-serif text-5xl md:text-8xl lg:text-9xl text-primary italic lowercase tracking-tight">
              {collectionData.name}
            </h1>
            <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed">
              {collectionData.description}
            </p>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="container mx-auto px-4 -mt-20 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
          {products.map((item) => (
            <div
              key={item.product.id}
              className="animate-in fade-in slide-in-from-bottom-4 duration-700"
            >
              <ProductCard product={item.product} />
            </div>
          ))}
        </div>

        {products.length === 0 && (
          <div className="text-center py-32 border border-dashed border-border/50 rounded-3xl">
            <p className="font-serif text-2xl text-muted-foreground italic">
              This collection is currently being curated.
            </p>
            <p className="text-[10px] uppercase tracking-widest mt-4">
              Check back soon for new additions
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
