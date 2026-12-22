import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { CategoryRu, GuideRu, PageRu, PostRu } from "@/lib/i18n/content";
import type { ChatTurn } from "@/lib/chat/types";
import type { AiJobOptions, AiJobStatus } from "@/lib/posts/ai-queue-types";

/*
 * Bảng của Better Auth. Adapter khớp theo key JS nên giữ tên camelCase của
 * Better Auth, còn cột bên dưới dùng snake_case. `role`, `banned`, `ban_*` và
 * `impersonated_by` thuộc plugin admin.
 */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("user"),
  /** Chỉ người dùng (vai trò "user") mới có, vd. "Vietnam" */
  country: text("country"),
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    impersonatedBy: text("impersonated_by"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("session_user_id_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("account_user_id_idx").on(t.userId)],
);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Trạng thái kiểm duyệt của nội dung người dùng gửi (bình luận):
 * gửi lên là chờ duyệt, chỉ bài đã duyệt mới hiện công khai.
 */
export type ModerationStatus = "pending" | "approved" | "rejected";

/*
 * Bài viết, sửa trong trang quản trị và hiện ở `/blog/<slug>`.
 */

/**
 * Người không có quyền xuất bản gửi bài ở trạng thái "pending"; người có quyền
 * duyệt xuất bản bài hoặc trả về "rejected" kèm `review_note`.
 */
export type PostStatus = "published" | "draft" | "pending" | "rejected";

/**
 * Thân bài: đoạn HTML (đã lọc, xem `src/lib/posts/html.ts`) xen kẽ ảnh minh hoạ
 * và video. `src` của video là file .mp4/.webm đã tải lên hoặc link nhúng
 * YouTube/Vimeo (xem `src/lib/posts/video.ts`).
 */
export type PostContentBlock =
  | { type: "text"; html: string }
  | { type: "image"; src: string; alt: string; caption: string; prompt: string }
  | { type: "video"; src: string; caption: string };

export const postCategory = pgTable("post_category", {
  id: text("id").primaryKey(),
  /** Địa chỉ `/category/<slug>`. */
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  /** Đoạn giới thiệu đầu trang chuyên mục, cũng làm meta description. */
  description: text("description").notNull().default(""),
  /** Ảnh thẻ điểm đến ở trang chủ; rỗng thì lấy ảnh bìa bài mới nhất trong chuyên mục. */
  image: text("image").notNull().default(""),
  /** Bản tiếng Anh, chỉ các trường đã dịch (xem `@/lib/i18n/content`). */
  ru: jsonb("ru").$type<CategoryRu>(),
  /** Thứ tự hiển thị, nhỏ đứng trước. */
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const post = pgTable(
  "post",
  {
    id: text("id").primaryKey(),
    /** Địa chỉ trang công khai `/blog/<slug>`. */
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    categoryId: text("category_id").references(() => postCategory.id, { onDelete: "set null" }),
    status: text("status").$type<PostStatus>().notNull().default("draft"),
    /** Ngày đăng hiện trên bài, người viết tự chọn. */
    publishedAt: date("published_at", { mode: "string" }).notNull(),
    cover: text("cover"),
    coverAlt: text("cover_alt").notNull().default(""),
    coverPrompt: text("cover_prompt").notNull().default(""),
    excerpt: text("excerpt").notNull().default(""),
    content: jsonb("content").$type<PostContentBlock[]>().notNull().default([]),
    /** Bản tiếng Anh, chỉ các trường đã dịch (xem `@/lib/i18n/content`). */
    ru: jsonb("ru").$type<PostRu>(),
    authorId: text("author_id").references(() => user.id, { onDelete: "set null" }),
    editorId: text("editor_id").references(() => user.id, { onDelete: "set null" }),
    moderatorId: text("moderator_id").references(() => user.id, { onDelete: "set null" }),
    /** Lý do từ chối khi duyệt, xóa khi bài được gửi duyệt lại. */
    reviewNote: text("review_note").notNull().default(""),
    /** Lượt xem, dùng để sắp "Phổ biến nhất". */
    views: integer("views").notNull().default(0),
    /** Lần gần nhất chạy gắn internal link cho bài (trang /admin/internal-links). */
    linkedAt: timestamp("linked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
  },
  (t) => [
    index("post_updated_at_idx").on(t.updatedAt),
    index("post_status_published_at_idx").on(t.status, t.publishedAt),
    index("post_category_id_idx").on(t.categoryId),
  ],
);

/** Bình luận của người dùng (vai trò "user") dưới bài viết, kiểm duyệt ở `/admin/comments`. */
export const comment = pgTable(
  "comment",
  {
    id: text("id").primaryKey(),
    postId: text("post_id")
      .notNull()
      .references(() => post.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    status: text("status").$type<ModerationStatus>().notNull().default("pending"),
    /** Ẩn bình luận đã duyệt mà không xóa. */
    hidden: boolean("hidden").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("comment_post_idx").on(t.postId), index("comment_created_at_idx").on(t.createdAt)],
);

/**
 * Một vector cho mỗi bài đã xuất bản, để tìm bài liên quan khi gợi ý internal
 * link. Khoá theo slug vì link trỏ theo slug; dòng của slug không còn được
 * `syncEmbeddings` xoá. `hash` là của nội dung đã embed, nên bài không đổi thì
 * được bỏ qua.
 */
export const postEmbedding = pgTable("post_embedding", {
  slug: text("slug").primaryKey(),
  model: text("model").notNull(),
  hash: text("hash").notNull(),
  embedding: real("embedding").array().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/*
 * Vai trò và quyền hạn. `id` là giá trị ghi vào `user.role` (vd. "editor");
 * `permissions` là các khóa trong lib/auth/permission-catalog.
 */
export const role = pgTable("role", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  permissions: text("permissions").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/*
 * Cấu hình trang sửa trong khu quản trị: nội dung trang chủ, trang bài viết,
 * trang liên hệ và cài đặt SEO. Mỗi khóa một dòng, giá trị JSON; trường thiếu
 * lấy mặc định trong `src/lib/site/types.ts`.
 */
export const siteSetting = pgTable("site_setting", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
});

/*
 * Hội thoại của khách với Chat AI ở góc phải website. Khách để lại họ tên và số
 * điện thoại trước câu hỏi đầu tiên; nhân viên xem và đánh dấu xử lý ở
 * `/admin/chat-ai`. `visitorId` là cookie của trình duyệt, chỉ trình duyệt đó
 * nối tiếp được hội thoại.
 */
export const chatSession = pgTable(
  "chat_session",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    messages: jsonb("messages").$type<ChatTurn[]>().notNull().default([]),
    /** Khách hỏi thêm thì quay về chưa xử lý. */
    handled: boolean("handled").notNull().default(false),
    visitorId: text("visitor_id").notNull(),
    /** Ngôn ngữ trang khách đang xem khi bắt đầu chat. */
    locale: text("locale").notNull().default("en"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("chat_session_updated_at_idx").on(t.updatedAt), index("chat_session_visitor_idx").on(t.visitorId)],
);

/*
 * Trang thông tin cố định ở footer (Giới thiệu, Chính sách bảo mật, Điều khoản
 * sử dụng), soạn bằng trình soạn bài viết ở `/admin/pages`. Trang chưa lưu lần
 * nào dùng nội dung mặc định trong `src/lib/pages/types.ts`.
 */
export const contentPage = pgTable("content_page", {
  slug: text("slug").primaryKey(),
  title: text("title").notNull(),
  content: jsonb("content").$type<PostContentBlock[]>().notNull().default([]),
  /** Tắt thì trang trả 404 và biến khỏi footer, sitemap. */
  visible: boolean("visible").notNull().default(true),
  ru: jsonb("ru").$type<PageRu>(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
});

/*
 * Email khách để lại ở ô "Đăng ký nhận tin" trong footer, xem và tải CSV ở
 * `/admin/newsletter`. Email lưu chữ thường nên đăng ký lại không bị trùng.
 */
export const newsletterSubscriber = pgTable(
  "newsletter_subscriber",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    /** Ngôn ngữ trang khách đang xem khi đăng ký. */
    locale: text("locale").notNull().default("en"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("newsletter_subscriber_email_idx").on(t.email),
    index("newsletter_subscriber_created_at_idx").on(t.createdAt),
  ],
);

/*
 * Hàng đợi viết bài bằng AI: mỗi dòng là một tiêu đề nhập từ Excel, máy chủ
 * lần lượt viết thành bài (xem `@/lib/posts/ai-queue`). Bài viết xong nằm ở
 * bảng `post`, dòng này giữ lại để xem tiến độ và chi phí.
 */
export const postAiJob = pgTable(
  "post_ai_job",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    /** Từ khoá SEO chính, rỗng thì dùng tiêu đề. */
    keyword: text("keyword").notNull().default(""),
    /** Ghi chú cho AI về hướng nội dung. */
    note: text("note").notNull().default(""),
    categoryId: text("category_id").references(() => postCategory.id, { onDelete: "set null" }),
    options: jsonb("options").$type<AiJobOptions>().notNull(),
    status: text("status").$type<AiJobStatus>().notNull().default("queued"),
    step: text("step").notNull().default(""),
    error: text("error").notNull().default(""),
    warning: text("warning").notNull().default(""),
    postId: text("post_id").references(() => post.id, { onDelete: "set null" }),
    usd: real("usd").notNull().default(0),
    tokens: integer("tokens").notNull().default(0),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    startedAt: timestamp("started_at", { withTimezone: true }),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    /** Bộ chạy cập nhật sau mỗi bước; quá lâu không đổi nghĩa là tiến trình đã chết giữa chừng. */
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("post_ai_job_status_idx").on(t.status, t.createdAt), index("post_ai_job_created_at_idx").on(t.createdAt)],
);

/*
 * Yêu cầu tư vấn / đặt hướng dẫn viên khách gửi từ form liên hệ, xem và đánh
 * dấu đã xử lý ở `/admin/inquiries`.
 */
export const inquiry = pgTable(
  "inquiry",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull().default(""),
    /** Ngày khách dự định đi, khách tự ghi (vd. "02/2027" hoặc "Tết"). */
    travelDate: text("travel_date").notNull().default(""),
    groupSize: text("group_size").notNull().default(""),
    message: text("message").notNull(),
    /** Ngôn ngữ trang khách đang xem khi gửi. */
    locale: text("locale").notNull().default("en"),
    handled: boolean("handled").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("inquiry_created_at_idx").on(t.createdAt)],
);

/**
 * Hồ sơ hướng dẫn viên hiện ở `/guides` và `/guides/<slug>`,
 * quản lý ở `/admin/guides`. Không gắn với tài khoản đăng nhập: hướng dẫn viên
 * không cần vào trang quản trị.
 */
export const tourGuide = pgTable("tour_guide", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  /** Ảnh chân dung; rỗng thì site hiện chữ cái đầu của tên. */
  photo: text("photo").notNull().default(""),
  /** Ảnh thêm (album) hiện ở trang hồ sơ, theo thứ tự tải lên. */
  gallery: jsonb("gallery").$type<string[]>().notNull().default([]),
  /** Chức danh ngắn, vd. "Hướng dẫn viên chính tại Irkutsk". */
  title: text("title").notNull().default(""),
  /** Ngôn ngữ dẫn tour, cách nhau bằng dấu phẩy. */
  languages: text("languages").notNull().default(""),
  /** Khu vực dẫn tour, cách nhau bằng dấu phẩy. */
  regions: text("regions").notNull().default(""),
  experienceYears: integer("experience_years"),
  /** Số hoặc link WhatsApp; rỗng thì trang hồ sơ dùng liên hệ chung (xem `@/lib/contact-links`). */
  whatsapp: text("whatsapp").notNull().default(""),
  /** @username hoặc link Telegram; rỗng như trên. */
  telegram: text("telegram").notNull().default(""),
  /** Một hai câu giới thiệu trên thẻ hồ sơ, cũng làm mô tả SEO. */
  summary: text("summary").notNull().default(""),
  /** Giới thiệu đầy đủ; các đoạn cách nhau bằng một dòng trống. */
  bio: text("bio").notNull().default(""),
  /** Bản tiếng Anh, chỉ các trường đã dịch (xem `@/lib/i18n/content`). */
  ru: jsonb("ru").$type<GuideRu>(),
  /** Tắt thì ẩn khỏi website nhưng vẫn giữ hồ sơ. */
  visible: boolean("visible").notNull().default(true),
  /** Thứ tự hiển thị, nhỏ đứng trước. */
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
