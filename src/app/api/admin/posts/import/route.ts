import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize, sessionCan } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { importContext, readImportRow, readSheetRows } from "@/lib/posts/import";
import { POSTS_TAG } from "@/lib/posts/public";
import { createPost } from "@/lib/posts/store";
import { MAX_IMPORT_ROWS, type PostImportCreated, type PostImportPreview } from "@/lib/posts/xlsx";

/**
 * Nhập bài viết từ file Excel (trình duyệt đã đọc file thành các dòng).
 * `mode: "check"` chỉ kiểm tra và trả bản xem trước; `mode: "create"` tạo các dòng hợp lệ.
 */
export async function POST(request: Request) {
  const guard = await authorize("post.create");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const rows = readSheetRows(body?.rows);
  if (!rows) return NextResponse.json({ error: t("Dữ liệu không hợp lệ.") }, { status: 400 });
  if (rows.length === 0) return NextResponse.json({ error: t("File không có dòng bài viết nào.") }, { status: 400 });
  if (rows.length > MAX_IMPORT_ROWS) {
    return NextResponse.json({ error: t("Mỗi lần nhập tối đa {n} bài.", { n: MAX_IMPORT_ROWS }) }, { status: 400 });
  }

  const ctx = await importContext(sessionCan(guard.session, "post.publish"), t);
  const previews: PostImportPreview[] = [];
  const created: PostImportCreated[] = [];
  const create = body?.mode === "create";

  // Lần lượt từng dòng để slug trong cùng file không trùng nhau
  for (const row of rows) {
    const { preview, input } = await readImportRow(row, ctx);
    previews.push(preview);
    if (create && input) {
      const id = await createPost(input, guard.session.user.id);
      created.push({ line: row.line, id, title: input.title, slug: input.slug });
    }
  }

  if (created.length) {
    revalidatePath("/admin/posts");
    revalidateTag(POSTS_TAG, { expire: 0 });
  }
  return NextResponse.json({ previews, created });
}
