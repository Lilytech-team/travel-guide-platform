/**
 * Nạp dữ liệu demo để xem thử giao diện: 36 bài viết (đa số có bản tiếng Anh),
 * bình luận, người dùng, yêu cầu tư vấn, đăng ký nhận tin, hội thoại Chat AI và
 * bài nổi bật. Chạy sau `npm run db:seed` (cần chuyên mục và tài khoản admin).
 *
 *   npm run db:seed-demo            # thêm / cập nhật dữ liệu demo
 *   npm run db:seed-demo -- --reset # xoá dữ liệu demo đã nạp
 *
 * Mọi dòng demo có id bắt đầu bằng "demo-" (bài viết dùng slug trong
 * scripts/demo-data.ts), nên chạy lại chỉ cập nhật, không nhân đôi, và --reset
 * không đụng tới dữ liệu thật.
 */
import "./env";
import { eq, inArray, like } from "drizzle-orm";
import { db, pool, schema } from "@/lib/db";
import type { PostContentBlock } from "@/lib/posts/types";
import { DEMO_POSTS, type DemoLocaleContent, type DemoSection } from "./demo-data";
import { DEMO_PHOTOS, POST_PHOTOS, photoSrc, type DemoPhoto } from "./demo-photos";

const { post, comment, user, inquiry, newsletterSubscriber, chatSession, siteSetting } = schema;

const DAY = 86_400_000;
const daysAgo = (days: number, hours = 9) => new Date(Date.now() - days * DAY + hours * 3_600_000);
const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/** Giá trị cập nhật khi dòng đã có (mọi cột trừ khoá chính). */
function withoutId<T extends { id: string }>(row: T): Omit<T, "id"> {
  const copy: Partial<T> = { ...row };
  delete copy.id;
  return copy as Omit<T, "id">;
}

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function sectionHtml(section: DemoSection) {
  const paragraphs = section.paragraphs.map((p) => `<p>${escape(p)}</p>`).join("");
  const bullets = section.bullets?.length
    ? `<ul>${section.bullets.map((b) => `<li>${escape(b)}</li>`).join("")}</ul>`
    : "";
  return `<h2>${escape(section.heading)}</h2>${paragraphs}${bullets}`;
}

/** Thân bài: các phần chữ, chèn một ảnh minh hoạ sau phần thứ hai. */
function contentBlocks(content: DemoLocaleContent, image: DemoPhoto, lang: "vi" | "en"): PostContentBlock[] {
  const [first, second, ...rest] = content.sections;
  const blocks: PostContentBlock[] = [{ type: "text", html: [first, second].filter(Boolean).map(sectionHtml).join("") }];
  if (rest.length) {
    const alt = DEMO_PHOTOS[image][lang];
    blocks.push({ type: "image", src: photoSrc(image), alt, caption: alt, prompt: "" });
    blocks.push({ type: "text", html: rest.map(sectionHtml).join("") });
  }
  return blocks;
}

const DEMO_USERS = [
  ["Nguyễn Minh Anh", "Vietnam"],
  ["Trần Quốc Bảo", "Vietnam"],
  ["Lê Thu Hà", "Vietnam"],
  ["Phạm Gia Huy", "Vietnam"],
  ["Đỗ Khánh Linh", "Vietnam"],
  ["Hoàng Đức Nam", "Vietnam"],
  ["Vũ Ngọc Mai", "Vietnam"],
  ["Bùi Thanh Tùng", "Vietnam"],
  ["Emily Carter", "United Kingdom"],
  ["Lucas Meyer", "Germany"],
  ["Sophie Martin", "France"],
  ["Daniel Kim", "South Korea"],
] as const;

