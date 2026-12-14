import { randomUUID } from "node:crypto";
import { generateImage, generateJson, type Meter } from "@/lib/ai/openai";
import { saveUpload } from "@/lib/storage";
import type { AiPostLength } from "./ai-queue-types";
import type { IllustrationPlan } from "./ai-types";
import { htmlHeadings, htmlToPlainText, sanitizeRichText } from "./html";

/*
 * Prompt viết bài bằng AI, dùng chung cho API của form bài viết và hàng đợi
 * viết bài chạy nền. Chỉ gọi OpenAI và lưu ảnh, không lưu bài.
 */

/** Vai trò chung của mọi prompt viết bài. */
const AUTHOR = `Bạn là biên tập viên nội dung SEO của một trang cẩm nang du lịch Siberia (Nga) dành cho du khách Việt, do đội ngũ hướng dẫn viên nói tiếng Việt sống tại Siberia vận hành. Chủ đề gồm hồ Baikal, Irkutsk, Listvyanka, đảo Olkhon, Altai, Novosibirsk, Krasnoyarsk, tàu xuyên Siberia, du lịch mùa đông băng giá, visa, thời tiết, trang phục, ẩm thực, di chuyển và lịch trình. Viết bằng tiếng Việt có dấu, giọng thực tế, gần gũi như người đã đi và sống ở đó, chính xác và hữu ích, hướng tới người đọc đang chuẩn bị chuyến đi. Không bịa số liệu cụ thể (giá vé, giá tour, quy định visa, lịch tàu, giờ mở cửa, ngày tháng) khi không chắc chắn; với thông tin hay thay đổi thì nói rõ và khuyên người đọc kiểm tra lại trên nguồn chính thức (đại sứ quán, cổng thông tin chính phủ, hãng vận chuyển) trước khi đi. Viết đúng tên địa danh, có thể kèm tên tiếng Nga hoặc tiếng Anh thông dụng ở lần nhắc đầu.`;

export const AI_AUTHOR = AUTHOR;

const POST_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["excerpt", "coverAlt", "html"],
  properties: { excerpt: { type: "string" }, coverAlt: { type: "string" }, html: { type: "string" } },
};

const ILLUSTRATE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["images"],
  properties: {
    images: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["heading", "prompt", "alt", "caption"],
        properties: {
          heading: { type: "string" },
          prompt: { type: "string" },
          alt: { type: "string" },
          caption: { type: "string" },
        },
      },
    },
  },
};

const TRANSLATE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "excerpt", "coverAlt", "texts"],
  properties: {
    title: { type: "string" },
    excerpt: { type: "string" },
    coverAlt: { type: "string" },
    texts: { type: "array", items: { type: "string" } },
  },
};

/** Phần bài người lên ý tưởng ảnh được đọc; đủ cho mọi bài. */
const ILLUSTRATE_INPUT = 12_000;

/** Độ dài bài: số từ và số mục `<h2>` nội dung. */
const POST_LENGTHS: Record<AiPostLength, { words: string; sections: string }> = {
  short: { words: "700–900", sections: "3–4" },
  medium: { words: "1200–1500", sections: "4–6" },
  long: { words: "2000–2500", sections: "6–8" },
};

type Call = { meter?: Meter; timeout?: number };

export type PostDraft = { excerpt: string; coverAlt: string; html: string };

