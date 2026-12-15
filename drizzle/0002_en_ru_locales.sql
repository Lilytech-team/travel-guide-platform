-- Site chuyển từ Việt (chính) + Anh (bản dịch) sang Anh (chính) + Nga (bản dịch).
-- Bước 1: bản tiếng Anh đã nhập trở thành nội dung chính; phần chưa dịch giữ nguyên.
UPDATE "post" SET
  "title" = COALESCE(NULLIF("en"->>'title', ''), "title"),
  "excerpt" = COALESCE(NULLIF("en"->>'excerpt', ''), "excerpt"),
  "cover_alt" = COALESCE(NULLIF("en"->>'coverAlt', ''), "cover_alt"),
  "content" = CASE WHEN jsonb_typeof("en"->'content') = 'array' AND jsonb_array_length("en"->'content') > 0 THEN "en"->'content' ELSE "content" END
WHERE "en" IS NOT NULL;--> statement-breakpoint
UPDATE "post_category" SET
  "name" = COALESCE(NULLIF("en"->>'name', ''), "name"),
  "description" = COALESCE(NULLIF("en"->>'description', ''), "description")
WHERE "en" IS NOT NULL;--> statement-breakpoint
UPDATE "content_page" SET
  "title" = COALESCE(NULLIF("en"->>'title', ''), "title"),
  "content" = CASE WHEN jsonb_typeof("en"->'content') = 'array' AND jsonb_array_length("en"->'content') > 0 THEN "en"->'content' ELSE "content" END
WHERE "en" IS NOT NULL;--> statement-breakpoint
UPDATE "tour_guide" SET
  "title" = COALESCE(NULLIF("en"->>'title', ''), "title"),
  "languages" = COALESCE(NULLIF("en"->>'languages', ''), "languages"),
  "regions" = COALESCE(NULLIF("en"->>'regions', ''), "regions"),
  "summary" = COALESCE(NULLIF("en"->>'summary', ''), "summary"),
  "bio" = COALESCE(NULLIF("en"->>'bio', ''), "bio")
WHERE "en" IS NOT NULL;--> statement-breakpoint
-- Cấu hình trang: bản "en:<khoá>" đè lên bản chính rồi bỏ đi.
UPDATE "site_setting" AS base SET "value" = base."value" || tr."value"
FROM "site_setting" AS tr
WHERE tr."key" = 'en:' || base."key";--> statement-breakpoint
INSERT INTO "site_setting" ("key", "value", "updated_at")
SELECT substr("key", 4), "value", "updated_at" FROM "site_setting"
WHERE "key" LIKE 'en:%' AND substr("key", 4) NOT IN (SELECT "key" FROM "site_setting");--> statement-breakpoint
DELETE FROM "site_setting" WHERE "key" LIKE 'en:%';--> statement-breakpoint
-- Bước 2: cột bản dịch giờ chứa tiếng Nga, bắt đầu trống.
ALTER TABLE "post" RENAME COLUMN "en" TO "ru";--> statement-breakpoint
ALTER TABLE "post_category" RENAME COLUMN "en" TO "ru";--> statement-breakpoint
ALTER TABLE "content_page" RENAME COLUMN "en" TO "ru";--> statement-breakpoint
ALTER TABLE "tour_guide" RENAME COLUMN "en" TO "ru";--> statement-breakpoint
UPDATE "post" SET "ru" = NULL;--> statement-breakpoint
UPDATE "post_category" SET "ru" = NULL;--> statement-breakpoint
UPDATE "content_page" SET "ru" = NULL;--> statement-breakpoint
UPDATE "tour_guide" SET "ru" = NULL;--> statement-breakpoint
-- Ngôn ngữ khách (chat, đăng ký nhận tin, yêu cầu tư vấn): "vi" không còn, gộp vào "en".
UPDATE "chat_session" SET "locale" = 'en' WHERE "locale" = 'vi';--> statement-breakpoint
UPDATE "newsletter_subscriber" SET "locale" = 'en' WHERE "locale" = 'vi';--> statement-breakpoint
UPDATE "inquiry" SET "locale" = 'en' WHERE "locale" = 'vi';--> statement-breakpoint
ALTER TABLE "chat_session" ALTER COLUMN "locale" SET DEFAULT 'en';--> statement-breakpoint
ALTER TABLE "newsletter_subscriber" ALTER COLUMN "locale" SET DEFAULT 'en';--> statement-breakpoint
ALTER TABLE "inquiry" ALTER COLUMN "locale" SET DEFAULT 'en';
