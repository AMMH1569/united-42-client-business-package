import DOMPurify from "dompurify";

/**
 * Conservative server-side fallback: strips dangerous elements and
 * event-handler / javascript: attributes when no DOM is available (SSR).
 */
function stripDangerousMarkup(html: string): string {
  return html
    .replace(
      /<\s*(script|style|iframe|object|embed|link|meta|form|base)\b[\s\S]*?<\s*\/\s*\1\s*>/gi,
      "",
    )
    .replace(/<\s*(script|style|iframe|object|embed|link|meta|form|base)\b[^>]*>/gi, "")
    .replace(/\son[a-z-]+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son[a-z-]+\s*=\s*'[^']*'/gi, "")
    .replace(/\son[a-z-]+\s*=\s*[^\s>]+/gi, "")
    .replace(/(href|src|xlink:href)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, "")
    .replace(/(href|src|xlink:href)\s*=\s*javascript:[^\s>]*/gi, "");
}

/** Sanitize untrusted HTML (e.g. article content) before rendering. */
export function sanitizeHtml(html: string | null | undefined): string {
  if (!html) return "";
  if (typeof window === "undefined" || !("document" in globalThis)) {
    return stripDangerousMarkup(html);
  }
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form", "base", "meta", "link"],
    FORBID_ATTR: ["onerror", "onload", "onclick", "style", "formaction"],
    ALLOW_DATA_ATTR: false,
  });
}
