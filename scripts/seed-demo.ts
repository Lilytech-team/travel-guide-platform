/**
 * Nạp dữ liệu demo để xem thử giao diện: 6 chuyên mục và 36 bài viết tiếng Anh
 * kèm bản tiếng Serbia, bình luận, người dùng, yêu cầu tư vấn, đăng ký nhận tin,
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
function contentBlocks(content: DemoLocaleContent, image: DemoPhoto, lang: "en" | "sr"): PostContentBlock[] {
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
  ["Ana Petrović", "Serbia"],
  ["Dušan Kovačević", "Serbia"],
  ["Olivera Ivanović", "Montenegro"],
  ["Stefan Nikolić", "Serbia"],
  ["Marija Belić", "Bosnia and Herzegovina"],
  ["Aleksa Marković", "Serbia"],
] as const;

const SERBIAN_SPEAKING = new Set(["Serbia", "Montenegro", "Bosnia and Herzegovina"]);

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
const COMMENTS_SR = [
  "Veoma detaljno, hvala! Planiramo put u februaru.",
  "Da li je ovakav plan puta pogodan za starije roditelje?",
  "Bili smo prošle godine — led je zaista neverovatan. Ne zaboravite dereze!",
  "Prelepe fotografije. Voleli bismo više članaka o jeseni.",
  "Rezervisali smo vodiča posle ovog članka, jedva čekamo put!",
  "Da li je put do Oljhona mnogo truckav? Meni bude muka u vožnji.",
];

const INQUIRIES: [string, string, string, string, string, string, number][] = [
  ["Emily Carter", "+44 7700 900123", "March 2027", "3", "Looking for a 10-day Baikal + Irkutsk trip with an English-speaking guide.", "en", 1],
  ["Ana Petrović", "+381 60 000 00 01", "februar 2027.", "4", "Porodica, dvoje odraslih i dvoje dece, želimo da vidimo plavi led na Bajkalu, oko 7 dana.", "sr", 2],
  ["Lucas Meyer", "", "September 2027", "2", "Interested in hiking in Altai and the Chuysky Trakt road trip.", "en", 3],
  ["Dušan Kovačević", "+381 60 000 00 02", "avgust 2027.", "6", "Poslovno putovanje na Altaj leti, potrebna nam je okvirna ponuda.", "sr", 4],
  ["Sophie Martin", "+33 6 12 34 56 78", "Feb 2027", "2", "Could you help with winter clothing rental near Irkutsk?", "en", 5],
  ["Olivera Ivanović", "", "mart 2027.", "2", "Medeni mesec, volimo fotografiju i treba nam fotograf na putu.", "sr", 6],
  ["Daniel Kim", "+82 10 1234 5678", "Summer 2027", "4", "Family trip, kids aged 8 and 11. Any kayak tours on Baikal?", "en", 8],
  ["Stefan Nikolić", "+381 60 000 00 03", "decembar 2026.", "10", "Grupa od 10 prijatelja, želimo rusku banju i pecanje na ledu.", "sr", 10],
  ["James O'Neill", "+353 85 123 4567", "July 2027", "3", "Travelling with older parents — we need a gentle pace and few transfers.", "en", 12],
  ["Marija Belić", "", "januar", "5", "Ima li mesta na petodnevnoj turi Irkutsk – Oljhon?", "sr", 15],
  ["Hannah Schulz", "", "", "1", "Travelling solo — can I join a small group?", "en", 18],
  ["Aleksa Marković", "+381 60 000 00 04", "april 2027.", "8", "Želimo da spojimo Moskvu i Bajkal za 12 dana.", "sr", 21],
  ["Tom Becker", "+49 151 2345678", "October 2027", "2", "Is Altai beautiful in autumn? How many days would you suggest?", "en", 30],
  ["Jelena Stojanović", "+381 60 000 00 05", "Nova godina", "7", "Porodica želi da dočeka Novu godinu u Sibiru, potreban nam je savet.", "sr", 40],
];

const CHATS: [string, string, string, [string, string][], number][] = [
  ["Mark", "+1 555 0100", "en", [["Is it safe to walk on the ice at Baikal?", "In mid-winter the ice is usually thick, but conditions change — always go with a local guide who checks the routes."]], 1],
  ["Irena", "+381 60 000 00 06", "sr", [["Kada je najbolje ići na Bajkal da se vidi plavi led?", "Led je obično najlepši od kraja februara do sredine marta, kada je debeo i providan."], ["Imate li vodiče?", "Da, ostavite broj telefona i vodič će vam se javiti i pomoći oko plana puta."]], 3],
  ["Claire", "+44 7700 900456", "en", [["Which class should I book on the Trans-Siberian?", "Kupe (4-berth) balances privacy and cost; SV (2-berth) is more comfortable. Our article on choosing a berth compares them in detail."]], 5],
  ["Pavle", "+381 60 000 00 07", "sr", [["Koliko slojeva odeće treba zimi?", "Najbolje tri sloja: termo veš, topli sloj (flis ili vuna) i jakna koja štiti od vetra. U članku o odeći je ceo spisak."]], 9],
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
  await db.update(user).set({ name: "Siberia Guide" }).where(and(eq(user.id, admin.id), eq(user.name, "Quản trị viên")));

  // Chuyên mục: thêm bản tiếng Anh, chuyển bài khỏi chuyên mục tiếng Việt cũ rồi xoá nó
  for (const [position, c] of DEMO_CATEGORIES.entries()) {
    const row = { id: c.slug, slug: c.slug, name: c.name, description: c.description, sr: c.sr, position, updatedAt: new Date() };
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
      sr: {
        title: demo.sr.title,
        excerpt: demo.sr.excerpt,
        coverAlt: demo.sr.coverAlt,
        content: contentBlocks(demo.sr, photos.inline, "sr"),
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
      const serbian = SERBIAN_SPEAKING.has(author.country);
      const text = serbian ? COMMENTS_SR[n % COMMENTS_SR.length] : COMMENTS_EN[n % COMMENTS_EN.length];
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
      locale: i % 3 === 0 ? "sr" : "en",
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
