/**
 * Build a lighter, correctly-sized URL for a remote/stored image.
 * Keeps the original URL untouched when no optimisation is possible.
 */
export function optimizedImage(url?: string | null, width = 600, quality = 70): string {
  if (!url) return "";

  try {
    // Adobe Scene7 supports on-the-fly resize + webp conversion.
    if (url.includes("scene7.com")) {
      const base = url.split("?")[0];
      return `${base}?wid=${width}&fmt=webp&qlt=${quality}`;
    }

    // Our own storage proxy resizes via Supabase image transformation.
    if (url.startsWith("/api/media")) {
      const [path, query = ""] = url.split("?");
      const params = new URLSearchParams(query);
      params.set("w", String(width));
      params.set("q", String(quality));
      return `${path}?${params.toString()}`;
    }

    return url;
  } catch {
    return url;
  }
}

export function getProductImageUrl(url?: string | null, size = 800): string {
  if (!url) return "";

  try {
    const imageUrl = new URL(url);
    if (!imageUrl.hostname.endsWith(".scene7.com") && imageUrl.hostname !== "scene7.com") {
      return url;
    }

    const width = Number.isFinite(size) ? Math.min(1100, Math.max(1, Math.round(size))) : 800;
    imageUrl.search = new URLSearchParams({
      wid: String(width),
      fmt: "webp",
      qlt: "90",
    }).toString();
    return imageUrl.toString();
  } catch {
    return url;
  }
}
