/** Bản dịch tiếng Anh cho giao diện quản trị — khoá là chuỗi tiếng Việt gốc trong code. */
const en: Record<string, string> = {
  // Chung
  "Dữ liệu không hợp lệ.": "Invalid data.",
  "Yêu cầu không hợp lệ.": "Invalid request.",
  "Lỗi không rõ.": "Unknown error.",
  "không rõ": "unknown",
  "Chưa chọn mục nào.": "No items selected.",
  "Trạng thái không hợp lệ.": "Invalid status.",

  // AI (gồm lỗi từ src/lib/ai/openai.ts, src/lib/posts/ai-writer.ts mà route chuyển tiếp)
  "AI đang bận, vui lòng thử lại.": "AI is busy, please try again.",
  "AI không trả về nội dung, vui lòng thử lại.": "AI returned no content, please try again.",
  "AI không trả về ảnh, vui lòng thử lại.": "AI returned no image, please try again.",
  "Chưa cấu hình OPENAI_API_KEY trên máy chủ.": "OPENAI_API_KEY is not configured on the server.",
  "Prompt bị từ chối vì vi phạm chính sách nội dung, hãy viết lại.":
    "The prompt was rejected for violating the content policy. Please rewrite it.",
  "Hãy nhập prompt tạo ảnh.": "Enter an image prompt.",
  "Không tạo được ảnh.": "Couldn't generate the image.",
  "Cần có tiêu đề và nội dung bài để lên ý tưởng ảnh.": "The post needs a title and content to plan images.",
  "Bài cần có tiêu đề tiếng Việt để dịch.": "The post needs an English title to translate.",
  "Bài quá dài để dịch một lần.": "The post is too long to translate in one go.",
  "Hãy nhập từ khoá.": "Enter a keyword.",
  "Hãy chọn một tiêu đề.": "Choose a title.",
  "Không có bài nào để viết.": "There are no posts to write.",
  "Mỗi lần tối đa {n} bài.": "Up to {n} posts at a time.",
  "Có bài thiếu tiêu đề.": "Some posts are missing a title.",

  // Bài viết
  "Bài viết cần có tiêu đề.": "The post needs a title.",
  "Ngày đăng không hợp lệ.": "Invalid publish date.",
  "Ảnh bìa cần được tải lên từ trang quản trị.": "The cover image must be uploaded from the admin.",
  "Thân bài quá dài, hoặc có ảnh/video không được tải lên từ trang quản trị.":
    "The body is too long, or contains images/videos not uploaded from the admin.",
  "Thân bài tiếng Anh quá dài, hoặc có ảnh/video không được tải lên từ trang quản trị.":
    "The Serbian body is too long, or contains images/videos not uploaded from the admin.",
  "Tài khoản của bạn không có quyền xuất bản bài viết. Hãy gửi duyệt để người có quyền đăng.":
    "Your account can't publish posts. Submit it for review so someone with permission can publish it.",
  "Bài viết không còn tồn tại.": "The post no longer exists.",
  "Bạn chỉ được sửa bài viết do mình đứng tên tác giả.": "You can only edit posts where you are the author.",
  "Hãy ghi lý do từ chối.": "Enter a reason for rejection.",
  "Bài viết không còn ở trạng thái chờ duyệt.": "The post is no longer pending review.",
  "Chưa chọn bài viết nào.": "No posts selected.",
  "Chưa chọn bài viết.": "No post selected.",
  "Mỗi lần xuất tối đa {n} bài.": "Up to {n} posts per export.",
  "File không có dòng bài viết nào.": "The file has no post rows.",
  "Mỗi lần nhập tối đa {n} bài.": "Up to {n} posts per import.",
  "Chỉ chọn được tối đa {n} bài.": "You can select up to {n} posts.",
  "Có bài viết không còn tồn tại. Hãy tải lại trang.": "Some posts no longer exist. Reload the page.",

  // Chuyên mục
  "Chuyên mục cần có tên.": "The category needs a name.",
  "Đường dẫn không hợp lệ.": "Invalid slug.",
  "Đường dẫn /category/{slug} đã được dùng cho chuyên mục khác.":
    "The path /category/{slug} is already used by another category.",
  "Chuyên mục không còn tồn tại.": "The category no longer exists.",

  // Internal link
  "Không tìm thấy bài viết.": "Post not found.",
  "Chưa chọn link cần gỡ.": "No link selected to remove.",
  "Chưa chọn link nào để áp dụng.": "No links selected to apply.",
  "Chưa chọn bài nào để gắn internal link.": "No posts selected for internal linking.",
  "Mỗi lần chỉ gắn tối đa {n} bài.": "You can link up to {n} posts at a time.",
  "Bài cần có tiêu đề và nội dung trước khi gợi ý link.": "The post needs a title and content before suggesting links.",
  "Trang chủ": "Home",
  "Gắn tên thương hiệu về trang chủ của website.": "Links the brand name to the website's home page.",
  "Liên kết từ khoá chính về chính bài viết (self-link).": "Links the main keyword back to this post (self-link).",

  // Trang thông tin, cấu hình site
  "Không có trang này.": "This page doesn't exist.",
  "Hãy nhập tiêu đề trang.": "Enter a page title.",
  "Nội dung có ảnh, video không hợp lệ hoặc quá dài.": "The content has invalid images or videos, or is too long.",
  "Hãy nhập nội dung trang.": "Enter the page content.",
  "Nội dung tiếng Anh có ảnh, video không hợp lệ hoặc quá dài.":
    "The Serbian content has invalid images or videos, or is too long.",
  "Không có trang cấu hình này.": "This settings page doesn't exist.",
  "Ngôn ngữ không hợp lệ.": "Invalid language.",

  // Chat AI
  "Hãy nhập nội dung hướng dẫn.": "Enter the instructions.",
  "Nội dung hướng dẫn tối đa {n} ký tự.": "The instructions can be up to {n} characters.",
  "Hãy nhập câu trả lời khi ngoài phạm vi.": "Enter the out-of-scope reply.",
  "Câu trả lời khi ngoài phạm vi tối đa {n} ký tự.": "The out-of-scope reply can be up to {n} characters.",
  "Hội thoại không còn tồn tại.": "The conversation no longer exists.",

  // Bình luận, yêu cầu, bản tin
  "Bình luận không còn tồn tại.": "The comment no longer exists.",
  "Chưa chọn bình luận nào.": "No comments selected.",
  "Yêu cầu không còn tồn tại.": "The inquiry no longer exists.",
  "Chưa chọn yêu cầu nào.": "No inquiries selected.",
  "Chưa chọn email nào.": "No emails selected.",
  "Email không còn tồn tại.": "The email no longer exists.",

  // Vai trò
  "Hãy nhập tên vai trò.": "Enter a role name.",
  "Tên vai trò tối đa {n} ký tự.": "The role name can be up to {n} characters.",
  "Mô tả tối đa {n} ký tự.": "The description can be up to {n} characters.",
  "Đã có vai trò cùng tên.": "A role with this name already exists.",
  "Không thể xóa vai trò Admin.": "The Admin role can't be deleted.",
  "Còn {n} tài khoản đang mang vai trò này. Hãy đổi vai trò của họ trước khi xóa.":
    "This role is still assigned to {n} account(s). Change their role before deleting it.",
  "Vai trò không còn tồn tại.": "The role no longer exists.",
  "Chưa chọn vai trò nào.": "No roles selected.",

  // Tài khoản
  "Hãy nhập họ và tên.": "Enter a full name.",
  "Email không hợp lệ.": "Invalid email.",
  "Hãy chọn vai trò.": "Choose a role.",
  "Mật khẩu cần từ 8 đến 128 ký tự.": "The password must be 8 to 128 characters.",
  "Nhân sự cần có mật khẩu để đăng nhập.": "Staff accounts need a password to sign in.",
  "Quốc gia không hợp lệ.": "Invalid country.",
  "Ảnh hồ sơ cần được tải lên từ trang quản trị.": "The profile picture must be uploaded from the admin.",
  "Tài khoản không còn tồn tại.": "The account no longer exists.",
  "Bạn không thể tự đổi vai trò của mình.": "You can't change your own role.",
  "Email này đã có tài khoản khác.": "This email is already used by another account.",
  "Email này đã có tài khoản.": "This email already has an account.",
  "Không lưu được tài khoản. Vui lòng thử lại.": "Couldn't save the account. Please try again.",
  "Không xóa được tài khoản. Vui lòng thử lại.": "Couldn't delete the account. Please try again.",
  "Không tạo được tài khoản. Vui lòng thử lại.": "Couldn't create the account. Please try again.",
  "Bạn không thể tự xóa tài khoản của mình.": "You can't delete your own account.",

  // Tải tệp
  "Thiếu tệp tải lên.": "No file uploaded.",
  "Định dạng không được hỗ trợ: {type}.": "Unsupported format: {type}.",
  "Video quá lớn (tối đa 50MB).": "Video is too large (max 50MB).",
  "File SVG quá lớn (tối đa 2MB).": "SVG file is too large (max 2MB).",
  "Ảnh quá lớn (tối đa 5MB).": "Image is too large (max 5MB).",
  "File SVG không hợp lệ hoặc chứa mã script.": "The SVG file is invalid or contains scripts.",
  "Không lưu được tệp. Vui lòng thử lại.": "Couldn't save the file. Please try again.",
  "Bản tiếng Serbia cần có tiêu đề để dịch.": "The Serbian version needs a title to translate.",
};

export default en;
