import { createFileRoute } from "@tanstack/react-router";

const BUCKET = "product-media";
const MAX_PATH_LENGTH = 300;

function isSafePath(path: string): boolean {
  return (
    path.length > 0 &&
    path.length <= MAX_PATH_LENGTH &&
    !path.includes("..") &&
    !path.startsWith("/") &&
    !path.includes("\\") &&
    /^[a-zA-Z0-9\-_./]+$/.test(path)
  );
}

export const Route = createFileRoute("/api/media")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const path = url.searchParams.get("path") ?? "";
        if (!isSafePath(path)) {
          return new Response("Invalid path", { status: 400 });
        }

        const width = Math.min(Math.max(Number(url.searchParams.get("w")) || 0, 0), 2000);
        const quality = Math.min(Math.max(Number(url.searchParams.get("q")) || 0, 20), 100);

        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

          // Serve a resized variant when a width is requested (much smaller payload).
          if (width > 0) {
            const { data: signed } = await supabaseAdmin.storage
              .from(BUCKET)
              .createSignedUrl(path, 60, {
                transform: { width, resize: "contain", quality: quality || 70 },
              });
            if (signed?.signedUrl) {
              const upstream = await fetch(signed.signedUrl);
              if (upstream.ok) {
                return new Response(upstream.body, {
                  headers: {
                    "Content-Type": upstream.headers.get("content-type") ?? "image/jpeg",
                    "Cache-Control": "public, max-age=31536000, immutable",
                  },
                });
              }
            }
          }

          const { data, error } = await supabaseAdmin.storage.from(BUCKET).download(path);
          if (error || !data) {
            return new Response("Not found", { status: 404 });
          }

          const ext = path.split(".").pop()?.toLowerCase() ?? "";
          const contentType =
            data.type && data.type !== "application/octet-stream"
              ? data.type
              : ext === "png"
                ? "image/png"
                : ext === "webp"
                  ? "image/webp"
                  : ext === "gif"
                    ? "image/gif"
                    : ext === "svg"
                      ? "image/svg+xml"
                      : ext === "avif"
                        ? "image/avif"
                        : "image/jpeg";

          return new Response(data, {
            headers: {
              "Content-Type": contentType,
              "Cache-Control": "public, max-age=31536000, immutable",
            },
          });
        } catch {
          return new Response("Not found", { status: 404 });
        }
      },
    },
  },
});
