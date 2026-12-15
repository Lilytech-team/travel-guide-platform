import { randomUUID } from "node:crypto";
import { runPostLinks } from "@/lib/internal-links/engine";
import { getInternalLinkSettings } from "@/lib/internal-links/settings";
import { revalidatePath, revalidateTag } from "next/cache";
import { and, desc, eq, inArray, lt, ne, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { addCost, NO_COST, type Cost, type Usage } from "@/lib/ai/pricing";
import { getSiteContent } from "@/lib/site/store";
import { coverPrompt, placeIllustrations, textsOf, withTexts } from "./ai-blocks";
import type { AiJobOptions, AiJobRow, AiJobStatus } from "./ai-queue-types";
import type { IllustrationPlan } from "./ai-types";
import { drawImage, planIllustrations, translateFields, writeDraft } from "./ai-writer";
import { POSTS_TAG } from "./public";
import { createPost, uniquePostSlug } from "./store";
import type { PostContentBlock } from "./types";

/*
 * Hàng đợi viết bài bằng AI. Bộ chạy sống trong tiến trình Next (pm2 chạy một
 * tiến trình), được đánh thức mỗi khi có bài mới hoặc trang hàng đợi hỏi tiến
 * độ. Mỗi lần lấy một bài bằng `FOR UPDATE SKIP LOCKED` nên hai vòng chạy song
 * song không bao giờ viết trùng một bài. Bài đang viết mà tiến trình chết thì
 * sau `STALE_MS` được trả về hàng chờ.
 */

const { postAiJob, postCategory, user } = schema;

/** Số bài viết cùng lúc. Mỗi bài gọi OpenAI liên tục, nhiều hơn dễ bị giới hạn tốc độ. */
const CONCURRENCY = 2;
/** Chạy nền không qua proxy nên cho OpenAI lâu hơn mốc 55 giây của request thường. */
const AI_TIMEOUT = 180_000;
/** Bài "đang viết" mà quá lâu không có bước mới coi như đã chết. */
const STALE_MS = 10 * 60_000;

const todayVn = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Irkutsk" }).format(new Date());

const iso = (date: Date | null) => (date ? date.toISOString() : null);

export async function listAiJobs(limit = 500): Promise<AiJobRow[]> {
  const rows = await db
    .select({
      job: postAiJob,
      category: postCategory.name,
      createdBy: user.name,
    })
    .from(postAiJob)
    .leftJoin(postCategory, eq(postCategory.id, postAiJob.categoryId))
    .leftJoin(user, eq(user.id, postAiJob.createdBy))
    .orderBy(desc(postAiJob.createdAt), desc(postAiJob.id))
    .limit(limit);
  return rows.map(({ job, category, createdBy }) => ({
    id: job.id,
    title: job.title,
    keyword: job.keyword,
    note: job.note,
    category: category ?? "",
    status: job.status,
    step: job.step,
    error: job.error,
    warning: job.warning,
    options: job.options,
    postId: job.postId,
    usd: job.usd,
    tokens: job.tokens,
    createdBy: createdBy ?? "",
    createdAt: job.createdAt.toISOString(),
    startedAt: iso(job.startedAt),
    finishedAt: iso(job.finishedAt),
  }));
}

export type NewAiJob = { title: string; keyword: string; note: string; categoryId: string | null };

/** Thêm các bài vào cuối hàng chờ, theo đúng thứ tự trong file. */
export async function enqueueAiJobs(jobs: NewAiJob[], options: AiJobOptions, userId: string) {
  const start = Date.now();
  // created_at tăng dần từng mili giây để thứ tự viết đúng thứ tự dòng
  await db.insert(postAiJob).values(
    jobs.map((job, i) => ({
      id: randomUUID(),
      ...job,
      options,
      createdBy: userId,
      createdAt: new Date(start + i),
      updatedAt: new Date(start + i),
    })),
  );
}

/** Huỷ bài đang chờ hoặc đang viết; bài đang viết dừng ở bước kế tiếp và không được lưu. */
export async function cancelAiJobs(ids: string[]) {
  if (!ids.length) return 0;
  const rows = await db
    .update(postAiJob)
    .set({ status: "cancelled", step: "", finishedAt: new Date(), updatedAt: new Date() })
    .where(and(inArray(postAiJob.id, ids), inArray(postAiJob.status, ["queued", "running"])))
    .returning({ id: postAiJob.id });
  return rows.length;
}

/** Đưa bài lỗi hoặc đã huỷ về cuối hàng chờ. */
export async function retryAiJobs(ids: string[]) {
  if (!ids.length) return 0;
  const rows = await db
    .update(postAiJob)
    .set({
      status: "queued",
      step: "",
      error: "",
      warning: "",
      startedAt: null,
      finishedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .where(and(inArray(postAiJob.id, ids), inArray(postAiJob.status, ["failed", "cancelled"])))
    .returning({ id: postAiJob.id });
  return rows.length;
}

/** Xoá khỏi danh sách (bài đã viết vẫn còn). Bài đang viết phải huỷ trước. */
export async function removeAiJobs(ids: string[]) {
  if (!ids.length) return 0;
  const rows = await db
    .delete(postAiJob)
    .where(and(inArray(postAiJob.id, ids), ne(postAiJob.status, "running")))
    .returning({ id: postAiJob.id });
  return rows.length;
}

/*
 * Bộ chạy
 */

const state = globalThis as unknown as { toplistAiWorkers?: number };

/**
 * Bảo đảm có đủ vòng chạy khi còn bài chờ. Gọi bao nhiêu lần cũng được; nên gọi
 * trong `after()` để vòng chạy giữ ngữ cảnh request (cần cho `revalidateTag`).
 */
export async function kickAiQueue() {
  state.toplistAiWorkers ??= 0;
  const missing = CONCURRENCY - state.toplistAiWorkers;
  if (missing <= 0) return;
  state.toplistAiWorkers += missing;
  await Promise.all(Array.from({ length: missing }, runWorker));
}

async function runWorker() {
  try {
    await requeueStale();
    for (let job = await claim(); job; job = await claim()) await processJob(job);
  } catch (e) {
    console.error("[ai-queue] worker", e);
  } finally {
    state.toplistAiWorkers = Math.max(0, (state.toplistAiWorkers ?? 1) - 1);
  }
}

async function requeueStale() {
  await db
    .update(postAiJob)
    .set({ status: "queued", step: "", updatedAt: new Date() })
    .where(and(eq(postAiJob.status, "running"), lt(postAiJob.updatedAt, new Date(Date.now() - STALE_MS))));
}

type Job = typeof postAiJob.$inferSelect;

async function claim(): Promise<Job | undefined> {
  const { rows } = await db.execute<{ id: string }>(sql`
    UPDATE post_ai_job SET status = 'running', step = 'Bắt đầu', started_at = now(), updated_at = now()
    WHERE id = (
      SELECT id FROM post_ai_job WHERE status = 'queued'
      ORDER BY created_at, id LIMIT 1 FOR UPDATE SKIP LOCKED
    )
    RETURNING id`);
  if (!rows[0]) return undefined;
  const [job] = await db.select().from(postAiJob).where(eq(postAiJob.id, rows[0].id));
  return job;
}

class Cancelled extends Error {}

/** Ghi bước đang làm; bài đã bị huỷ thì dừng luôn. */
async function setStep(id: string, step: string, cost: Cost) {
  const rows = await db
    .update(postAiJob)
    .set({ step, usd: cost.usd, tokens: cost.tokens, updatedAt: new Date() })
    .where(and(eq(postAiJob.id, id), eq(postAiJob.status, "running")))
    .returning({ id: postAiJob.id });
  if (!rows.length) throw new Cancelled();
}

async function finish(id: string, status: AiJobStatus, values: Partial<Job>) {
  await db
    .update(postAiJob)
    .set({ ...values, status, step: "", finishedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(postAiJob.id, id), eq(postAiJob.status, "running")));
}

/** Lỗi mạng hoặc AI bận thì thử lại một lần sau vài giây. */
async function twice<T>(task: () => Promise<T>): Promise<T> {
  try {
    return await task();
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 5_000));
    return task();
  }
}

const messageOf = (e: unknown, fallback: string) => (e instanceof Error && e.message ? e.message : fallback);

async function processJob(job: Job) {
  let cost: Cost = NO_COST;
  const meter = { add: (u: Usage) => (cost = addCost(cost, u)) };
  const call = { meter, timeout: AI_TIMEOUT };
  const { options } = job;
  const keyword = job.keyword || job.title;
  const warnings: string[] = [];

  try {
    await setStep(job.id, "Đang viết nội dung", cost);
    const { brandName } = await getSiteContent("footer");
    const draft = await twice(() =>
      writeDraft({ keyword, title: job.title, angle: job.note, length: options.length, brand: brandName, ...call }),
    );

    let content: PostContentBlock[] = [{ type: "text", html: draft.html }];
    let cover: string | null = null;
    const coverText = coverPrompt(job.title);

    if (options.cover || options.images > 0) {
      const drawing = [options.cover && "ảnh bìa", options.images > 0 && `${options.images} ảnh minh hoạ`];
      await setStep(job.id, `Đang vẽ ${drawing.filter(Boolean).join(" và ")}`, cost);
      const [coverResult, bodyResult] = await Promise.allSettled([
        options.cover ? twice(() => drawImage(coverText, call)) : Promise.resolve(null),
        options.images > 0 ? illustrate(job.title, keyword, draft.html, options.images, call) : Promise.resolve(null),
      ]);
      if (coverResult.status === "fulfilled") cover = coverResult.value;
      else warnings.push(`Không vẽ được ảnh bìa: ${messageOf(coverResult.reason, "lỗi không rõ")}`);
      if (bodyResult.status === "fulfilled" && bodyResult.value) {
        content = bodyResult.value.blocks;
        if (bodyResult.value.missing) warnings.push(`${bodyResult.value.missing} ảnh minh hoạ không vẽ được.`);
      } else if (bodyResult.status === "rejected") {
        warnings.push(`Không vẽ được ảnh minh hoạ: ${messageOf(bodyResult.reason, "lỗi không rõ")}`);
      }
    }

    let ru = null;
    if (options.translate) {
      // Dịch bản tiếng Anh vừa viết sang tiếng Nga; chữ của bước là khoá dịch nên giữ nguyên
      await setStep(job.id, "Đang dịch tiếng Anh", cost);
      try {
        const result = await twice(() =>
          translateFields({
            title: job.title,
            excerpt: draft.excerpt,
            coverAlt: draft.coverAlt,
            texts: textsOf(content),
            ...call,
          }),
        );
        ru = { title: result.title, excerpt: result.excerpt, coverAlt: result.coverAlt, content: withTexts(content, result.texts) };
      } catch (e) {
        warnings.push(`Không dịch được tiếng Nga: ${messageOf(e, "lỗi không rõ")}`);
      }
    }

    await setStep(job.id, "Đang lưu bài", cost);
    const postId = await createPost(
      {
        title: job.title,
        // Slug lấy từ từ khoá (vd "lake-baikal-in-winter"), không phải cả tiêu đề; thiếu thì dùng tiêu đề
        slug: await uniquePostSlug(keyword),
        categoryId: job.categoryId,
        status: options.status,
        publishedAt: todayVn(),
        cover,
        coverAlt: cover ? draft.coverAlt : "",
        coverPrompt: cover ? coverText : "",
        excerpt: draft.excerpt,
        content,
        authorId: job.createdBy,
        editorId: null,
        moderatorId: null,
        ru,
      },
      job.createdBy,
    );
    // Tự gắn internal link khi bật trong /admin/internal-links; lỗi chỉ ghi cảnh báo, bài vẫn xong
    const linkSettings = await getInternalLinkSettings();
    if (linkSettings.autoAfterAi) {
      await setStep(job.id, "Đang gắn internal link", cost);
      try {
        const run = await runPostLinks({ postId, keyword, settings: linkSettings, meter, userId: job.createdBy });
        warnings.push(...run.warnings.map((w) => `Internal link: ${w}`));
      } catch (e) {
        warnings.push(`Không gắn được internal link: ${messageOf(e, "lỗi không rõ")}`);
      }
    }

    await finish(job.id, "done", { postId, warning: warnings.join(" "), usd: cost.usd, tokens: cost.tokens });

    try {
      revalidatePath("/admin/posts");
      if (options.status === "published") revalidateTag(POSTS_TAG, { expire: 0 });
    } catch (e) {
      console.warn("[ai-queue] revalidate", e);
    }
  } catch (e) {
    if (e instanceof Cancelled) {
      await db.update(postAiJob).set({ usd: cost.usd, tokens: cost.tokens }).where(eq(postAiJob.id, job.id));
      return;
    }
    console.error("[ai-queue] job", job.id, e);
    await finish(job.id, "failed", {
      error: messageOf(e, "AI đang bận, vui lòng thử lại."),
      warning: warnings.join(" "),
      usd: cost.usd,
      tokens: cost.tokens,
    });
  }
}

type Call = { meter: { add(u: Usage): void }; timeout: number };

/** Lên ý tưởng và vẽ ảnh minh hoạ, đặt vào đúng mục. `missing`: số ảnh vẽ hỏng. */
async function illustrate(title: string, keyword: string, html: string, count: number, call: Call) {
  const plans = await twice(() => planIllustrations({ title, keyword, html, count, ...call }));
  if (!plans.length) throw new Error("AI không đề xuất được ảnh nào.");
  const drawn = await Promise.allSettled(plans.map((plan) => twice(() => drawImage(plan.prompt, call))));
  const images: Extract<PostContentBlock, { type: "image" }>[] = [];
  const placed: IllustrationPlan[] = [];
  drawn.forEach((result, i) => {
    if (result.status !== "fulfilled") return;
    const { prompt, alt, caption } = plans[i];
    images.push({ type: "image", src: result.value, prompt, alt, caption });
    placed.push(plans[i]);
  });
  if (!images.length) throw new Error("Không vẽ được ảnh nào.");
  return { blocks: placeIllustrations(html, images, placed), missing: plans.length - images.length };
}
