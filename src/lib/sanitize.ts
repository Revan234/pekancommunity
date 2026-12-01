const ALLOWED_TAGS = new Set([
  "section",
  "div",
  "h1",
  "h2",
  "h3",
  "h4",
  "p",
  "span",
  "strong",
  "em",
  "ul",
  "ol",
  "li",
  "a",
  "blockquote",
  "hr",
  "br",
  "img",
]);

const ALLOWED_ATTRS = new Set(["class", "href", "src", "alt", "title", "target", "rel"]);

export function isSafeUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return !trimmed.startsWith("//");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Strict allowlist HTML sanitizer for SUPER_ADMIN custom HTML blocks.
 * Removes scripts, iframes, object/embed, inline event handlers, and unsafe URLs.
 */
export function sanitizeCustomHtml(rawHtml: string): string {
  if (!rawHtml) return "";

  let cleaned = rawHtml
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<(iframe|object|embed|form|input|button|meta|link|base|svg|math)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(iframe|object|embed|form|input|button|meta|link|base|svg|math)[^>]*\/?>/gi, "");

  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (match, tagName: string, attrs: string) => {
    const tag = tagName.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) {
      return "";
    }
    if (match.startsWith("</")) {
      return `</${tag}>`;
    }

    const safeAttrs: string[] = [];
    const attrRegex = /([a-zA-Z0-9-:]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
    let attrMatch: RegExpExecArray | null;

    while ((attrMatch = attrRegex.exec(attrs)) !== null) {
      const attrName = attrMatch[1].toLowerCase();
      const attrVal = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? "";

      if (attrName.startsWith("on") || attrName === "style" || !ALLOWED_ATTRS.has(attrName)) {
        continue;
      }

      if ((attrName === "href" || attrName === "src") && !isSafeUrl(attrVal)) {
        continue;
      }

      if (attrName === "target") {
        safeAttrs.push('target="_blank" rel="noopener noreferrer"');
        continue;
      }

      const escapedVal = attrVal.replace(/"/g, "&quot;");
      safeAttrs.push(`${attrName}="${escapedVal}"`);
    }

    const selfClosing = tag === "br" || tag === "hr" || tag === "img" ? " /" : "";
    return `<${tag}${safeAttrs.length ? " " + safeAttrs.join(" ") : ""}${selfClosing}>`;
  });

  return cleaned.trim();
}
