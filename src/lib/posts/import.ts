import { asc, eq, inArray, ne } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { AdminT } from "@/lib/admin/i18n";
import { USER_ROLE } from "@/lib/auth/permissions";
import type { PostSr } from "@/lib/i18n/content";
import { getTimeZone, siteToday } from "@/lib/site/time";
import { isStoredMediaUrl } from "@/lib/storage";
import { readContent, str } from "./content";
import { uniquePostSlug } from "./store";
import { postHref, type PostContentBlock, type PostInput } from "./types";
import { MAX_CELL, POST_SHEET_COLUMNS, type PostExportRow, type PostImportPreview, type PostSheetRow } from "./xlsx";

const { post, postCategory, user } = schema;

const fold = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .trim()
    .toLowerCase();

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Có thẻ HTML thì coi cả ô là HTML, không thì là văn bản thường. */
const LOOKS_HTML = /<\/?(p|br|h[1-6]|ul|ol|li|strong|b|em|i|u|s|a|blockquote|img|iframe|video|div|span)\b[^>]*>/i;

/** Ảnh, video nhúng nằm giữa HTML được tách thành khối riêng của thân bài. */
const MEDIA = /<(img|iframe|video)\b([^>]*)>(?:\s*<\/(?:iframe|video)>)?/gi;

const attr = (attrs: string, name: string) =>
  attrs.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"))?.slice(2).find(Boolean) ?? "";

/**
 * Văn bản thường thành HTML: dòng trống tách đoạn, xuống dòng giữ nguyên.
 * Hỗ trợ vài cú pháp quen thuộc: "## " tiêu đề, "### " tiêu đề nhỏ, "- " danh sách.
 */
function plainToHtml(text: string) {
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const lines = chunk.split("\n").map((line) => line.trim());
      if (lines.length === 1 && /^###\s+/.test(lines[0])) return `<h3>${escapeHtml(lines[0].replace(/^###\s+/, ""))}</h3>`;
      if (lines.length === 1 && /^##\s+/.test(lines[0])) return `<h2>${escapeHtml(lines[0].replace(/^##\s+/, ""))}</h2>`;
      if (lines.every((line) => /^[-*•]\s+/.test(line))) {
        return `<ul>${lines.map((line) => `<li>${escapeHtml(line.replace(/^[-*•]\s+/, ""))}</li>`).join("")}</ul>`;
      }
      return `<p>${lines.map(escapeHtml).join("<br>")}</p>`;
    })
    .join("");
}

/** Ô nội dung thành các khối thân bài. Ảnh/video không hợp lệ bị bỏ kèm cảnh báo; quá dài thì null. */
function readBody(raw: string, warnings: string[], label: string, t: AdminT): PostContentBlock[] | null {
  if (!raw.trim()) return [];
  if (!LOOKS_HTML.test(raw)) return readContent([{ type: "text", html: plainToHtml(raw) }]);

  const blocks: unknown[] = [];
  let dropped = 0;
  let last = 0;
  for (const match of raw.matchAll(MEDIA)) {
    blocks.push({ type: "text", html: raw.slice(last, match.index) });
    last = match.index + match[0].length;
    const src = attr(match[2], "src");
    if (match[1].toLowerCase() === "img") {
      if (src && isStoredMediaUrl(src)) {
        blocks.push({ type: "image", src, alt: attr(match[2], "alt"), caption: "", prompt: "" });
      } else dropped++;
    } else {
      const video = readContent([{ type: "video", src, caption: "" }]);
      if (video) blocks.push(...video);
      else dropped++;
    }
  }
  blocks.push({ type: "text", html: raw.slice(last) });
  if (dropped) warnings.push(t("{column}: bỏ {n} ảnh/video không tải lên từ trang quản trị.", { column: t(label), n: dropped }));
  return readContent(blocks);
}

/** "yyyy-mm-dd" hoặc "dd/mm/yyyy" thành yyyy-mm-dd; ngày không có thật thì rỗng. */
function readDate(value: string) {
  const iso = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  const vn = value.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  const [y, m, d] = iso ? [iso[1], iso[2], iso[3]] : vn ? [vn[3], vn[2], vn[1]] : [];
  if (!y) return "";
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  if (date.getUTCMonth() !== Number(m) - 1 || date.getUTCDate() !== Number(d)) return "";
  return date.toISOString().slice(0, 10);
}

type ImportStatus = PostImportPreview["status"];

