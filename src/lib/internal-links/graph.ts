import { ne } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { PostContentBlock, PostStatus } from "@/lib/db/schema";
import type { LinkDetail, LinkRef, LinkRow } from "./types";

/*
 * Đồ thị link giữa các bài, dựng lại từ HTML mỗi lần đọc. Vài trăm bài chỉ là
 * một câu select và vài phép regex, nên không cần bảng riêng phải giữ đồng bộ.
 * Bài bị từ chối không tính.
 */

export type LoadedPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  status: PostStatus;
  content: PostContentBlock[];
  linkedAt: Date | null;
  createdAt: Date;
};

export async function loadPosts(): Promise<LoadedPost[]> {
  const { post } = schema;
  return db
    .select({
      id: post.id,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      status: post.status,
      content: post.content,
      linkedAt: post.linkedAt,
      createdAt: post.createdAt,
    })
    .from(post)
    .where(ne(post.status, "rejected"));
}

export const htmlOf = (content: PostContentBlock[]) =>
  content.flatMap((block) => (block.type === "text" ? [block.html] : [])).join("");

const ANCHOR = /<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi;
const HREF = /\bhref\s*=\s*"([^"]*)"/i;
const POST_PATH = /^\/(?:(?:vi|en|ru|sr)\/)?(?:bai-viet|blog)\/([^/?#]+)\/?$/i;

const decode = (text: string) =>
  text
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();

/** Đường dẫn trong site của một href ("/blog/x"), hoặc null nếu là link ra ngoài. */
export function internalPath(href: string): string | null {
  const value = href.trim();
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  const path = value.split(/[?#]/)[0];
  return path.length > 1 ? path.replace(/\/+$/, "") : "/";
}

/** Slug bài viết mà đường dẫn trỏ tới, hoặc null. */
export function slugOfPath(path: string): string | null {
  const match = POST_PATH.exec(path);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

/** Các link nội bộ trong thân bài: đường dẫn đã chuẩn hoá và chữ của anchor. */
export function internalAnchors(content: PostContentBlock[]): { path: string; anchor: string }[] {
  const out: { path: string; anchor: string }[] = [];
  for (const match of htmlOf(content).matchAll(ANCHOR)) {
    const href = HREF.exec(match[1])?.[1];
    const path = href ? internalPath(href) : null;
    if (path) out.push({ path, anchor: decode(match[2]) });
  }
  return out;
}

type Graph = {
  /** id bài → slug các bài khác nó link tới */
  outgoing: Map<string, Set<string>>;
  /** slug → id các bài khác link tới nó */
  incoming: Map<string, Set<string>>;
  homepage: Set<string>;
};

export function buildGraph(posts: LoadedPost[]): Graph {
  const slugs = new Set(posts.map((p) => p.slug));
  const outgoing = new Map<string, Set<string>>();
  const incoming = new Map<string, Set<string>>();
  const homepage = new Set<string>();
  for (const post of posts) {
    const targets = new Set<string>();
    for (const { path } of internalAnchors(post.content)) {
      if (path === "/") homepage.add(post.id);
      const slug = slugOfPath(path);
      if (slug && slug !== post.slug && slugs.has(slug)) targets.add(slug);
    }
    outgoing.set(post.id, targets);
    for (const slug of targets) {
      if (!incoming.has(slug)) incoming.set(slug, new Set());
      incoming.get(slug)!.add(post.id);
    }
  }
  return { outgoing, incoming, homepage };
}

/** Mọi bài kèm số link ra / vào, mới tạo trước. */
export async function listLinkRows(): Promise<LinkRow[]> {
  const posts = await loadPosts();
  const graph = buildGraph(posts);
  return posts
    .map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      status: post.status,
      outgoing: graph.outgoing.get(post.id)?.size ?? 0,
      incoming: graph.incoming.get(post.slug)?.size ?? 0,
      homepage: graph.homepage.has(post.id),
      linkedAt: post.linkedAt?.toISOString() ?? null,
      createdAt: post.createdAt.toISOString(),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
}

/** Từng link ra và link vào của một bài, để xem và gỡ. Null khi không có bài. */
export async function getLinkDetail(id: string): Promise<LinkDetail | null> {
  const posts = await loadPosts();
  const subject = posts.find((p) => p.id === id);
  if (!subject) return null;
  const bySlug = new Map(posts.map((p) => [p.slug, p]));

  const outgoing: LinkRef[] = internalAnchors(subject.content).map(({ path, anchor }) => {
    const target = bySlug.get(slugOfPath(path) ?? "");
    return {
      postId: target?.id ?? null,
      title: path === "/" ? "Trang chủ" : (target?.title ?? path),
      href: path,
      anchor,
    };
  });

  const incoming: LinkRef[] = [];
  for (const post of posts) {
    if (post.id === subject.id) continue;
    for (const { path, anchor } of internalAnchors(post.content)) {
      if (slugOfPath(path) === subject.slug) incoming.push({ postId: post.id, title: post.title, href: path, anchor });
    }
  }
  return { outgoing, incoming };
}
