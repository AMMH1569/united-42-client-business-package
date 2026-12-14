import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getCategories } from "@/lib/catalog.functions";
import { optimizedImage } from "@/lib/image";

export const Route = createFileRoute("/categories/")({
  head: () => ({
    meta: [
      { title: "Shop by Category | Spirits, Wine & Beer — UNITED 42" },
      {
        name: "description",
        content:
          "Shop UNITED 42 by category: whisky, cognac, vodka, gin, rum, wine, champagne, beer, tobacco and bar essentials, with retail and wholesale pricing.",
      },
      { property: "og:title", content: "Shop by Category | UNITED 42" },
      {
        property: "og:description",
        content: "Browse spirits, wine, beer, tobacco and bar essentials organised by category.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://united42.shop/categories" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://united42.shop/categories" }],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["categories"],
      queryFn: () => getCategories(),
    });
  },
  component: CategoriesListing,
});

function CategoriesListing() {
  const { data: categories } = useSuspenseQuery({
    queryKey: ["categories"],
    queryFn: () => getCategories(),
  });

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <header className="mb-16 text-center max-w-3xl mx-auto space-y-4">
        <h1 className="font-serif text-5xl md:text-6xl text-primary">Shop by Category</h1>
        <p className="text-muted-foreground font-sans leading-relaxed">
          Browse our extensive collection organized by spirit type, wine variety, and beverage
          category.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {categories.map((category) => (
          <Link
            key={category.id}
            to="/categories/$slug"
            params={{ slug: category.slug }}
            className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-border/40"
          >
            {category.image_url ? (
              <img
                src={optimizedImage(category.image_url, 600)}
                alt={category.name}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="h-full w-full bg-accent/5 flex items-center justify-center font-serif text-4xl text-accent/20">
                {category.name}
              </div>
            )}

            <div className="absolute inset-0 bg-linear-to-t from-background/90 via-background/20 to-transparent z-10" />

            <div className="absolute inset-0 z-20 flex flex-col justify-end p-8 transition-transform duration-500 group-hover:translate-y-[-8px]">
              <h3 className="mb-2 text-3xl font-serif text-primary">{category.name}</h3>
              <p className="text-sm text-muted-foreground font-sans line-clamp-2">
                {category.description ||
                  `Explore our premium ${category.name.toLowerCase()} selection.`}
              </p>
              <div className="mt-4 flex items-center gap-2 text-accent text-xs font-bold uppercase tracking-widest">
                Explore Collection
                <div className="h-[1px] w-6 bg-accent transition-all duration-300 group-hover:w-12" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
