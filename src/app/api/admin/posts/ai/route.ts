import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { generateJson } from "@/lib/ai/openai";
import { addCost, NO_COST, type Cost, type Usage } from "@/lib/ai/pricing";
import { MAX_ILLUSTRATIONS, type PostIdea } from "@/lib/posts/ai-types";
import { planIllustrations, translateFields, writeDraft } from "@/lib/posts/ai-writer";
import { htmlToPlainText } from "@/lib/posts/html";
import { getSiteContent } from "@/lib/site/store";
import { toSlug } from "@/lib/slug";

const IDEAS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["ideas"],
  properties: {
    ideas: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "slug", "angle"],
        properties: { title: { type: "string" }, slug: { type: "string" }, angle: { type: "string" } },
      },
    },
  },
};

/** Giới hạn bài gửi đi dịch, cùng cỡ với giới hạn khi lưu bài. */
const TRANSLATE_INPUT = 200_000;

const str = (value: unknown, max = 200) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/**
 * AI viết bài ở trang tạo bài viết:
 * - `ideas`: từ khoá → 5 hướng bài (tiêu đề, slug, mô tả).
 * - `write`: viết bản nháp cho hướng bài đã chọn.
 * - `translate`: dịch tiêu đề, tóm tắt, alt ảnh bìa và chữ trong thân bài từ
 *   bản tiếng Anh (bản gốc) sang tiếng Serbia; `from: "sr"` thì dịch ngược bản
 *   tiếng Serbia thành bản gốc tiếng Anh.
 * - `illustrate`: đọc thân bài và lên kế hoạch ảnh minh hoạ (đặt ở mục nào, vẽ
 *   gì, alt, chú thích); ảnh được vẽ từng cái một qua `ai/image`.
 * Không lưu gì ở đây: bản nháp trả về form để người soạn kiểm tra rồi mới lưu.
 */
export async function POST(request: Request) {
  const guard = await authorize(["post.create", "post.update_own", "post.update_all"]);
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const keyword = str(body?.keyword);

  // Response nào cũng kèm chi phí của request để người soạn thấy
  let cost: Cost = NO_COST;
  const meter = { add: (u: Usage) => (cost = addCost(cost, u)) };

  try {
    if (body?.action === "illustrate") {
      const title = str(body.title);
      const html = typeof body.html === "string" ? body.html : "";
      const count = Math.min(MAX_ILLUSTRATIONS, Math.max(1, Number(body.count) || 3));
      if (!title || !htmlToPlainText(html))
        return NextResponse.json({ error: t("Cần có tiêu đề và nội dung bài để lên ý tưởng ảnh.") }, { status: 400 });
      const images = await planIllustrations({ title, keyword, html, count, meter });
      return NextResponse.json({ cost, images });
    }

    if (body?.action === "translate") {
      const texts = (Array.isArray(body.texts) ? body.texts : [])
        .slice(0, 400)
        .map((t) => (typeof t === "string" ? t : ""));
      const title = str(body.title, 300);
      const size = texts.reduce((n, t) => n + t.length, 0);
      // Khoá dịch giữ chữ cũ; nghĩa trong từ điển: "bài cần có tiêu đề tiếng Anh (bản gốc) để dịch"
      const from = body.from === "sr" ? "sr" : "en";
      if (!title)
        return NextResponse.json(
          { error: from === "sr" ? t("Bản tiếng Serbia cần có tiêu đề để dịch.") : t("Bài cần có tiêu đề tiếng Việt để dịch.") },
          { status: 400 },
        );
      if (size > TRANSLATE_INPUT) return NextResponse.json({ error: t("Bài quá dài để dịch một lần.") }, { status: 400 });

      const result = await translateFields({
        title,
        excerpt: str(body.excerpt, 1000),
        coverAlt: str(body.coverAlt, 300),
        texts,
        meter,
        from,
      });
      return NextResponse.json({ cost, ...result });
    }

    if (!keyword) return NextResponse.json({ error: t("Hãy nhập từ khoá.") }, { status: 400 });

    if (body?.action === "ideas") {
      const { ideas } = await generateJson<{ ideas: PostIdea[] }>({
        name: "post_ideas",
        schema: IDEAS_SCHEMA,
        meter,
        instructions: `${(await getSiteContent("ai")).writerRole}\nSuggest exactly 5 different English blog post ideas for the given keyword. Each idea has: title (SEO title in English, containing the keyword, at most 70 characters), slug (lowercase ASCII letters and digits joined by hyphens, at most 60 characters), angle (one sentence in English describing what the post will cover).`,
        input: `Keyword: ${keyword}`,
      });
      return NextResponse.json({
        cost,
        ideas: ideas.slice(0, 5).map((idea) => ({
          title: idea.title.trim(),
          slug: toSlug(idea.slug || idea.title),
          angle: idea.angle.trim(),
        })),
      });
    }

    if (body?.action === "write") {
      const title = str(body.title);
      if (!title) return NextResponse.json({ error: t("Hãy chọn một tiêu đề.") }, { status: 400 });
      const angle = str(body.angle, 500);

      const { brandName } = await getSiteContent("footer");
      const post = await writeDraft({ keyword, title, angle, brand: brandName, meter });
      return NextResponse.json({ cost, ...post });
    }

    return NextResponse.json({ error: t("Yêu cầu không hợp lệ.") }, { status: 400 });
  } catch (e) {
    const message = e instanceof Error ? t(e.message) : t("AI đang bận, vui lòng thử lại.");
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
