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
const AUTHOR = `You are the SEO content editor of a Siberia (Russia) travel-guide website run by a private guiding service with English- and Russian-speaking local guides who live in Siberia. Topics include Lake Baikal, Irkutsk, Listvyanka, Olkhon Island, Altai, Novosibirsk, Krasnoyarsk, the Trans-Siberian Railway, deep-winter travel, visas, weather, clothing, food, getting around and itineraries. Write in natural British/international English for travellers: practical, friendly and first-hand, like someone who has done the trip and lives there; accurate and genuinely useful for a reader who is preparing a trip. Never invent specific figures (ticket prices, tour prices, visa rules, train timetables, opening hours, dates) when you are not sure; for information that changes often, say so and advise the reader to check the official source (embassy, government portal, transport operator) before travelling. Use the standard English spelling of place names (Lake Baikal, Olkhon Island, Irkutsk, Listvyanka, Altai, Trans-Siberian Railway...); you may add the Russian name in brackets on first mention.`;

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
    ? `\n- This article is published on the "${brand}" website. You MUST mention the brand name "${brand}" at least once in the body (ideally in the introduction or the conclusion), written EXACTLY as "${brand}": same capitalisation and spacing, not translated, not split, no added punctuation. Work it into a sentence naturally, in context, as a source of local experience or travel advice, for example: "In the experience of ${brand}'s guides, ...", "${brand} recommends ...", "The ${brand} team usually ...". Do not make it read like an obvious advert and do not create a separate <h2>/<h3> section for the brand.`
    : "";
  const post = await generateJson<PostDraft>({
    name: "post",
    schema: POST_SCHEMA,
    meter,
    timeout,
    instructions: `${AUTHOR}
Write a complete blog post of about ${words} words in English, SEO-optimised for the main keyword.
- html: use only the tags <h2>, <h3>, <p>, <ul>, <ol>, <li>, <strong>, <em>, <blockquote>. Do not repeat the post title at the top, no <h1>, no images, no links.
- Open with 1–2 <p> paragraphs, then ${sections} <h2> sections (they may contain <h3>), and finish with a concluding <h2> section that sums up the key advice for the reader.
- excerpt: a 1–2 sentence summary, at most 170 characters, containing the keyword.
- coverAlt: alt text for the cover image, 60–125 characters, containing the keyword, not starting with "Image of", "Picture of" or "Photo of".${brandRule}`,
    input: `Main keyword: ${keyword}\nTitle: ${title}${angle ? `\nContent angle: ${angle}` : ""}${brand ? `\nBrand name: ${brand}` : ""}`,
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
You are the photo director. Read the article and plan exactly ${count} illustrations to insert into the body, each for a different <h2> section (prefer the main content sections, not the conclusion). Return an images array; each item has:
- heading: copy VERBATIM the title of the <h2> section the image goes into, taken from the list of sections given.
- prompt: an English description of the image, 40–80 words, specific about subject, setting, camera angle and light; realistic, professional travel photography of Siberian landscapes, towns, people and seasons (Lake Baikal, the taiga, the Altai Mountains, old Irkutsk, the Trans-Siberian Railway, winter ice and snow, green summers), natural light, true-to-life colours, landscape orientation. Absolutely no text, logos, readable signs, watermarks or interfaces with text in the image. All ${count} prompts must share the same style so the article looks consistent.
- alt: SEO alt text in English, 60–125 characters, describing what the image shows naturally and containing the article's main keyword; not starting with "Image of", "Picture of" or "Photo of".
- caption: the caption shown under the image, in English, one sentence of 60–160 characters that adds to that section and contains the main keyword or a related keyword.`,
    input: `Title: ${title}${keyword ? `\nMain keyword: ${keyword}` : ""}
<h2> sections in the article:
${headings.map((h) => `- ${h}`).join("\n") || "(the article has no h2 sections yet)"}

Article content:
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
 * Dịch tiêu đề, tóm tắt, alt ảnh bìa và các đoạn chữ từ bản tiếng Anh (bản gốc)
 * sang tiếng Nga (bản dịch). Đoạn có
 * HTML được lọc lại; AI trả thiếu đoạn nào thì đoạn đó để trống.
 */
export async function translateFields({
  title,
  excerpt,
  coverAlt,
  texts,
  meter,
  timeout,
  from = "en",
}: Call & Translation & { from?: "en" | "ru" }): Promise<Translation> {
  const result = await generateJson<Translation>({
    name: "post_translation",
    schema: TRANSLATE_SCHEMA,
    meter,
    timeout,
    instructions: from === "ru" ? RU_TO_EN_INSTRUCTIONS : `You translate English articles from a Siberia (Russia) travel-guide website, run by a private guiding service with English- and Russian-speaking local guides, into natural, fluent Russian (Cyrillic) for Russian-speaking travellers. Write as a native Russian travel editor would, not word for word: keep the meaning, practical tone and SEO intent, and adapt keywords to how Russian speakers actually search. Keep brand names unchanged (do not transliterate them). Use the standard Russian names of places (Байкал, остров Ольхон, Иркутск, Листвянка, Алтай, Новосибирск, Красноярск, Транссибирская магистраль...). Keep numbers, currencies, temperatures and dates accurate, using Russian conventions (e.g. 15 февраля, −30 °C, 1 500 ₽).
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

/** Chiều ngược lại: bài viết bằng tiếng Nga (ở tab Русский) dịch thành bản gốc tiếng Anh. */
const RU_TO_EN_INSTRUCTIONS = `You translate Russian articles from a Siberia (Russia) travel-guide website, run by a private guiding service with English- and Russian-speaking local guides, into natural, fluent English for international travellers. Write as a native English travel editor would, not word for word: keep the meaning, practical tone and SEO intent, and adapt keywords to how English speakers actually search. Keep brand names unchanged. Use the standard English names of places (Lake Baikal, Olkhon Island, Irkutsk, Listvyanka, Altai, Novosibirsk, Krasnoyarsk, Trans-Siberian Railway...). Keep numbers, currencies, temperatures and dates accurate, using English conventions (e.g. 15 February, −30 °C, 1,500 ₽).
- Translate title, excerpt and coverAlt. If a field is empty, return an empty string.
- texts is an array of segments: translate each one and return an array with EXACTLY the same number of items, in the same order. Empty segments stay empty.
- Segments containing HTML: keep every tag and attribute (including href) exactly as is, translate only the text between tags.`;

/** Vẽ một ảnh từ prompt và lưu như ảnh tải lên; trả về URL. */
export async function drawImage(prompt: string, { meter, timeout }: Call = {}): Promise<string> {
  const image = await generateImage(prompt, meter, timeout);
  const bytes = image.buffer.slice(image.byteOffset, image.byteOffset + image.byteLength) as ArrayBuffer;
  return saveUpload(`${randomUUID()}.webp`, bytes, "image/webp");
}
