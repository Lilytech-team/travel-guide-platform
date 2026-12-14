/*
 * Lọc HTML của thân bài theo danh sách cho phép. Thân bài được hiển thị bằng
 * `dangerouslySetInnerHTML`, nên HTML do AI hay trình duyệt gửi lên phải lọc
 * trên máy chủ trước khi dùng. Viết tay vì danh sách thẻ cần hỗ trợ rất ngắn.
 */

/** Thẻ được giữ, kèm các thuộc tính được phép. */
const ALLOWED: Record<string, string[]> = {
  p: [],
  br: [],
  strong: [],
  b: [],
  em: [],
  i: [],
  u: [],
  s: [],
  blockquote: [],
  h2: [],
  h3: [],
  h4: [],
  ul: [],
  ol: [],
  li: [],
  a: ["href", "title", "target", "rel"],
};

/** Không có thẻ đóng nên không đưa vào ngăn xếp thẻ đang mở. */
const VOID = new Set(["br"]);

/** Bỏ cả thẻ lẫn mọi thứ nằm giữa thẻ mở và thẻ đóng. */
const RAW = new Set(["script", "style", "noscript", "template", "svg", "math", "iframe"]);

const TAG = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)\/?>/g;
const ATTRIBUTE = /([a-zA-Z][a-zA-Z0-9-]*)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g;

/** `&` đứng riêng, trừ khi nó đã mở một entity như `&nbsp;` mà contentEditable hay ghi. */
const LOOSE_AMP = /&(?![a-zA-Z][a-zA-Z0-9]{1,30};|#\d{1,7};|#x[0-9a-fA-F]{1,6};)/g;

const escapeText = (value: string) => value.replace(LOOSE_AMP, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const escapeAttribute = (value: string) => escapeText(value).replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Trình duyệt giải mã entity trước khi đọc scheme (`&#106;avascript:`), nên phải giải mã trước khi kiểm tra. */
function decodeEntities(value: string) {
  return value
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);?/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&amp;/gi, "&");
}

/** Chỉ giữ URL có scheme vô hại hoặc đường dẫn tương đối. */
function safeUrl(value: string) {
  const url = decodeEntities(value).replace(/[\u0000- ]/g, "").trim();
  // "//evil.test" trông như đường dẫn nhưng là domain khác
  if (url.startsWith("//")) return null;
  if (url.startsWith("/") || url.startsWith("#") || url.startsWith("?")) return url;
  const scheme = url.match(/^([a-z][a-z0-9+.-]*):/i)?.[1].toLowerCase();
  if (!scheme) return url;
  return ["http", "https", "mailto", "tel"].includes(scheme) ? url : null;
}

function attributes(tag: string, raw: string) {
  const allowed = ALLOWED[tag];
  const out: string[] = [];
  let external = false;

  for (const match of raw.matchAll(ATTRIBUTE)) {
    const name = match[1].toLowerCase();
    if (!allowed.includes(name)) continue;
    let value = (match[2] ?? "").replace(/^["']|["']$/g, "");
    if (name === "href") {
      const href = safeUrl(value);
      if (!href) return null;
      external = /^https?:/i.test(href);
      value = href;
    } else if (name === "target" || name === "rel") {
      continue; // viết lại bên dưới
    }
    out.push(match[2] === undefined ? name : `${name}="${escapeAttribute(value)}"`);
  }

  // Link ra ngoài mở tab mới; `noopener` để tab đó không với ngược lại trang này
  if (external) out.push('target="_blank"', 'rel="noopener noreferrer"');
  return out;
}

export function sanitizeRichText(html: string): string {
  const out: string[] = [];
  const open: string[] = [];
  let skipUntil = "";
  let last = 0;

  for (const match of html.matchAll(TAG)) {
    const [source, closing, rawName, rawAttributes] = match;
    const name = rawName.toLowerCase();
    const text = html.slice(last, match.index);
    last = match.index + source.length;

    if (skipUntil) {
      if (closing && name === skipUntil) skipUntil = "";
      continue;
    }
    out.push(escapeText(text));

    if (RAW.has(name)) {
      if (!closing) skipUntil = name;
      continue;
    }
    if (!(name in ALLOWED)) continue;

    if (closing) {
      // Thẻ đóng không khớp sẽ phá vỡ các thẻ bao quanh
      const at = open.lastIndexOf(name);
      if (at === -1) continue;
      while (open.length > at) out.push(`</${open.pop()}>`);
      continue;
    }

    const kept = attributes(name, rawAttributes);
    if (!kept) continue;
    out.push(`<${name}${kept.length ? ` ${kept.join(" ")}` : ""}>`);
    if (!VOID.has(name)) open.push(name);
  }

  if (!skipUntil) out.push(escapeText(html.slice(last)));
  while (open.length) out.push(`</${open.pop()}>`);
  return out.join("").trim();
}

/** Chữ thuần từ HTML, cho tóm tắt và đầu vào của AI. */
export function htmlToPlainText(html: string): string {
  return decodeEntities(html.replace(/<[^>]*>/g, " "))
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/** Chữ của các thẻ `<h2>`, theo thứ tự trong bài. */
export function htmlHeadings(html: string): string[] {
  return [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((match) => htmlToPlainText(match[1]));
}