const STATUS_WORDS: Record<string, ImportStatus> = {
  "": "draft",
  draft: "draft",
  "ban nhap": "draft",
  nhap: "draft",
  pending: "pending",
  "cho duyet": "pending",
  "gui duyet": "pending",
  published: "published",
  "da xuat ban": "published",
  "xuat ban": "published",
  "da dang": "published",
  "pending review": "pending",
  // Chữ Serbia, đã bỏ dấu
  nacrt: "draft",
  "na cekanju": "pending",
  objavljeno: "published",
};

type ImportContext = {
  /** Dịch lỗi, cảnh báo theo ngôn ngữ quản trị */
  t: AdminT;
  canPublish: boolean;
  categories: Map<string, { id: string; name: string }>;
  people: Map<string, { id: string; name: string }>;
  titles: Set<string>;
  /** Slug đã dùng cho các dòng trước trong cùng file */
  slugs: Set<string>;
  seenTitles: Set<string>;
};

/** Dữ liệu dùng chung khi kiểm tra cả file: chuyên mục, người viết, tiêu đề đã có. */
export async function importContext(canPublish: boolean, t: AdminT): Promise<ImportContext> {
  const [categories, people, titles] = await Promise.all([
    db.select({ id: postCategory.id, name: postCategory.name, slug: postCategory.slug }).from(postCategory),
    db.select({ id: user.id, name: user.name, email: user.email }).from(user).where(ne(user.role, USER_ROLE)).orderBy(asc(user.name)),
    db.select({ title: post.title }).from(post),
  ]);
  return {
    t,
    canPublish,
    categories: new Map(categories.flatMap((c) => [[fold(c.name), c], [fold(c.slug), c]] as const)),
    people: new Map(people.flatMap((p) => [[fold(p.name), p], [fold(p.email), p]] as const)),
    titles: new Set(titles.map((row) => fold(row.title))),
    slugs: new Set(),
    seenTitles: new Set(),
  };
}

/** Giá trị từ trình duyệt gửi lên: chỉ giữ các cột đã biết, đều là chữ. */
export function readSheetRows(raw: unknown): PostSheetRow[] | null {
  if (!Array.isArray(raw)) return null;
  return raw.map((item, index) => {
    const body = (item ?? {}) as Record<string, unknown>;
    const line = Number(body.line);
    const row: PostSheetRow = { line: Number.isInteger(line) && line > 0 ? line : index + 2 };
    for (const { key } of POST_SHEET_COLUMNS) row[key] = str(body[key], MAX_CELL);
    return row;
  });
}

/**
 * Một dòng Excel thành bài viết sẵn sàng lưu, kèm bản xem trước và các lỗi/cảnh báo.
 * Gọi lần lượt từng dòng để slug trong cùng file không trùng nhau.
 */
export async function readImportRow(row: PostSheetRow, ctx: ImportContext) {
  const { t } = ctx;
  const errors: string[] = [];
  const warnings: string[] = [];
  const value = (key: keyof PostSheetRow) => String(row[key] ?? "").trim();

  const title = value("title").slice(0, 300);
  if (!title) errors.push(t("Thiếu tiêu đề."));
  else if (value("title").length > 300) warnings.push(t("Tiêu đề dài hơn 300 ký tự, đã cắt bớt."));
  if (title && ctx.titles.has(fold(title))) warnings.push(t("Đã có bài viết cùng tiêu đề trên hệ thống."));
  if (title && ctx.seenTitles.has(fold(title))) warnings.push(t("Tiêu đề trùng với một dòng khác trong file."));
  if (title) ctx.seenTitles.add(fold(title));

  const wantedStatus = STATUS_WORDS[fold(value("status"))];
  let status: ImportStatus = wantedStatus ?? "draft";
  if (!wantedStatus) warnings.push(t('Trạng thái "{value}" không rõ, sẽ lưu là Bản nháp.', { value: value("status") }));
  if (status === "published" && !ctx.canPublish) {
    status = "pending";
    warnings.push(t("Tài khoản không có quyền xuất bản, bài sẽ được gửi duyệt."));
  }

  let publishedAt = await siteToday();
  if (value("publishedAt")) {
    const date = readDate(value("publishedAt"));
    if (date) publishedAt = date;
    else errors.push(t('Ngày đăng "{value}" không hợp lệ (dùng yyyy-mm-dd hoặc dd/mm/yyyy).', { value: value("publishedAt") }));
  }

  const category = value("category") ? ctx.categories.get(fold(value("category"))) : undefined;
  if (value("category") && !category) warnings.push(t('Không có chuyên mục "{value}", bài sẽ không có chuyên mục.', { value: value("category") }));

  const author = value("author") ? ctx.people.get(fold(value("author"))) : undefined;
  if (value("author") && !author) warnings.push(t('Không có tài khoản "{value}", tác giả để trống.', { value: value("author") }));

  let cover: string | null = value("cover") || null;
  if (cover && !isStoredMediaUrl(cover)) {
    warnings.push(t("Ảnh bìa không phải ảnh tải lên từ trang quản trị, đã bỏ qua."));
    cover = null;
  }

  const content = readBody(value("content"), warnings, "Nội dung", t);
  if (!content) errors.push(t("Nội dung quá dài."));
  else if (content.length === 0) warnings.push(t("Bài chưa có nội dung."));

  let sr: PostSr | null = null;
  const contentSr = readBody(value("contentSr"), warnings, "Nội dung (SR)", t);
  if (!contentSr) errors.push(t("Nội dung tiếng Serbia quá dài."));
  else {
    const filled = Object.entries({
      title: value("titleSr").slice(0, 300),
      excerpt: value("excerptSr").slice(0, 1000),
      content: contentSr,
    }).filter(([, part]) => part.length > 0);
    if (filled.length) sr = Object.fromEntries(filled);
  }

  // Lỗi thì không giữ chỗ slug, để dòng sửa lại sau vẫn nhận được slug đẹp
  const slug = errors.length ? "" : await uniquePostSlug(value("slug") || title, undefined, ctx.slugs);
  if (slug) ctx.slugs.add(slug);

  const preview: PostImportPreview = {
    line: row.line,
    title,
    slug,
    category: category?.name ?? "",
    status,
    publishedAt,
    author: author?.name ?? "",
    excerpt: value("excerpt").slice(0, 1000),
    cover,
    content: content ?? [],
    hasSr: sr !== null,
    errors,
    warnings,
  };
  const input: PostInput | null = errors.length
    ? null
    : {
        title,
        slug,
        categoryId: category?.id ?? null,
        status,
        publishedAt,
        cover,
        coverAlt: value("coverAlt").slice(0, 300),
        coverPrompt: "",
        excerpt: preview.excerpt,
        content: content ?? [],
        authorId: author?.id ?? null,
        editorId: null,
        moderatorId: null,
        sr,
      };
  return { preview, input };
}

