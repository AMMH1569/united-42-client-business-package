import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getArticles } from "@/lib/content.functions";
import { Calendar, User, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { optimizedImage } from "@/lib/image";

export const Route = createFileRoute("/articles/")({
  head: () => ({
    meta: [
      { title: "Journal | Premium Spirits & Beverage Insights | UNITED 42" },
      {
        name: "description",
        content:
          "Educational guides, brand stories, and the latest announcements from the world of premium spirits at UNITED 42.",
      },
      { property: "og:title", content: "UNITED 42 Journal" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    return await context.queryClient.ensureQueryData({
      queryKey: ["articles"],
      queryFn: () => getArticles({ data: { limit: 12 } }),
    });
  },
  component: ArticlesIndexPage,
});

function ArticlesIndexPage() {
  const { data: articles } = useSuspenseQuery({
    queryKey: ["articles"],
    queryFn: () => getArticles({ data: { limit: 12 } }),
  });

  return (
    <div className="container mx-auto px-4 py-24 md:py-32">
      <header className="max-w-3xl mx-auto text-center mb-24 space-y-6">
        <span className="text-[10px] font-bold tracking-[0.3em] text-primary uppercase">
          The Journal
        </span>
        <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl italic">Insights & Stories</h1>
        <p className="text-muted-foreground text-lg leading-relaxed">
          Explore our collection of buying guides, brand legacies, and professional education for
          the discerning enthusiast.
        </p>
      </header>

      {articles.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border/50 rounded-3xl">
          <p className="font-serif text-2xl text-muted-foreground italic">
            Our editors are preparing new content.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 lg:gap-16">
          {articles.map((article) => (
            <article key={article.id} className="group space-y-6 flex flex-col">
              <Link
                to="/articles/$slug"
                params={{ slug: article.slug }}
                className="relative aspect-3/2 overflow-hidden rounded-2xl bg-muted"
              >
                {article.featured_image ? (
                  <img
                    src={optimizedImage(article.featured_image, 800)}
                    alt={article.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="w-full h-full bg-primary/5" />
                )}
                <div className="absolute top-4 left-4">
                  <Badge className="bg-background/80 backdrop-blur-xs text-primary border-none hover:bg-background/90 text-[10px] tracking-wider uppercase">
                    {article.article_type || "Feature"}
                  </Badge>
                </div>
              </Link>

              <div className="space-y-4 flex-1 flex flex-col">
                <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3 h-3" />
                    <span>
                      {article.published_at || article.created_at
                        ? new Date(
                            article.published_at || article.created_at || "",
                          ).toLocaleDateString()
                        : "Date unavailable"}
                    </span>
                  </div>
                  {article.author_name && (
                    <div className="flex items-center gap-1.5">
                      <User className="w-3 h-3" />
                      <span>{article.author_name}</span>
                    </div>
                  )}
                </div>

                <h2 className="font-serif text-2xl md:text-3xl leading-tight group-hover:text-primary transition-colors">
                  <Link to="/articles/$slug" params={{ slug: article.slug }}>
                    {article.title}
                  </Link>
                </h2>

                <p className="text-muted-foreground line-clamp-3 text-sm leading-relaxed flex-1">
                  {article.excerpt}
                </p>

                <div className="pt-2">
                  <Link to="/articles/$slug" params={{ slug: article.slug }}>
                    <Button
                      variant="link"
                      className="px-0 text-primary uppercase tracking-[0.2em] text-[10px] font-bold group-hover:gap-3 transition-all"
                    >
                      Read Article <ArrowRight className="ml-2 h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
