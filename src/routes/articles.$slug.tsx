import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getArticleBySlug } from "@/lib/content.functions";
import { Calendar, User, ArrowLeft, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/articles/$slug")({
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.article?.seo_title || loaderData?.article?.title} | UNITED 42` },
      { name: "description", content: loaderData?.article?.seo_description || loaderData?.article?.excerpt },
      { name: "keywords", content: loaderData?.article?.keywords?.join(", ") },
      { property: "og:title", content: loaderData?.article?.title },
      { property: "og:description", content: loaderData?.article?.excerpt },
      { property: "og:image", content: loaderData?.article?.featured_image },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ params, context }) => {
    const article = await context.queryClient.ensureQueryData({
      queryKey: ["article", params.slug],
      queryFn: () => getArticleBySlug(params.slug),
    });
    return { article };
  },
  component: ArticleDetailPage,
});

function ArticleDetailPage() {
  const { slug } = Route.useParams();
  const { data: article } = useSuspenseQuery({
    queryKey: ["article", slug],
    queryFn: () => getArticleBySlug(slug),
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
                <Button variant="ghost" size="sm" className="mb-8 text-white hover:bg-white/10 uppercase tracking-[0.2em] text-[10px] font-bold">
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
                  <span>By {article.author_name || 'United 42 Editorial'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3 h-3 text-primary" />
                  <span>{new Date(article.published_at || article.created_at).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <Button variant="ghost" size="icon" className="ml-auto text-white hover:bg-white/10 h-8 w-8">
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
              dangerouslySetInnerHTML={{ __html: article.content || "" }}
            />
            
            <footer className="mt-20 pt-10 border-t border-border/30 flex flex-wrap gap-4">
              {article.keywords?.map((tag: string) => (
                <Badge key={tag} variant="outline" className="border-border/50 text-[10px] uppercase tracking-widest px-4 py-1">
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
