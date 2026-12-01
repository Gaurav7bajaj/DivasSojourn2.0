import DOMPurify from "isomorphic-dompurify";

const HTML_TAG_RE = /<\/?[a-z][\s\S]*>/i;

/** True when stored content already looks like HTML (TipTap output). */
export function looksLikeHtml(content: string): boolean {
  return HTML_TAG_RE.test(content);
}

/**
 * Convert legacy plain-text posts into simple HTML paragraphs so TipTap
 * and the public renderer can treat everything as HTML.
 */
export function plainTextToHtml(content: string): string {
  const trimmed = content.trim();
  if (!trimmed) return "";

  return trimmed
    .split(/\n{2,}/)
    .map((block) => {
      const withBreaks = escapeHtml(block).replace(/\n/g, "<br>");
      return `<p>${withBreaks}</p>`;
    })
    .join("");
}

export function toEditorHtml(content: string): string {
  if (!content) return "";
  return looksLikeHtml(content) ? content : plainTextToHtml(content);
}

/** Strip tags for empty-content checks (TipTap often saves `<p></p>`). */
export function htmlToPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .trim();
}

export function isEmptyBlogHtml(html: string): boolean {
  return htmlToPlainText(html).length === 0;
}

const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "a",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "blockquote",
  "hr",
  "code",
  "pre",
  "span",
];

const ALLOWED_ATTR = ["href", "target", "rel", "class"];

/** Sanitize TipTap HTML for safe public rendering. */
export function sanitizeBlogHtml(html: string): string {
  if (!html) return "";

  const source = looksLikeHtml(html) ? html : plainTextToHtml(html);

  return DOMPurify.sanitize(source, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    ADD_ATTR: ["target"],
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
