/*
  Allowlist HTML sanitizer for job descriptions from the Website API (description_html).
  Keeps only: p, ul, ol, li, strong, b, em, i, h2-h4, br. Every attribute is removed. Elements that are not on the
  list are unwrapped (their text stays), except script/style/iframe/object/embed/svg/math/template/noscript and
  similar, which are dropped with their content. Links are never kept (their text is).
  Browser only (uses DOMParser). Without a DOM it falls back to escaped plain text.
*/

const ALLOWED = new Set(["P", "UL", "OL", "LI", "STRONG", "B", "EM", "I", "H2", "H3", "H4", "BR"]);
const DROP_WITH_CONTENT = new Set([
  "SCRIPT",
  "STYLE",
  "IFRAME",
  "OBJECT",
  "EMBED",
  "SVG",
  "MATH",
  "TEMPLATE",
  "NOSCRIPT",
  "LINK",
  "META",
  "FORM",
  "INPUT",
  "BUTTON",
  "TEXTAREA",
  "SELECT",
  "AUDIO",
  "VIDEO",
  "CANVAS",
  "HEAD",
  "TITLE",
  "BASE",
  "FRAME",
  "FRAMESET",
]);

function escapeText(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function clean(node: Node, doc: Document): Node[] {
  if (node.nodeType === 3) return [doc.createTextNode(node.textContent || "")];
  if (node.nodeType !== 1) return [];
  const el = node as Element;
  const tag = el.tagName.toUpperCase();
  if (DROP_WITH_CONTENT.has(tag)) return [];
  const kids: Node[] = [];
  el.childNodes.forEach((c) => kids.push(...clean(c, doc)));
  if (!ALLOWED.has(tag)) return kids; // unwrap
  const out = doc.createElement(tag.toLowerCase()); // no attributes copied
  if (tag !== "BR") kids.forEach((k) => out.appendChild(k));
  return [out];
}

export function sanitizeHtml(html: string | null | undefined): string {
  const src = (html || "").trim();
  if (!src) return "";
  if (typeof DOMParser === "undefined") return `<p>${escapeText(src.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim())}</p>`;
  const parsed = new DOMParser().parseFromString(src, "text/html");
  const target = parsed.implementation.createHTMLDocument("");
  const box = target.createElement("div");
  parsed.body.childNodes.forEach((c) => clean(c, target).forEach((n) => box.appendChild(n)));
  return box.innerHTML.trim();
}