/** Viết thân bài HTML (không ảnh, không link), tóm tắt và alt ảnh bìa cho một tiêu đề. */
export async function writeDraft({
  keyword,
  title,
  angle = "",
  length = "medium",
  brand = "",
  meter,
  timeout,
}: Call & { keyword: string; title: string; angle?: string; length?: AiPostLength; brand?: string }): Promise<PostDraft> {
  const { words, sections } = POST_LENGTHS[length];
  // Bắt buộc có tên thương hiệu để lúc đi internal link có chữ gắn link về trang chủ.
  // Nêu rõ đây là tên website và cho ví dụ cách lồng vào câu để LLM viết tự nhiên, đúng ngữ cảnh.
  const brandRule = brand
    ? `\n- Bài này đăng trên website "${brand}". BẮT BUỘC nhắc tên thương hiệu "${brand}" ít nhất một lần trong thân bài (lý tưởng là ở đoạn mở bài hoặc mục kết luận), viết ĐÚNG NGUYÊN VĂN "${brand}" — giữ nguyên hoa thường, viết liền, không dịch, không tách chữ, không thêm dấu. Lồng vào câu tự nhiên, hợp ngữ cảnh như một nguồn kinh nghiệm/tư vấn du lịch, ví dụ: "Theo kinh nghiệm của hướng dẫn viên ${brand}, ...", "${brand} gợi ý bạn nên ...", "Đội ngũ ${brand} thường ...". Không viết như quảng cáo lộ liễu và không tạo mục <h2>/<h3> riêng cho thương hiệu.`
    : "";
  const post = await generateJson<PostDraft>({
    name: "post",
    schema: POST_SCHEMA,
    meter,
    timeout,
    instructions: `${AUTHOR}
Viết một bài blog hoàn chỉnh khoảng ${words} từ, tối ưu SEO cho từ khoá chính.
- html: chỉ dùng các thẻ <h2>, <h3>, <p>, <ul>, <ol>, <li>, <strong>, <em>, <blockquote>. Không lặp lại tiêu đề bài ở đầu, không dùng <h1>, không có ảnh, không có link.
- Mở bài 1–2 đoạn <p>, sau đó ${sections} mục <h2> (có thể có <h3> bên trong), cuối bài là mục <h2> kết luận tóm lại lời khuyên chính cho người đọc.
- excerpt: tóm tắt 1–2 câu, tối đa 170 ký tự, chứa từ khoá.
- coverAlt: thẻ alt cho ảnh bìa, 60–125 ký tự, chứa từ khoá, không bắt đầu bằng "Hình ảnh" hay "Ảnh".${brandRule}`,
    input: `Từ khoá chính: ${keyword}\nTiêu đề: ${title}${angle ? `\nHướng nội dung: ${angle}` : ""}${brand ? `\nTên thương hiệu: ${brand}` : ""}`,
  });

  const html = sanitizeRichText(post.html);
  if (!htmlToPlainText(html)) throw new Error("AI không trả về nội dung, vui lòng thử lại.");
  return { excerpt: post.excerpt.trim().slice(0, 180), coverAlt: post.coverAlt.trim().slice(0, 160), html };
}

