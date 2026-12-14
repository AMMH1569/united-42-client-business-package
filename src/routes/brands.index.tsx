import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getBrands } from "@/lib/catalog.functions";
import { optimizedImage } from "@/lib/image";

export const Route = createFileRoute("/brands/")({
  head: () => ({
    meta: [
      { title: "Whisky, Wine & Spirit Brands | UNITED 42 Myanmar" },
      {
        name: "description",
        content:
          "Browse the distilleries, wineries and beverage houses stocked by UNITED 42 in Myanmar, from single malt whisky to champagne and premium tobacco.",
      },
      { property: "og:title", content: "Our Brands | UNITED 42" },
      {
        property: "og:description",
        content:
          "The distilleries, wineries and beverage houses we import and supply across Myanmar.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://united42.shop/brands" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://united42.shop/brands" }],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["brands"],
      queryFn: () => getBrands(),
    });
  },
  component: BrandsListing,
});

function BrandsListing() {
  const { data: brands } = useSuspenseQuery({
    queryKey: ["brands"],
    queryFn: () => getBrands(),
  });

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <header className="mb-16 text-center max-w-3xl mx-auto space-y-4">
        <h1 className="font-serif text-5xl md:text-6xl text-primary">Our Brands</h1>
        <p className="text-muted-foreground font-sans leading-relaxed">
          We partner with the world's most prestigious distilleries and vineyards to bring you an
          unparalleled collection of premium spirits and wines.
        </p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {brands.map((brand) => (
          <Link
            key={brand.id}
            to="/brands/$slug"
            params={{ slug: brand.slug }}
            className="group relative flex flex-col items-center justify-center p-8 rounded-xl border border-border/40 bg-card/30 backdrop-blur-sm transition-all duration-500 hover:border-accent/40 hover:shadow-xl hover:shadow-accent/5"
          >
            {brand.logo_url ? (
              <img
                src={optimizedImage(brand.logo_url, 320)}
                alt={brand.name}
                className="h-20 w-auto object-contain mb-6 grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-110"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="h-20 w-20 flex items-center justify-center rounded-full bg-accent/5 text-accent font-serif text-2xl mb-6 group-hover:scale-110 transition-transform">
                {brand.name.charAt(0)}
              </div>
            )}
            <h3 className="font-serif text-xl text-center group-hover:text-accent transition-colors">
              {brand.name}
            </h3>
            <span className="mt-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
              {brand.country || "International"}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
