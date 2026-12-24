import { randomUUID } from "node:crypto";
import { and, asc, count, desc, eq, inArray, ne } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { USER_ROLE } from "@/lib/auth/permissions";
import { getTimeZone } from "@/lib/site/time";
import { toSlug } from "@/lib/slug";
import type { Post, PostCategory, PostCategoryInput, PostInput, PostOption, PostRow } from "./types";

const { post, postCategory, user } = schema;

const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
};

/** Mọi bài viết, mới sửa trước. Bảng quản trị lọc và phân trang ở trình duyệt. */
export async function listPosts(): Promise<PostRow[]> {
  const rows = await db
    .select({
      id: post.id,
      title: post.title,
      image: post.cover,
      category: postCategory.name,
      status: post.status,
      updatedAt: post.updatedAt,
    })
    .from(post)
    .leftJoin(postCategory, eq(postCategory.id, post.categoryId))
    .orderBy(desc(post.updatedAt), asc(post.id));
  const dateFormat = new Intl.DateTimeFormat("en-GB", { ...DATE_OPTIONS, timeZone: await getTimeZone() });
  const formatDate = (date: Date) => dateFormat.format(date).replace(",", "");
  return rows.map((row) => ({ ...row, category: row.category ?? "", updatedAt: formatDate(row.updatedAt) }));
}

export async function getPost(id: string): Promise<Post | undefined> {
  const [row] = await db.select().from(post).where(eq(post.id, id));
  if (!row) return undefined;
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    categoryId: row.categoryId,
    status: row.status,
    publishedAt: row.publishedAt,
    cover: row.cover,
    coverAlt: row.coverAlt,
    coverPrompt: row.coverPrompt,
    excerpt: row.excerpt,
    content: row.content,
    authorId: row.authorId,
    editorId: row.editorId,
    moderatorId: row.moderatorId,
    ru: row.ru,
    reviewNote: row.reviewNote,
  };
}

/** `wanted` đổi thành slug chưa bài nào dùng, thêm -2, -3… khi trùng. */
/** `reserved`: slug đã dành cho bài khác chưa lưu (nhập nhiều bài một lúc). */
export async function uniquePostSlug(wanted: string, except?: string, reserved?: Set<string>): Promise<string> {
  const base = toSlug(wanted) || "bai-viet";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (reserved?.has(slug)) continue;
    const [row] = await db
      .select({ id: post.id })
      .from(post)
      .where(except ? and(eq(post.slug, slug), ne(post.id, except)) : eq(post.slug, slug));
    if (!row) return slug;
  }
}

export async function createPost(input: PostInput, userId: string | null) {
  const id = randomUUID();
  await db.insert(post).values({ id, ...input, updatedBy: userId });
  return id;
}

/** False khi bài không còn. Lý do từ chối cũ bị xóa khi bài được gửi duyệt lại hoặc xuất bản. */
export async function updatePost(id: string, input: PostInput, userId: string) {
  const cleared = input.status === "pending" || input.status === "published";
  const updated = await db
    .update(post)
    .set({ ...input, ...(cleared && { reviewNote: "" }), updatedAt: new Date(), updatedBy: userId })
    .where(eq(post.id, id))
    .returning({ id: post.id });
  return updated.length > 0;
}

/** Kết quả duyệt bài đang chờ: xuất bản, hoặc trả về kèm lý do. False khi bài không còn chờ duyệt. */
export async function reviewPost(id: string, approved: boolean, note: string, userId: string) {
  const updated = await db
    .update(post)
    .set({
      status: approved ? "published" : "rejected",
      reviewNote: approved ? "" : note,
      updatedAt: new Date(),
      updatedBy: userId,
    })
    .where(and(eq(post.id, id), eq(post.status, "pending")))
    .returning({ id: post.id });
  return updated.length > 0;
}

/** Số bài đã xoá. */
export async function deletePosts(ids: string[]) {
  if (!ids.length) return 0;
  const deleted = await db.delete(post).where(inArray(post.id, ids)).returning({ id: post.id });
  return deleted.length;
}

/*
 * Chuyên mục
 */

export async function listPostCategories(): Promise<PostCategory[]> {
  const [categories, counts] = await Promise.all([
    db
      .select({
        id: postCategory.id,
        slug: postCategory.slug,
        name: postCategory.name,
        description: postCategory.description,
        image: postCategory.image,
        ru: postCategory.ru,
      })
      .from(postCategory)
      .orderBy(asc(postCategory.position), asc(postCategory.createdAt)),
    db.select({ categoryId: post.categoryId, n: count() }).from(post).groupBy(post.categoryId),
  ]);
  const byCategory = new Map(counts.map((row) => [row.categoryId, row.n]));
  return categories.map(({ ru, ...category }) => ({
    ...category,
    nameRu: ru?.name ?? "",
    descriptionRu: ru?.description ?? "",
    postCount: byCategory.get(category.id) ?? 0,
  }));
}

/** True khi đường dẫn đã thuộc chuyên mục khác. */
export async function categorySlugTaken(slug: string, except?: string) {
  const [row] = await db
    .select({ id: postCategory.id })
    .from(postCategory)
    .where(except ? and(eq(postCategory.slug, slug), ne(postCategory.id, except)) : eq(postCategory.slug, slug));
  return !!row;
}

export async function createPostCategory(input: PostCategoryInput) {
  const id = randomUUID();
  // Chuyên mục mới đứng cuối danh sách
  const [last] = await db
    .select({ position: postCategory.position })
    .from(postCategory)
    .orderBy(desc(postCategory.position))
    .limit(1);
  await db.insert(postCategory).values({ id, ...input, position: (last?.position ?? -1) + 1 });
  return id;
}

/** False khi chuyên mục không còn. */
export async function updatePostCategory(id: string, input: PostCategoryInput) {
  const updated = await db
    .update(postCategory)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(postCategory.id, id))
    .returning({ id: postCategory.id });
  return updated.length > 0;
}

/** False khi chuyên mục không còn. Bài thuộc chuyên mục được giữ lại, chỉ mất chuyên mục. */
export async function deletePostCategory(id: string) {
  const deleted = await db.delete(postCategory).where(eq(postCategory.id, id)).returning({ id: postCategory.id });
  return deleted.length > 0;
}

/*
 * Lựa chọn trong form bài viết
 */

export async function postFormOptions(): Promise<{ categories: PostOption[]; people: PostOption[] }> {
  const [categories, people] = await Promise.all([
    db
      .select({ value: postCategory.id, label: postCategory.name })
      .from(postCategory)
      .orderBy(asc(postCategory.position), asc(postCategory.createdAt)),
    // Tác giả, biên tập viên, quản trị nội dung đều là tài khoản quản trị
    db.select({ value: user.id, label: user.name }).from(user).where(ne(user.role, USER_ROLE)).orderBy(asc(user.name)),
  ]);
  return { categories, people };
}

/** Id thật sự có trong DB, để không lưu id bịa. */
export async function knownPostRefs() {
  const { categories, people } = await postFormOptions();
  return {
    categories: new Set(categories.map((c) => c.value)),
    people: new Set(people.map((p) => p.value)),
  };
}
