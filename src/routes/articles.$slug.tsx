import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getArticleBySlug } from "@/lib/content.functions";
import { Calendar, User, ArrowLeft, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { sanitizeHtml } from "@/lib/sanitize-html";
import type { Database } from "@/integrations/supabase/types";

type ArticleDisplay = Pick<
  Database["public"]["Tables"]["articles"]["Row"],
  | "title"
  | "slug"
  | "content"
  | "excerpt"
  | "featured_image"
  | "published_at"
  | "created_at"
  | "article_type"
  | "author_name"
  | "seo_title"
  | "seo_description"
  | "keywords"
>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isArticleDisplay(value: unknown): value is ArticleDisplay {
  if (!isRecord(value)) return false;
  const article = value;
  return (
    typeof article["title"] === "string" &&
    typeof article["slug"] === "string" &&
    [
      article["content"],
      article["excerpt"],
      article["featured_image"],
      article["published_at"],
      article["created_at"],
      article["article_type"],
      article["author_name"],
      article["seo_title"],
      article["seo_description"],
    ].every((field) => field === null || typeof field === "string") &&
    (article["keywords"] === null ||
      (Array.isArray(article["keywords"]) &&
        article["keywords"].every((keyword) => typeof keyword === "string")))
  );
}

async function fetchArticle(slug: string): Promise<ArticleDisplay | null> {
  const result: unknown = await getArticleBySlug({ data: slug });
  return isArticleDisplay(result) ? result : null;
}

export const Route = createFileRoute("/articles/$slug")({
  head: ({ loaderData }) => {
    const data: unknown = loaderData;
    const article = isArticleDisplay(data) ? data : null;
    return {
      meta: [
        { title: `${article?.seo_title || article?.title || "Article"} | Journal | UNITED 42` },
        { name: "description", content: article?.seo_description || article?.excerpt || undefined },
        { name: "keywords", content: article?.keywords?.join(", ") },
        { property: "og:title", content: article?.title ?? undefined },
        { property: "og:description", content: article?.excerpt ?? undefined },
        { property: "og:image", content: article?.featured_image ?? undefined },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      script: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article?.title,
            image: article?.featured_image ? [article.featured_image] : [],
            datePublished: article?.published_at,
            author: [
              {
                "@type": "Person",
                name: article?.author_name || "United 42 Editorial",
              },
            ],
          }),
        },
      ],
    };
  },
  loader: async ({ params, context }) => {
    const article = await context.queryClient.ensureQueryData({
      queryKey: ["article", params.slug],
      queryFn: () => fetchArticle(params.slug),
    });
    if (!article) throw notFound();
    return article;
  },
  component: ArticleDetailPage,
});

function ArticleDetailPage() {
  const { slug } = Route.useParams();
  const { data: article } = useSuspenseQuery({
    queryKey: ["article", slug],
    queryFn: () => fetchArticle(slug),
  });

  if (!article) return null;

  return (
    <article className="min-h-screen bg-background">
      {/* Article Header */}
      <header className="relative w-full h-[70vh] min-h-[500px] overflow-hidden">
        {article.featured_image ? (
          <img
            src={article.featured_image}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-primary/5" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-background via-black/20 to-transparent" />

        <div className="absolute bottom-0 left-0 w-full p-6 md:p-12 lg:p-20">
          <div className="container mx-auto">
            <div className="max-w-4xl space-y-6">
              <Link to="/articles">
                <Button
                  variant="ghost"
                  size="sm"
                  className="mb-8 text-white hover:bg-white/10 uppercase tracking-[0.2em] text-[10px] font-bold"
                >
                  <ArrowLeft className="mr-2 h-3 w-3" /> Journal Index
                </Button>
              </Link>
              <div className="space-y-4">
                <span className="text-primary text-[10px] font-bold uppercase tracking-[0.3em] inline-block px-3 py-1 bg-primary/10 backdrop-blur-md rounded-full">
                  {article.article_type}
                </span>
                <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-white leading-[0.9] tracking-tight">
                  {article.title}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-8 text-[10px] font-bold uppercase tracking-widest text-gray-300 border-t border-white/20 pt-8 mt-8">
                <div className="flex items-center gap-2">
                  <User className="w-3 h-3 text-primary" />
                  <span>By {article.author_name || "United 42 Editorial"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3 h-3 text-primary" />
                  <span>
                    {article.published_at || article.created_at
                      ? new Date(
                          article.published_at || article.created_at || "",
                        ).toLocaleDateString(undefined, {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "Date unavailable"}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="ml-auto text-white hover:bg-white/10 h-8 w-8"
                >
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Article Content */}
      <div className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-8 lg:col-start-3 max-w-none">
            <div
              className="prose prose-invert prose-lg md:prose-xl font-sans leading-relaxed text-muted-foreground
                prose-headings:font-serif prose-headings:italic prose-headings:text-primary prose-headings:mt-12
                prose-p:mb-8 prose-blockquote:border-primary prose-blockquote:bg-primary/5 prose-blockquote:py-4 prose-blockquote:rounded-r-xl
                prose-img:rounded-3xl prose-img:shadow-2xl prose-a:text-primary prose-a:no-underline hover:prose-a:underline"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(article.content || "") }}
            />

            <footer className="mt-20 pt-10 border-t border-border/30 flex flex-wrap gap-4">
              {article.keywords?.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="border-border/50 text-[10px] uppercase tracking-widest px-4 py-1"
                >
                  {tag}
                </Badge>
              ))}
            </footer>
          </div>
        </div>
      </div>
    </article>
  );
}