const COMMENTS_VI = [
  "Bài viết rất chi tiết, cảm ơn anh chị! Nhà mình đang tính đi tháng 2 năm sau.",
  "Cho mình hỏi đi với trẻ 6 tuổi thì có ổn không ạ?",
  "Mình đi năm ngoái, đúng là băng xanh đẹp không tưởng. Nhớ mang đinh bám giày nhé mọi người.",
  "Hướng dẫn viên nói tiếng Việt là điểm cộng lớn, bố mẹ mình không nói được tiếng Anh.",
  "Lịch trình hợp lý, mình sẽ tham khảo để đặt tour.",
  "Đoạn về chuẩn bị quần áo hữu ích quá, lưu lại ngay.",
  "Có nhóm ghép nào đi dịp Tết không ạ? Mình đi 2 người.",
  "Ảnh minh hoạ đẹp, mong có thêm bài về mùa thu.",
  "Mình bị say xe, đường đi Olkhon có xóc lắm không ạ?",
  "Đã đặt tour theo bài này, chờ ngày khởi hành!",
];
const COMMENTS_EN = [
  "Super helpful write-up, thank you! Planning a trip for next March.",
  "Is this itinerary manageable for elderly parents?",
  "Great tips on layering — the cold is no joke.",
  "Loved the photos. Would you recommend summer or winter for a first visit?",
  "Booked a guide after reading this. Can't wait!",
];

const INQUIRIES: [string, string, string, string, string, string, number][] = [
  ["Nguyễn Văn Hùng", "0912 345 678", "02/2027", "4 người", "Gia đình 2 người lớn 2 trẻ em muốn đi hồ Baikal xem băng xanh khoảng 7 ngày.", "vi", 1],
  ["Trần Thị Lan", "0987 654 321", "Tết 2027", "2", "Mình muốn đi tàu xuyên Siberia đoạn Irkutsk – Ulan-Ude, nhờ tư vấn lịch trình.", "vi", 2],
  ["Lê Hoàng Phúc", "0903 111 222", "08/2027", "6 người", "Công ty muốn tổ chức team building ở Altai mùa hè, cần báo giá sơ bộ.", "vi", 3],
  ["Phạm Thu Trang", "", "03/2027", "2", "Cặp đôi đi trăng mật, thích chụp ảnh, muốn có thợ ảnh đi cùng.", "vi", 4],
  ["Emily Carter", "+44 7700 900123", "March 2027", "3", "Looking for a 10-day Baikal + Irkutsk trip with an English-speaking guide.", "en", 5],
  ["Võ Minh Quân", "0935 888 999", "12/2026", "10 người", "Đoàn bạn bè 10 người, muốn xem cực quang và tắm banya.", "vi", 6],
  ["Đặng Ngọc Ánh", "0978 222 333", "07/2027", "3", "Bố mẹ lớn tuổi đi cùng, cần lịch trình nhẹ nhàng, ít di chuyển.", "vi", 8],
  ["Lucas Meyer", "", "September 2027", "2", "Interested in hiking in Altai and the Chuysky Trakt road trip.", "en", 10],
  ["Bùi Văn Long", "0909 444 555", "Tháng 1", "5", "Cho hỏi tour 5 ngày Irkutsk – Olkhon còn chỗ không?", "vi", 12],
  ["Hoàng Mỹ Linh", "0966 777 888", "", "1", "Đi một mình có ghép đoàn được không ạ?", "vi", 15],
  ["Sophie Martin", "+33 6 12 34 56 78", "Feb 2027", "2", "Could you help with winter clothing rental near Irkutsk?", "en", 18],
  ["Ngô Thanh Bình", "0912 000 111", "04/2027", "8", "Muốn kết hợp Moscow và Baikal trong 12 ngày.", "vi", 21],
  ["Daniel Kim", "+82 10 1234 5678", "Summer 2027", "4", "Family trip, kids aged 8 and 11. Any kayak tours on Baikal?", "en", 25],
  ["Trịnh Quang Huy", "0988 123 456", "10/2027", "2", "Mùa thu ở Altai có đẹp không, nên đi bao nhiêu ngày?", "vi", 30],
  ["Mai Phương Thảo", "0905 654 987", "Tết", "7", "Đoàn gia đình muốn đón Tết ở Siberia, nhờ tư vấn.", "vi", 40],
];

