import { createFileRoute } from '@tanstack/react-router';
import { generateSitemap } from '@/lib/seo.functions';

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const sitemap = await generateSitemap();
          return new Response(sitemap, {
            headers: {
              'Content-Type': 'application/xml',
              'Cache-Control': 'public, max-age=3600, s-maxage=3600',
            },
          });
        } catch (error) {
          console.error('Sitemap generation failed:', error);
          return new Response('Error generating sitemap', { status: 500 });
        }
      },
    },
  },
});
