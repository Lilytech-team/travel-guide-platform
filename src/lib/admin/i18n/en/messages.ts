/**
 * Câu do máy chủ tạo rồi mới hiện ở trang quản trị: cảnh báo khi nhập Excel, hàng
 * đợi viết bài AI, gợi ý internal link. Câu có biến được `adminMessage` nhận lại
 * theo mẫu `{biến}`, nên mẫu ở đây phải khớp từng chữ với câu trong code.
 */
const en: Record<string, string> = {
  "lỗi không rõ": "unknown error",

  // Nhập bài từ Excel (src/lib/posts/import.ts)
  "{column}: bỏ {n} ảnh/video không tải lên từ trang quản trị.":
    "{column}: removed images/videos not uploaded from the admin ({n}).",
  "Tiêu đề dài hơn 300 ký tự, đã cắt bớt.": "The title was longer than 300 characters and has been shortened.",
  "Đã có bài viết cùng tiêu đề trên hệ thống.": "A post with this title already exists.",
  "Tiêu đề trùng với một dòng khác trong file.": "Another row in the file has the same title.",
  'Trạng thái "{value}" không rõ, sẽ lưu là Bản nháp.': 'Unknown status "{value}", the post will be saved as a draft.',
  "Tài khoản không có quyền xuất bản, bài sẽ được gửi duyệt.":
    "Your account can't publish, so the post will be submitted for review.",
  'Ngày đăng "{value}" không hợp lệ (dùng yyyy-mm-dd hoặc dd/mm/yyyy).':
    'Invalid publish date "{value}" (use yyyy-mm-dd or dd/mm/yyyy).',
  'Không có chuyên mục "{value}", bài sẽ không có chuyên mục.':
    'There is no category "{value}", so the post will have no category.',
  'Không có tài khoản "{value}", tác giả để trống.': 'There is no account "{value}", so the author is left blank.',
  "Ảnh bìa không phải ảnh tải lên từ trang quản trị, đã bỏ qua.":
    "The cover image was not uploaded from the admin and has been skipped.",
  "Nội dung quá dài.": "The content is too long.",
  "Nội dung tiếng Serbia quá dài.": "The Serbian content is too long.",

  // Tên cột file Excel bài viết (src/lib/posts/xlsx.ts)
  "Chuyên mục của bài": "Category",
  "Mô tả ngắn": "Excerpt",
  "Mô tả ảnh bìa": "Cover image alt text",
  "Tiêu đề (SR)": "Title (SR)",
  "Mô tả ngắn (SR)": "Excerpt (SR)",
  "Nội dung (SR)": "Content (SR)",
  "Đường dẫn công khai": "Public URL",
  "(Chưa có tiêu đề)": "(No title yet)",
  "Link YouTube / Vimeo": "YouTube / Vimeo link",

  // Hàng đợi viết bài AI (src/lib/posts/ai-queue.ts)
  "Đang vẽ ảnh bìa": "Drawing the cover image",
  "Đang vẽ {n} ảnh minh hoạ": "Drawing illustrations ({n})",
  "Đang vẽ ảnh bìa và {n} ảnh minh hoạ": "Drawing the cover image and illustrations ({n})",
  "Không vẽ được ảnh bìa: {error}": "Couldn't draw the cover image: {error}",
  "{n} ảnh minh hoạ không vẽ được.": "Illustrations that couldn't be drawn: {n}.",
  "Không vẽ được ảnh minh hoạ: {error}": "Couldn't draw the illustrations: {error}",
  "Không vẽ được ảnh nào.": "Couldn't draw any images.",
  "Không dịch được tiếng Serbia: {error}": "Couldn't translate to Serbian: {error}",
  "Không gắn được internal link: {error}": "Couldn't add internal links: {error}",
  "Internal link: {error}": "Internal links: {error}",

  // Gợi ý internal link (src/lib/internal-links/engine.ts)
  "Không đồng bộ được embeddings: {error}": "Couldn't sync embeddings: {error}",
  "{n} bài đã đủ {max} link vào nên không được chọn làm đích.":
    "Posts not used as link targets because they already have {max} incoming links: {n}.",
  "Không gợi ý được link ra: {error}": "Couldn't suggest outgoing links: {error}",
  "Bài đã có {n} link vào (tối đa {max}), không thêm link vào.":
    "This post already has the maximum number of incoming links ({n} of {max}), so none were added.",
  "Không gợi ý được link vào: {error}": "Couldn't suggest incoming links: {error}",
};

export default en;
