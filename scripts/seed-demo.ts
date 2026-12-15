/**
 * Nạp dữ liệu demo để xem thử giao diện: 6 chuyên mục và 36 bài viết tiếng Anh
 * kèm bản tiếng Nga, bình luận, người dùng, yêu cầu tư vấn, đăng ký nhận tin,
 * hội thoại Chat AI và bài nổi bật. Chạy sau `npm run db:seed` (cần tài khoản admin).
 *
 *   npm run db:seed-demo            # thêm / cập nhật dữ liệu demo
 *   npm run db:seed-demo -- --reset # xoá dữ liệu demo đã nạp
 *
 * Mọi dòng demo có id bắt đầu bằng "demo-" (bài viết dùng slug trong
 * scripts/demo-posts), nên chạy lại chỉ cập nhật, không nhân đôi, và --reset
 * không đụng tới dữ liệu thật. Bài demo tiếng Việt cũ (slug = `photoKey`) và
 * chuyên mục tiếng Việt cũ (`legacyId`) được thay bằng bản mới.
 */
import "./env";
import { and, eq, inArray, like } from "drizzle-orm";
import { db, pool, schema } from "@/lib/db";
import type { PostContentBlock } from "@/lib/posts/types";
import { DEMO_CATEGORIES, DEMO_POSTS, type DemoLocaleContent, type DemoSection } from "./demo-posts";
import { DEMO_PHOTOS, POST_PHOTOS, photoSrc, type DemoPhoto } from "./demo-photos";

const { post, postCategory, comment, user, inquiry, newsletterSubscriber, chatSession, siteSetting } = schema;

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
function contentBlocks(content: DemoLocaleContent, image: DemoPhoto, lang: "en" | "ru"): PostContentBlock[] {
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
  ["Emily Carter", "United Kingdom"],
  ["Lucas Meyer", "Germany"],
  ["Sophie Martin", "France"],
  ["Daniel Kim", "South Korea"],
  ["James O'Neill", "Ireland"],
  ["Hannah Schulz", "Austria"],
  ["Анна Смирнова", "Russia"],
  ["Дмитрий Козлов", "Russia"],
  ["Ольга Иванова", "Kazakhstan"],
  ["Сергей Петров", "Russia"],
  ["Мария Белова", "Belarus"],
  ["Алексей Морозов", "Russia"],
] as const;

const RUSSIAN_SPEAKING = new Set(["Russia", "Kazakhstan", "Belarus"]);

const COMMENTS_EN = [
  "Super helpful write-up, thank you! Planning a trip for next March.",
  "Is this itinerary manageable for elderly parents?",
  "Great tips on layering — the cold is no joke.",
  "Loved the photos. Would you recommend summer or winter for a first visit?",
  "Booked a guide after reading this. Can't wait!",
  "We went last year and the blue ice really is unreal. Bring ice cleats!",
  "Is it OK to do this with a six-year-old?",
  "Bookmarked — the packing section alone is worth it.",
];
const COMMENTS_RU = [
  "Очень подробно, спасибо! Планируем поездку в феврале.",
  "Подскажите, подойдёт ли такой маршрут для пожилых родителей?",
  "Были в прошлом году — лёд правда невероятный. Не забудьте ледоступы!",
  "Красивые фото. Хотелось бы больше статей про осень.",
  "Забронировали гида после этой статьи, ждём поездку!",
  "Сильно ли трясёт по дороге на Ольхон? Меня укачивает.",
];

const INQUIRIES: [string, string, string, string, string, string, number][] = [
  ["Emily Carter", "+44 7700 900123", "March 2027", "3", "Looking for a 10-day Baikal + Irkutsk trip with an English-speaking guide.", "en", 1],
  ["Анна Смирнова", "+7 912 345-67-89", "февраль 2027", "4", "Семья: двое взрослых и двое детей, хотим посмотреть голубой лёд на Байкале, около 7 дней.", "ru", 2],
  ["Lucas Meyer", "", "September 2027", "2", "Interested in hiking in Altai and the Chuysky Trakt road trip.", "en", 3],
  ["Дмитрий Козлов", "+7 903 111-22-33", "август 2027", "6", "Корпоративная поездка на Алтай летом, нужен предварительный расчёт.", "ru", 4],
  ["Sophie Martin", "+33 6 12 34 56 78", "Feb 2027", "2", "Could you help with winter clothing rental near Irkutsk?", "en", 5],
  ["Ольга Иванова", "", "март 2027", "2", "Свадебное путешествие, любим фотографировать, нужен фотограф в поездке.", "ru", 6],
  ["Daniel Kim", "+82 10 1234 5678", "Summer 2027", "4", "Family trip, kids aged 8 and 11. Any kayak tours on Baikal?", "en", 8],
  ["Сергей Петров", "+7 935 888-99-00", "декабрь 2026", "10", "Компания друзей, 10 человек, хотим баню и зимнюю рыбалку.", "ru", 10],
  ["James O'Neill", "+353 85 123 4567", "July 2027", "3", "Travelling with older parents — we need a gentle pace and few transfers.", "en", 12],
  ["Мария Белова", "", "январь", "5", "Есть ли места в туре Иркутск – Ольхон на 5 дней?", "ru", 15],
  ["Hannah Schulz", "", "", "1", "Travelling solo — can I join a small group?", "en", 18],
  ["Алексей Морозов", "+7 988 123-45-67", "апрель 2027", "8", "Хотим совместить Москву и Байкал за 12 дней.", "ru", 21],
  ["Tom Becker", "+49 151 2345678", "October 2027", "2", "Is Altai beautiful in autumn? How many days would you suggest?", "en", 30],
  ["Елена Соколова", "+7 905 654-98-70", "Новый год", "7", "Семья хочет встретить Новый год в Сибири, нужна консультация.", "ru", 40],
];

