import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

const BASE_URL = "https://united42.shop";

type Entry = { path: string; lastmod?: string | null; changefreq: string; priority: string };

const STATIC_ROUTES: Entry[] = [
  { path: "", changefreq: "daily", priority: "1.0" },
  { path: "/shop", changefreq: "daily", priority: "0.8" },
  { path: "/wholesale", changefreq: "daily", priority: "0.8" },
  { path: "/articles", changefreq: "daily", priority: "0.8" },
  { path: "/promotions", changefreq: "daily", priority: "0.8" },
  { path: "/categories", changefreq: "daily", priority: "0.8" },
  { path: "/brands", changefreq: "daily", priority: "0.8" },
  { path: "/contact", changefreq: "monthly", priority: "0.6" },
  { path: "/about", changefreq: "monthly", priority: "0.6" },
  { path: "/faq", changefreq: "monthly", priority: "0.5" },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.3" },
  { path: "/terms-of-service", changefreq: "yearly", priority: "0.3" },
];

function xmlEscape(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isSitemapRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: Entry[] = [...STATIC_ROUTES];

        try {
          const { createClient } = await import("@supabase/supabase-js");
          const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
          const key =
            process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];

          if (url && key) {
            const supabase = createClient(url, key, {
              auth: { persistSession: false, autoRefreshToken: false },
              global: {
                fetch: (input, init) => {
                  const headers = new Headers(init?.headers);
                  if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
                    headers.delete("Authorization");
                  }
                  headers.set("apikey", key);
                  return fetch(input, { ...init, headers });
                },
              },
            });

            const pull = async (
              table: string,
              prefix: string,
              dateColumn: string,
              changefreq: string,
              priority: string,
              filter?: { column: string; value: boolean },
            ) => {
              let query = supabase.from(table).select(`slug, ${dateColumn}`).limit(5000);
              if (filter) query = query.eq(filter.column, filter.value);
              const { data, error } = await query;
              if (error || !data) return;
              for (const value of data) {
                if (!isSitemapRecord(value) || typeof value["slug"] !== "string") continue;
                const lastmod = value[dateColumn];
                entries.push({
                  path: `${prefix}/${encodeURIComponent(value["slug"])}`,
                  lastmod: typeof lastmod === "string" ? lastmod : null,
                  changefreq,
                  priority,
                });
              }
            };

            await Promise.all([
              pull("products", "/products", "created_at", "weekly", "0.7"),
              pull("brands", "/brands", "created_at", "weekly", "0.6"),
              pull("categories", "/categories", "created_at", "weekly", "0.6"),
              pull("collections", "/collections", "created_at", "weekly", "0.6", {
                column: "is_published",
                value: true,
              }),
              pull("articles", "/articles", "published_at", "monthly", "0.6", {
                column: "published",
                value: true,
              }),
            ]);
          }
        } catch (error) {
          // Dynamic content is best-effort: always serve a valid sitemap.
          console.error("Sitemap dynamic content failed:", error);
        }

        const urls = entries.map((e) =>
          [
            "  <url>",
            `    <loc>${xmlEscape(`${BASE_URL}${e.path}`)}</loc>`,
            e.lastmod ? `    <lastmod>${xmlEscape(String(e.lastmod))}</lastmod>` : null,
            `    <changefreq>${e.changefreq}</changefreq>`,
            `    <priority>${e.priority}</priority>`,
            "  </url>",
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...urls,
          "</urlset>",
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600, s-maxage=3600",
          },
        });
      },
    },
  },
});
