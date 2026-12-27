-- Bản dịch chuyển từ tiếng Nga sang tiếng Serbia. Chỉ thêm cột mới, bắt đầu trống.
-- Cột "ru" cũ (không còn dùng trong code) được giữ lại để không mất nội dung tiếng Nga đã nhập;
-- các dòng "ru:<khoá>" trong site_setting cũng giữ nguyên.
ALTER TABLE "post" ADD COLUMN "sr" jsonb;--> statement-breakpoint
ALTER TABLE "post_category" ADD COLUMN "sr" jsonb;--> statement-breakpoint
ALTER TABLE "content_page" ADD COLUMN "sr" jsonb;--> statement-breakpoint
ALTER TABLE "tour_guide" ADD COLUMN "sr" jsonb;
