import { after, NextResponse } from "next/server";
import { authorize, sessionCan } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import {
  cancelAiJobs,
  enqueueAiJobs,
  kickAiQueue,
  listAiJobs,
  removeAiJobs,
  retryAiJobs,
  type NewAiJob,
} from "@/lib/posts/ai-queue";
import { DEFAULT_AI_OPTIONS, MAX_AI_ROWS, type AiJobOptions } from "@/lib/posts/ai-queue-types";
import { MAX_ILLUSTRATIONS } from "@/lib/posts/ai-types";
import { listPostCategories } from "@/lib/posts/store";

const str = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

function readOptions(raw: unknown, canPublish: boolean): AiJobOptions {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const length = ["short", "medium", "long"].includes(o.length as string)
    ? (o.length as AiJobOptions["length"])
    : DEFAULT_AI_OPTIONS.length;
  let status = ["draft", "pending", "published"].includes(o.status as string)
    ? (o.status as AiJobOptions["status"])
    : DEFAULT_AI_OPTIONS.status;
  // Không có quyền xuất bản thì bài viết xong chờ người khác duyệt
  if (status === "published" && !canPublish) status = "pending";
  return {
    length,
    status,
    cover: o.cover !== false,
    images: Math.min(MAX_ILLUSTRATIONS, Math.max(0, Math.round(Number(o.images) || 0))),
    translate: o.translate === true,
  };
}

/** Danh sách hàng đợi để trang quản trị hỏi tiến độ. Cũng đánh thức bộ chạy nếu tiến trình vừa khởi động lại. */
export async function GET() {
  const guard = await authorize("post.create");
  if ("error" in guard) return guard.error;
  after(kickAiQueue);
  return NextResponse.json({ jobs: await listAiJobs() });
}

/**
 * - `enqueue`: `{ rows: [{ title, keyword, note, categoryId }], options }` thêm bài vào hàng chờ.
 * - `cancel` | `retry` | `remove`: `{ ids }`.
 */
export async function POST(request: Request) {
  const guard = await authorize("post.create");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const action = body?.action;

  if (action === "enqueue") {
    const raw = Array.isArray(body?.rows) ? body.rows : null;
    if (!raw?.length) return NextResponse.json({ error: t("Không có bài nào để viết.") }, { status: 400 });
    if (raw.length > MAX_AI_ROWS)
      return NextResponse.json({ error: t("Mỗi lần tối đa {n} bài.", { n: MAX_AI_ROWS }) }, { status: 400 });

    const categories = new Set((await listPostCategories()).map((c) => c.id));
    const jobs: NewAiJob[] = [];
    for (const item of raw as Record<string, unknown>[]) {
      const title = str(item?.title, 300);
      if (!title) return NextResponse.json({ error: t("Có bài thiếu tiêu đề.") }, { status: 400 });
      const categoryId = str(item.categoryId, 100);
      jobs.push({
        title,
        keyword: str(item.keyword, 200),
        note: str(item.note, 1000),
        categoryId: categories.has(categoryId) ? categoryId : null,
      });
    }
    await enqueueAiJobs(jobs, readOptions(body?.options, sessionCan(guard.session, "post.publish")), guard.session.user.id);
    after(kickAiQueue);
    return NextResponse.json({ added: jobs.length, jobs: await listAiJobs() });
  }

  const ids = (Array.isArray(body?.ids) ? body.ids : []).filter((id): id is string => typeof id === "string").slice(0, 1000);
  if (action === "cancel") await cancelAiJobs(ids);
  else if (action === "retry") {
    await retryAiJobs(ids);
    after(kickAiQueue);
  } else if (action === "remove") await removeAiJobs(ids);
  else return NextResponse.json({ error: t("Yêu cầu không hợp lệ.") }, { status: 400 });

  return NextResponse.json({ jobs: await listAiJobs() });
}
