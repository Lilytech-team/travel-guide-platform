/** Một đoạn của ô chữ có liên kết: chữ thường, hoặc chữ kèm `href`. */
export type TextPart = { text: string; href?: string };

/** `[chữ](liên kết)`; liên kết được chứa một cặp ngoặc, vd. /wiki/Baikal_(lake). */
const LINK_RE = /\[([^[\]]+)\]\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g;

/** Tách chuỗi thành chữ thường và liên kết. Không kiểm tra liên kết, xem `isLink`. */
export function parseLinks(value: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of value.matchAll(LINK_RE)) {
    if (match.index > last) parts.push({ text: value.slice(last, match.index) });
    parts.push({ text: match[1], href: match[2].trim() });
    last = match.index + match[0].length;
  }
  if (last < value.length) parts.push({ text: value.slice(last) });
  return parts;
}
