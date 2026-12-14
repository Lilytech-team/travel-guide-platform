import path from "node:path";

/**
 * Nơi lưu file tải lên khi chưa cấu hình R2 — nội dung nằm trong Postgres.
 * Thư mục nằm ngoài bản build: mỗi lần deploy thay thư mục app, còn ảnh đã tải
 * lên phải giữ lại.
 *
 * Đường dẫn được tính lúc chạy nên báo bundler đừng lần theo nó, nếu không nó
 * sẽ kéo cả project vào bản standalone.
 */
export const DATA_DIR = path.resolve(
  /*turbopackIgnore: true*/ process.env.TOPLIST_DATA_DIR ?? path.join(process.cwd(), ".data"),
);
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