const CHATS: [string, string, string, [string, string][], number][] = [
  ["Anh Tuấn", "0912 111 333", "vi", [["Đi Baikal tháng mấy thì xem được băng xanh?", "Băng xanh đẹp nhất thường từ cuối tháng 2 đến giữa tháng 3, khi mặt hồ đóng băng dày và trong."], ["Có hướng dẫn viên nói tiếng Việt không?", "Có ạ, anh để lại số điện thoại, đội ngũ sẽ liên hệ tư vấn lịch trình chi tiết."]], 1],
  ["Chị Hạnh", "0987 222 444", "vi", [["Đi tàu xuyên Siberia nên chọn khoang nào?", "Khoang 4 giường (kupe) cân bằng giữa riêng tư và chi phí; khoang 2 giường thoải mái hơn. Bài 'Chọn khoang tàu' trên trang có so sánh chi tiết."]], 3],
  ["Mark", "+1 555 0100", "en", [["Is it safe to walk on the ice at Baikal?", "In mid-winter the ice is usually thick, but conditions change — always go with a local guide who checks the routes."]], 5],
  ["Bạn Vy", "0933 555 666", "vi", [["Mang theo bao nhiêu lớp áo là đủ?", "Nên mặc 3 lớp: giữ nhiệt, lớp giữ ấm (lông cừu/fleece) và áo khoác chống gió. Bài 'Mặc gì khi đi Siberia' có danh sách đầy đủ."]], 9],
  ["Anh Khoa", "0901 777 999", "vi", [["Tour Altai mùa hè đi mấy ngày?", "Thường 7–10 ngày để đi Chuysky Trakt và hồ Teletskoye thong thả."]], 14],
];

async function reset() {
  const slugs = DEMO_POSTS.map((p) => p.slug);
  await db.delete(post).where(inArray(post.id, slugs));
  await db.delete(user).where(like(user.id, "demo-%"));
  await db.delete(inquiry).where(like(inquiry.id, "demo-%"));
  await db.delete(newsletterSubscriber).where(like(newsletterSubscriber.id, "demo-%"));
  await db.delete(chatSession).where(like(chatSession.id, "demo-%"));
  console.log("✓ Đã xoá dữ liệu demo.");
}

