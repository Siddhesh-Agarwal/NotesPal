import DOMPurify from "dompurify";

const NOTE_ALLOWED_TAGS = [
  "p",
  "h1",
  "h2",
  "h3",
  "strong",
  "em",
  "u",
  "s",
  "code",
  "pre",
  "blockquote",
  "ul",
  "ol",
  "li",
  "hr",
  "br",
  "a",
];

const NOTE_ALLOWED_ATTR = ["href", "target", "rel"];

export function sanitizeNoteHtml(html: string): string {
  if (typeof window === "undefined") {
    return "";
  }
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: NOTE_ALLOWED_TAGS,
    ALLOWED_ATTR: NOTE_ALLOWED_ATTR,
  });
}

export function isNoteEmpty(html: string): boolean {
  const withRuleMarker = html.replace(/<hr\b[^>]*>/gi, "x");
  const text = withRuleMarker
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .trim();
  return text.length === 0;
}

export function normalizeLinkUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) {
    return null;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    const protocol = value.slice(0, value.indexOf(":")).toLowerCase();
    return protocol === "http" || protocol === "https" || protocol === "mailto"
      ? value
      : null;
  }
  return `https://${value}`;
}
