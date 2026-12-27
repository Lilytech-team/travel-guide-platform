/**
 * Điền bản tiếng Serbia có sẵn cho 36 bài mẫu và 6 chuyên mục mẫu đang có trong
 * database. Chạy tay một lần, KHÔNG nằm trong lệnh deploy.
 *
 *   npm run db:fill-serbian              # chỉ xem trước, không ghi gì
 *   npm run db:fill-serbian -- --apply   # ghi vào database
 *
 * - Chỉ UPDATE cột `sr` của dòng đã có: không thêm, không xoá, không sửa tiếng Anh.
 * - Bỏ qua dòng đã có chữ tiếng Serbia, nên chạy lại nhiều lần không sao.
 * - Bỏ qua bài đã sửa tiêu đề hoặc nội dung tiếng Anh (bản dịch có sẵn không còn khớp).
 *   Câu chữ gốc của các bản phát hành trước nằm ở scripts/demo-posts/known-texts.json.
 * - Ghi trong một transaction: lỗi giữa chừng thì không dòng nào đổi.
 *
 * Trang công khai được cache lúc build, nên ghi xong cần build lại:
 *   bash scripts/deploy.sh --no-pull
 */
import "./env";
import { createHash } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { db, pool, schema } from "@/lib/db";
import type { CategorySr, PostSr } from "@/lib/i18n/content";
import { htmlToPlainText } from "@/lib/posts/html";
import type { PostContentBlock } from "@/lib/posts/types";
import { DEMO_CATEGORIES, DEMO_POSTS } from "./demo-posts";
import { contentBlocks } from "./demo-posts/html";
import knownTexts from "./demo-posts/known-texts.json";
import { DEMO_PHOTOS, POST_PHOTOS, photoSrc, type DemoPhoto } from "./demo-photos";

const { post, postCategory } = schema;
const apply = process.argv.includes("--apply");

/** Bỏ khoảng trắng để trình soạn thảo ngắt dòng khác đi vẫn tính là chưa sửa. */
const fingerprint = (text: string) =>
  createHash("sha256").update(text.normalize("NFC").replace(/\s+/g, "")).digest("hex").slice(0, 16);

const KNOWN: Record<string, string[] | undefined> = knownTexts;
/** `value` có đúng là câu chữ mẫu (bản hiện tại hoặc một bản phát hành trước)? */
const isSample = (key: string, value: string, current: string) =>
  fingerprint(value) === fingerprint(current) || Boolean(KNOWN[key]?.includes(fingerprint(value)));

const textOf = (blocks: PostContentBlock[]) =>
  blocks.map((block) => (block.type === "text" ? htmlToPlainText(block.html) : "")).join("");

const hasText = (sr: PostSr | CategorySr | null) =>
  Object.values(sr ?? {}).some((value) =>
    Array.isArray(value)
      ? value.some((block: PostContentBlock) => block.type !== "text" || htmlToPlainText(block.html) !== "")
      : typeof value === "string" && value.trim() !== "",
  );

const photoBySrc = new Map((Object.keys(DEMO_PHOTOS) as DemoPhoto[]).map((name) => [photoSrc(name), DEMO_PHOTOS[name].sr]));

/** Giữ nguyên ảnh, video và thứ tự khối của bài đang có, chỉ thay chữ. */
function translateBlocks(current: PostContentBlock[], texts: string[]): PostContentBlock[] {
  let next = 0;
  return current.map((block) => {
    if (block.type === "text") return { ...block, html: texts[next++] };
    const alt = block.type === "image" ? photoBySrc.get(block.src) : undefined;
    return block.type === "image" && alt ? { ...block, alt, caption: block.caption && alt } : block;
  });
}

const htmls = (blocks: PostContentBlock[]) => blocks.flatMap((block) => (block.type === "text" ? [block.html] : []));

async function main() {
  const filled: string[] = [];
  const skipped = { "đã có bản Serbia": [] as string[], "tiếng Anh đã được sửa": [] as string[], "không còn trong database": [] as string[] };

  await db.transaction(async (tx) => {
    const posts = await tx.select().from(post).where(inArray(post.id, DEMO_POSTS.map((p) => p.slug))).for("update");
    for (const demo of DEMO_POSTS) {
      const row = posts.find((p) => p.id === demo.slug);
      const name = `Bài: ${row?.title ?? demo.en.title}`;
      if (!row) {
        skipped["không còn trong database"].push(name);
        continue;
      }
      if (hasText(row.sr)) {
        skipped["đã có bản Serbia"].push(name);
        continue;
      }
      const photo = POST_PHOTOS[demo.photoKey].inline;
      const texts = htmls(contentBlocks(demo.sr, photo, "sr"));
      const sample =
        isSample(`${demo.slug}:title`, row.title, demo.en.title) &&
        isSample(`${demo.slug}:body`, textOf(row.content), textOf(contentBlocks(demo.en, photo, "en"))) &&
        htmls(row.content).length === texts.length;
      if (!sample) {
        skipped["tiếng Anh đã được sửa"].push(name);
        continue;
      }
      const sr: PostSr = { title: demo.sr.title, content: translateBlocks(row.content, texts) };
      // Tóm tắt, mô tả ảnh bìa khách đã đổi thì để trống phần đó
      if (isSample(`${demo.slug}:excerpt`, row.excerpt, demo.en.excerpt)) sr.excerpt = demo.sr.excerpt;
      if (isSample(`${demo.slug}:coverAlt`, row.coverAlt, demo.en.coverAlt)) sr.coverAlt = demo.sr.coverAlt;
      if (apply) await tx.update(post).set({ sr }).where(eq(post.id, row.id));
      filled.push(name);
    }

    const categories = await tx.select().from(postCategory).where(inArray(postCategory.id, DEMO_CATEGORIES.map((c) => c.slug))).for("update");
    for (const demo of DEMO_CATEGORIES) {
      const row = categories.find((c) => c.id === demo.slug);
      const name = `Chuyên mục: ${row?.name ?? demo.name}`;
      if (!row) {
        skipped["không còn trong database"].push(name);
        continue;
      }
      if (hasText(row.sr)) {
        skipped["đã có bản Serbia"].push(name);
        continue;
      }
      const sr: CategorySr = {};
      if (isSample(`${demo.slug}:name`, row.name, demo.name)) sr.name = demo.sr.name;
      if (isSample(`${demo.slug}:description`, row.description, demo.description)) sr.description = demo.sr.description;
      if (!hasText(sr)) {
        skipped["tiếng Anh đã được sửa"].push(name);
        continue;
      }
      if (apply) await tx.update(postCategory).set({ sr }).where(eq(postCategory.id, row.id));
      filled.push(name);
    }
  });

  console.log(`${apply ? "✓ Đã điền" : "Xem trước, CHƯA ghi gì. Sẽ điền"} bản Serbia: ${filled.length} mục`);
  for (const name of filled) console.log(`  + ${name}`);
  for (const [reason, names] of Object.entries(skipped)) {
    if (!names.length) continue;
    console.log(`Bỏ qua ${names.length} mục (${reason}):`);
    for (const name of names) console.log(`  - ${name}`);
  }
  if (!filled.length) return;
  console.log(
    apply
      ? "\nBuild lại để trang web hiện nội dung mới: CI=1 bash scripts/deploy.sh --no-pull"
      : "\nĐồng ý thì chạy: npm run db:fill-serbian -- --apply",
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
