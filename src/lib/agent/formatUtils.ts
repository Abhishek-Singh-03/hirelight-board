/**
 * Utility to decode HTML entities and format raw job descriptions
 * into clean, readable typography (avoiding escaped &lt;div&gt; &quot; blobs).
 */
export function cleanJobDescription(rawHtml: string): string {
  if (!rawHtml) return "";

  // 1. Unescape HTML entities multiple times if doubly escaped
  let text = rawHtml
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#x2F;/g, "/")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code, 10)));

  // If doubly encoded (e.g. &amp;lt;), unescape once more
  if (text.includes("&lt;") || text.includes("&gt;") || text.includes("&quot;")) {
    text = text
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, "&")
      .replace(/&nbsp;/g, " ");
  }

  // 2. Normalize structural tags into readable spacing
  text = text
    .replace(/<\/h[1-6]>/gi, "\n\n")
    .replace(/<h[1-6][^>]*>/gi, "\n\n### ")
    .replace(/<li[^>]*>/gi, "\n• ")
    .replace(/<\/li>/gi, "")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<p[^>]*>/gi, "")
    .replace(/<br\s*[\/]?>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<div[^>]*>/gi, "")
    .replace(/<[^>]+>/g, ""); // strip remaining tags

  // 3. Clean up whitespace and empty lines
  return text
    .replace(/\n\s*\n\s*\n+/g, "\n\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}
