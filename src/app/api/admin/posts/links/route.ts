import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { addCost, NO_COST, type Cost, type Usage } from "@/lib/ai/pricing";
import { type LinkParagraph, type LinkSuggestion } from "@/lib/posts/ai-types";
import { suggestRelatedLinks } from "@/lib/posts/internal-link";
import { postHref } from "@/lib/posts/types";
import { getSiteContent } from "@/lib/site/store";

const str = (value: unknown) => (typeof value === "string" ? value : "");

/**
 * Tìm đoạn đầu tiên chứa `needle` (không phân biệt hoa thường), trả về số đoạn và
 * cụm từ ĐÚNG NGUYÊN VĂN trong đoạn để làm anchor. Bỏ qua phần đã có link ("…").
 */
function findAnchor(paragraphs: LinkParagraph[], needle: string): { paragraph: number; anchor: string } | null {
  const want = needle.normalize("NFC").trim();
  if (want.length < 2) return null;
  const low = want.toLowerCase();
  for (const p of paragraphs) {
    const at = p.text.toLowerCase().indexOf(low);
    if (at >= 0) return { paragraph: p.index, anchor: p.text.slice(at, at + want.length) };
  }
  return null;
}

/**
 * Gợi ý internal link cho bài đang soạn. Gồm ba loại, giống gắn link hàng loạt:
 *   1. Trang chủ "/" — anchor là tên thương hiệu (vd "Siberia Guide") nếu có trong bài.
 *   2. Self-link — anchor là từ khoá của bài, trỏ về chính bài.
 *   3. Các bài đã đăng gần nghĩa nhất (embedding + AI chọn cụm anchor).
 * Không sửa gì ở đây — người soạn chọn gợi ý nào thì form gắn link đó.
 */
export async function POST(request: Request) {
  const guard = await authorize(["post.create", "post.update_own", "post.update_all"]);
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const title = str(body?.title).trim();
  const slug = str(body?.slug).trim();
  const keyword = str(body?.keyword).trim();
  const paragraphs = (Array.isArray(body?.paragraphs) ? body.paragraphs : [])
    .filter(
      (p): p is LinkParagraph => Number.isInteger(p?.index) && typeof p?.text === "string" && p.text.trim().length > 0,
    )
    .map((p) => ({ index: p.index, text: p.text.normalize("NFC") }));
  if (!title || !paragraphs.length) {
    return NextResponse.json({ error: t("Bài cần có tiêu đề và nội dung trước khi gợi ý link.") }, { status: 400 });
  }

  let cost: Cost = NO_COST;
  const meter = { add: (u: Usage) => (cost = addCost(cost, u)) };

  try {
    const { brandName } = await getSiteContent("footer");

    // 1) Link trang chủ: anchor là tên thương hiệu xuất hiện trong bài.
    const fixed: LinkSuggestion[] = [];
    const brandHit = findAnchor(paragraphs, brandName);
    if (brandHit) {
      fixed.push({
        paragraph: brandHit.paragraph,
        anchor: brandHit.anchor,
        slug: "",
        href: "/",
        title: t("Trang chủ"),
        score: 1,
        reason: t("Gắn tên thương hiệu về trang chủ của website."),
      });
    }

    // 2) Self-link: từ khoá của bài trỏ về chính bài.
    const selfHit = keyword ? findAnchor(paragraphs, keyword) : null;
    if (selfHit && slug) {
      fixed.push({
        paragraph: selfHit.paragraph,
        anchor: selfHit.anchor,
        slug,
        href: postHref(slug),
        title: title,
        score: 1,
        reason: t("Liên kết từ khoá chính về chính bài viết (self-link)."),
      });
    }

    // 3) Các bài đã đăng liên quan.
    const related = await suggestRelatedLinks({
      slug,
      title,
      excerpt: str(body?.excerpt),
      html: str(body?.html),
      paragraphs,
      meter,
    });

    const suggestions = [...fixed, ...related];
    return NextResponse.json({ cost, suggestions });
  } catch (e) {
    const message = e instanceof Error ? t(e.message) : t("AI đang bận, vui lòng thử lại.");
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