async function seed() {
  const [admin] = await db.select({ id: user.id }).from(user).where(eq(user.role, "admin")).limit(1);
  if (!admin) throw new Error("Chưa có tài khoản admin — chạy `npm run db:seed` trước.");

  // Bài viết
  for (const [index, demo] of DEMO_POSTS.entries()) {
    const date = daysAgo(demo.daysAgo);
    const photos = POST_PHOTOS[demo.slug];
    if (!photos) throw new Error(`Chưa chọn ảnh cho bài ${demo.slug} trong scripts/demo-photos.ts`);
    const values = {
      id: demo.slug,
      slug: demo.slug,
      title: demo.vi.title,
      categoryId: demo.category,
      status: demo.status,
      publishedAt: isoDate(date),
      cover: photoSrc(photos.cover),
      coverAlt: demo.vi.coverAlt,
      excerpt: demo.vi.excerpt,
      content: contentBlocks(demo.vi, photos.inline, "vi"),
      en: demo.en
        ? {
            title: demo.en.title,
            excerpt: demo.en.excerpt,
            coverAlt: demo.en.coverAlt,
            content: contentBlocks(demo.en, photos.inline, "en"),
          }
        : null,
      authorId: admin.id,
      views: demo.views,
      createdAt: date,
      updatedAt: daysAgo(Math.max(0, demo.daysAgo - (index % 4)), 15),
    };
    await db.insert(post).values(values).onConflictDoUpdate({ target: post.id, set: withoutId(values) });
  }
  console.log(`✓ ${DEMO_POSTS.length} bài viết.`);

  // Người dùng (vai trò "user") để bình luận
  const users = DEMO_USERS.map(([name, country], i) => ({
    id: `demo-user-${i + 1}`,
    name,
    email: `demo.user${i + 1}@example.com`,
    emailVerified: true,
    role: "user",
    country,
    createdAt: daysAgo(200 - i * 12),
  }));
  for (const u of users) {
    await db.insert(user).values(u).onConflictDoUpdate({ target: user.id, set: withoutId(u) });
  }
  console.log(`✓ ${users.length} người dùng.`);

  // Bình luận: bài đã xuất bản, 1–4 bình luận mỗi bài; vài bình luận chờ duyệt
  const published = DEMO_POSTS.filter((p) => p.status === "published");
  const comments = published.flatMap((demo, i) =>
    Array.from({ length: 1 + (i % 4) }, (_, k) => {
      const n = i * 4 + k;
      const author = users[n % users.length];
      const english = author.country !== "Vietnam";
      const text = english ? COMMENTS_EN[n % COMMENTS_EN.length] : COMMENTS_VI[n % COMMENTS_VI.length];
      const created = daysAgo(Math.max(0, demo.daysAgo - 1 - k * 2), 10 + k);
      return {
        id: `demo-comment-${demo.slug}-${k}`,
        postId: demo.slug,
        userId: author.id,
        content: text,
        status: (n % 7 === 0 ? "pending" : n % 11 === 0 ? "rejected" : "approved") as "pending" | "approved" | "rejected",
        createdAt: created,
        updatedAt: created,
      };
    }),
  );
  for (const c of comments) {
    await db.insert(comment).values(c).onConflictDoUpdate({ target: comment.id, set: withoutId(c) });
  }
  console.log(`✓ ${comments.length} bình luận.`);

  // Yêu cầu tư vấn
  for (const [i, [name, phone, travelDate, groupSize, message, locale, days]] of INQUIRIES.entries()) {
    const row = {
      id: `demo-inquiry-${i + 1}`,
      name,
      email: `demo.khach${i + 1}@example.com`,
      phone,
      travelDate,
      groupSize,
      message,
      locale,
      handled: days > 10,
      createdAt: daysAgo(days, 8 + (i % 8)),
    };
    await db.insert(inquiry).values(row).onConflictDoUpdate({ target: inquiry.id, set: withoutId(row) });
  }
  console.log(`✓ ${INQUIRIES.length} yêu cầu tư vấn.`);

  // Đăng ký nhận tin
  for (let i = 0; i < 40; i++) {
    const row = {
      id: `demo-newsletter-${i + 1}`,
      email: `demo.subscriber${i + 1}@example.com`,
      locale: i % 4 === 0 ? "en" : "vi",
      createdAt: daysAgo(i * 4 + 1, 7 + (i % 12)),
    };
    await db.insert(newsletterSubscriber).values(row).onConflictDoUpdate({ target: newsletterSubscriber.id, set: withoutId(row) });
  }
  console.log("✓ 40 email đăng ký nhận tin.");

  // Hội thoại Chat AI
  for (const [i, [name, phone, locale, turns, days]] of CHATS.entries()) {
    const start = daysAgo(days, 14);
    const messages = turns.flatMap(([q, a], k) => [
      { role: "user" as const, content: q, at: new Date(start.getTime() + k * 120_000).toISOString() },
      { role: "assistant" as const, content: a, at: new Date(start.getTime() + k * 120_000 + 5_000).toISOString() },
    ]);
    const row = {
      id: `demo-chat-${i + 1}`,
      name,
      phone,
      messages,
      handled: days > 4,
      visitorId: `demo-visitor-${i + 1}`,
      locale,
      createdAt: start,
      updatedAt: new Date(start.getTime() + turns.length * 120_000),
    };
    await db.insert(chatSession).values(row).onConflictDoUpdate({ target: chatSession.id, set: withoutId(row) });
  }
  console.log(`✓ ${CHATS.length} hội thoại Chat AI.`);

  // Bài nổi bật: 6 bài nhiều lượt xem nhất
  const featured = [...published].sort((a, b) => b.views - a.views).slice(0, 6).map((p) => p.slug);
  await db
    .insert(siteSetting)
    .values({ key: "featured-posts", value: { postIds: featured } })
    .onConflictDoUpdate({ target: siteSetting.key, set: { value: { postIds: featured }, updatedAt: new Date() } });
  console.log("✓ 6 bài nổi bật.");
}

(process.argv.includes("--reset") ? reset() : seed())
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