/** Đọc bài và lên kế hoạch `count` ảnh minh hoạ: đặt ở mục nào, vẽ gì, alt, chú thích. */
export async function planIllustrations({
  title,
  keyword,
  html,
  count,
  meter,
  timeout,
}: Call & { title: string; keyword: string; html: string; count: number }): Promise<IllustrationPlan[]> {
  const headings = htmlHeadings(html).filter(Boolean);
  const text = htmlToPlainText(html).slice(0, ILLUSTRATE_INPUT);
  const { images } = await generateJson<{ images: IllustrationPlan[] }>({
    name: "post_illustrations",
    schema: ILLUSTRATE_SCHEMA,
    meter,
    timeout,
    instructions: `${AUTHOR}
Bạn là giám đốc hình ảnh. Đọc bài viết và lên kế hoạch đúng ${count} ảnh minh hoạ chèn vào thân bài, mỗi ảnh cho một mục <h2> khác nhau (ưu tiên các mục nội dung chính, không chọn mục kết luận). Trả về mảng images, mỗi phần tử gồm:
- heading: chép NGUYÊN VĂN tên mục <h2> mà ảnh sẽ đặt vào, lấy từ danh sách mục được cho.
- prompt: mô tả ảnh bằng tiếng Việt, 40–80 từ, cụ thể về chủ thể, bối cảnh, góc máy, ánh sáng; phong cách ảnh chụp du lịch chân thực, chuyên nghiệp về phong cảnh, thành phố, con người và các mùa ở Siberia (hồ Baikal, rừng taiga, núi Altai, phố cổ Irkutsk, tàu xuyên Siberia, băng và tuyết mùa đông, mùa hè xanh), ánh sáng tự nhiên, màu sắc trung thực, bố cục ngang. Tuyệt đối không có chữ, logo, biển hiệu đọc được, watermark hay giao diện có chữ trong ảnh. Cả ${count} prompt phải cùng một phong cách để bài viết đồng nhất.
- alt: thẻ alt chuẩn SEO bằng tiếng Việt có dấu, 60–125 ký tự, mô tả đúng nội dung ảnh một cách tự nhiên và chứa từ khoá chính của bài; không bắt đầu bằng "Hình ảnh" hay "Ảnh".
- caption: chú thích hiện dưới ảnh, tiếng Việt, 1 câu 60–160 ký tự, bổ sung ý cho mục đó, chứa từ khoá chính hoặc từ khoá liên quan.`,
    input: `Tiêu đề: ${title}${keyword ? `\nTừ khoá chính: ${keyword}` : ""}
Các mục <h2> trong bài:
${headings.map((h) => `- ${h}`).join("\n") || "(bài chưa có mục h2)"}

Nội dung bài:
${text}`,
  });

  return images.slice(0, count).map((image) => ({
    heading: image.heading.trim(),
    prompt: image.prompt.trim().slice(0, 2000),
    alt: image.alt.trim().slice(0, 160),
    caption: image.caption.trim().slice(0, 240),
  }));
}

export type Translation = { title: string; excerpt: string; coverAlt: string; texts: string[] };

/**
 * Dịch tiêu đề, tóm tắt, alt ảnh bìa và các đoạn chữ sang tiếng Anh. Đoạn có
 * HTML được lọc lại; AI trả thiếu đoạn nào thì đoạn đó để trống.
 */
export async function translateFields({
  title,
  excerpt,
  coverAlt,
  texts,
  meter,
  timeout,
}: Call & Translation): Promise<Translation> {
  const result = await generateJson<Translation>({
    name: "post_translation",
    schema: TRANSLATE_SCHEMA,
    meter,
    timeout,
    instructions: `You translate Vietnamese articles from a Siberia (Russia) travel-guide site, run by Vietnamese-speaking local tour guides, into natural, fluent English for international travellers. Keep the meaning, practical tone and SEO intent; keep brand names unchanged; use the standard English spelling of place names (Lake Baikal, Olkhon Island, Irkutsk, Listvyanka, Altai, Novosibirsk, Krasnoyarsk, Trans-Siberian Railway...); keep numbers, currencies, temperatures and dates accurate.
- Translate title, excerpt and coverAlt. If a field is empty, return an empty string.
- texts is an array of segments: translate each one and return an array with EXACTLY the same number of items, in the same order. Empty segments stay empty.
- Segments containing HTML: keep every tag and attribute (including href) exactly as is, translate only the text between tags.`,
    input: JSON.stringify({ title, excerpt, coverAlt, texts }),
  });

  return {
    title: result.title.trim().slice(0, 300),
    excerpt: result.excerpt.trim().slice(0, 1000),
    coverAlt: result.coverAlt.trim().slice(0, 300),
    texts: texts.map((source, i) => {
      const text = typeof result.texts[i] === "string" ? result.texts[i].trim() : "";
      return source && /<[a-z]/i.test(source) ? sanitizeRichText(text) : text.slice(0, 300);
    }),
  };
}

/** Vẽ một ảnh từ prompt và lưu như ảnh tải lên; trả về URL. */
export async function drawImage(prompt: string, { meter, timeout }: Call = {}): Promise<string> {
  const image = await generateImage(prompt, meter, timeout);
  const bytes = image.buffer.slice(image.byteOffset, image.byteOffset + image.byteLength) as ArrayBuffer;
  return saveUpload(`${randomUUID()}.webp`, bytes, "image/webp");
}