/** Thân bài thành HTML để ghi vào một ô Excel; nhập lại vẫn ra đúng các khối. */
function bodyToHtml(blocks: PostContentBlock[] | undefined) {
  return (blocks ?? [])
    .map((block) => {
      if (block.type === "text") return block.html;
      if (block.type === "image") return `<img src="${block.src}" alt="${escapeHtml(block.alt).replace(/"/g, "&quot;")}">`;
      return `<iframe src="${block.src}"></iframe>`;
    })
    .join("\n");
}

const UPDATED_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
};

const STATUS_TEXT = { draft: "Bản nháp", pending: "Chờ duyệt", published: "Đã xuất bản", rejected: "Bị từ chối" } as const;

/** Các bài cần xuất, giữ theo thứ tự `ids`. */
export async function exportPosts(ids: string[], origin: string, t: AdminT): Promise<PostExportRow[]> {
  if (ids.length === 0) return [];
  const rows = await db
    .select({
      id: post.id,
      title: post.title,
      slug: post.slug,
      status: post.status,
      publishedAt: post.publishedAt,
      excerpt: post.excerpt,
      content: post.content,
      cover: post.cover,
      coverAlt: post.coverAlt,
      sr: post.sr,
      updatedAt: post.updatedAt,
      category: postCategory.name,
      author: user.name,
    })
    .from(post)
    .leftJoin(postCategory, eq(postCategory.id, post.categoryId))
    .leftJoin(user, eq(user.id, post.authorId))
    .where(inArray(post.id, ids));
  const byId = new Map(rows.map((row) => [row.id, row]));
  const updatedFormat = new Intl.DateTimeFormat("en-GB", { ...UPDATED_OPTIONS, timeZone: await getTimeZone() });
  const cell = (value: string) => value.slice(0, MAX_CELL);

  return ids.flatMap((id) => {
    const row = byId.get(id);
    if (!row) return [];
    return [
      {
        title: row.title,
        slug: row.slug,
        category: row.category ?? "",
        status: t(STATUS_TEXT[row.status]),
        publishedAt: row.publishedAt,
        author: row.author ?? "",
        excerpt: row.excerpt,
        content: cell(bodyToHtml(row.content)),
        cover: row.cover ?? "",
        coverAlt: row.coverAlt,
        titleSr: row.sr?.title ?? "",
        excerptSr: row.sr?.excerpt ?? "",
        contentSr: cell(bodyToHtml(row.sr?.content)),
        link: row.status === "published" ? `${origin}${postHref(row.slug)}` : "",
        updatedAt: updatedFormat.format(row.updatedAt).replace(",", ""),
        id: row.id,
      },
    ];
  });
}