const CHATS: [string, string, string, [string, string][], number][] = [
  ["Mark", "+1 555 0100", "en", [["Is it safe to walk on the ice at Baikal?", "In mid-winter the ice is usually thick, but conditions change — always go with a local guide who checks the routes."]], 1],
  ["Ирина", "+7 912 111-33-33", "ru", [["Когда лучше ехать на Байкал смотреть голубой лёд?", "Самый красивый лёд обычно с конца февраля до середины марта, когда озеро промерзает толсто и прозрачно."], ["У вас есть гиды?", "Да, оставьте номер телефона — гид свяжется с вами и поможет с маршрутом."]], 3],
  ["Claire", "+44 7700 900456", "en", [["Which class should I book on the Trans-Siberian?", "Kupe (4-berth) balances privacy and cost; SV (2-berth) is more comfortable. Our article on choosing a berth compares them in detail."]], 5],
  ["Павел", "+7 933 555-66-66", "ru", [["Сколько слоёв одежды брать зимой?", "Лучше три слоя: термобельё, утепляющий слой (флис или шерсть) и ветрозащитная куртка. В статье об одежде есть полный список."]], 9],
  ["Ben", "", "en", [["How many days for a summer Altai tour?", "Usually 7–10 days to drive the Chuysky Trakt and visit Lake Teletskoye without rushing."]], 14],
];

async function reset() {
  const ids = DEMO_POSTS.flatMap((p) => [p.slug, p.photoKey]);
  await db.delete(post).where(inArray(post.id, ids));
  await db.delete(user).where(like(user.id, "demo-%"));
  await db.delete(inquiry).where(like(inquiry.id, "demo-%"));
  await db.delete(newsletterSubscriber).where(like(newsletterSubscriber.id, "demo-%"));
  await db.delete(chatSession).where(like(chatSession.id, "demo-%"));
  console.log("✓ Đã xoá dữ liệu demo.");
}

async function seed() {
  const [admin] = await db.select({ id: user.id }).from(user).where(eq(user.role, "admin")).limit(1);
  if (!admin) throw new Error("Chưa có tài khoản admin — chạy `npm run db:seed` trước.");
  // Tên mặc định cũ của tài khoản admin là tiếng Việt và hiện ở dòng tác giả bài demo
  await db.update(user).set({ name: "Siberia Guide team" }).where(and(eq(user.id, admin.id), eq(user.name, "Quản trị viên")));

  // Chuyên mục: thêm bản tiếng Anh, chuyển bài khỏi chuyên mục tiếng Việt cũ rồi xoá nó
  for (const [position, c] of DEMO_CATEGORIES.entries()) {
    const row = { id: c.slug, slug: c.slug, name: c.name, description: c.description, ru: c.ru, position, updatedAt: new Date() };
    if (c.legacyId !== c.slug) {
      await db.update(postCategory).set({ slug: `${c.legacyId}-old` }).where(eq(postCategory.id, c.legacyId));
    }
    await db.insert(postCategory).values(row).onConflictDoUpdate({ target: postCategory.id, set: withoutId(row) });
    if (c.legacyId !== c.slug) {
      await db.update(post).set({ categoryId: c.slug }).where(eq(post.categoryId, c.legacyId));
      await db.delete(postCategory).where(eq(postCategory.id, c.legacyId));
    }
  }
  console.log(`✓ ${DEMO_CATEGORIES.length} chuyên mục.`);

  // Bài demo tiếng Việt cũ (id = slug tiếng Việt) thay bằng bài mới
  const legacy = DEMO_POSTS.map((p) => p.photoKey).filter((id) => !DEMO_POSTS.some((p) => p.slug === id));
  await db.delete(post).where(inArray(post.id, legacy));

  // Bài viết
  for (const [index, demo] of DEMO_POSTS.entries()) {
    const date = daysAgo(demo.daysAgo);
    const photos = POST_PHOTOS[demo.photoKey];
    if (!photos) throw new Error(`Chưa chọn ảnh cho bài ${demo.photoKey} trong scripts/demo-photos.ts`);
    const values = {
      id: demo.slug,
      slug: demo.slug,
      title: demo.en.title,
      categoryId: demo.category,
      status: demo.status,
      publishedAt: isoDate(date),
      cover: photoSrc(photos.cover),
      coverAlt: demo.en.coverAlt,
      excerpt: demo.en.excerpt,
      content: contentBlocks(demo.en, photos.inline, "en"),
      ru: {
        title: demo.ru.title,
        excerpt: demo.ru.excerpt,
        coverAlt: demo.ru.coverAlt,
        content: contentBlocks(demo.ru, photos.inline, "ru"),
      },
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
      const russian = RUSSIAN_SPEAKING.has(author.country);
      const text = russian ? COMMENTS_RU[n % COMMENTS_RU.length] : COMMENTS_EN[n % COMMENTS_EN.length];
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
      email: `demo.client${i + 1}@example.com`,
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
      locale: i % 3 === 0 ? "ru" : "en",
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
