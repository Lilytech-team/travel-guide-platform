/*
 * Danh sách quyền hạn hiện trên trang "Vai trò và quyền hạn". Vai trò lưu
 * trong DB là một tập khóa ở đây; server chặn API và trình duyệt ẩn nút theo
 * cùng tập khóa đó. Quyền có `planned` là của chức năng chưa làm: vẫn gán
 * được cho vai trò để dùng sau, nhưng hiện chưa chặn gì.
 */

export type PermissionItem = { key: string; name: string; description: string; planned?: boolean };
export type PermissionGroup = { code: string; title: string; items: PermissionItem[] };

export const PERMISSION_GROUPS = [
  {
    code: "A",
    title: "Quản lý bài viết",
    items: [
      { key: "post.view", name: "Xem bài viết", description: "Xem danh sách và chi tiết bài viết" },
      { key: "post.create", name: "Thêm bài viết", description: "Tạo và soạn bài viết mới" },
      { key: "post.update_own", name: "Sửa bài viết của mình", description: "Chỉnh sửa bài viết do mình tạo" },
      { key: "post.update_all", name: "Sửa tất cả bài viết", description: "Chỉnh sửa bài viết của mọi tác giả" },
      { key: "post.delete", name: "Xóa bài viết", description: "Xóa bài viết khỏi hệ thống" },
      { key: "post.approve", name: "Duyệt bài viết", description: "Phê duyệt hoặc từ chối bài viết chờ duyệt" },
      { key: "post.publish", name: "Xuất bản bài viết", description: "Đăng hoặc gỡ bài viết khỏi website" },
    ],
  },
  {
    code: "B",
    title: "Quản lý bình luận",
    items: [
      { key: "comment.view", name: "Xem bình luận", description: "Xem danh sách bình luận" },
      { key: "comment.approve", name: "Duyệt bình luận", description: "Phê duyệt hoặc từ chối bình luận" },
      { key: "comment.hide", name: "Ẩn bình luận", description: "Ẩn bình luận vi phạm" },
      { key: "comment.delete", name: "Xóa bình luận", description: "Xóa bình luận khỏi hệ thống" },
    ],
  },
  {
    code: "C",
    title: "Cấu hình trang và SEO",
    items: [
      {
        key: "site.pages",
        name: "Chỉnh sửa nội dung trang",
        description: "Sửa nội dung trang chủ, bài viết, liên hệ, thương hiệu, footer, các trang thông tin và hồ sơ hướng dẫn viên",
      },
      {
        key: "site.seo",
        name: "SEO và mã theo dõi",
        description: "Sửa thẻ SEO, Google Analytics, Tag Manager và mã xác minh",
      },
    ],
  },
  {
    code: "D",
    title: "Chat AI",
    items: [
      { key: "chat.view", name: "Xem hội thoại", description: "Xem khách đã chat với AI và nội dung hội thoại" },
      { key: "chat.handle", name: "Đánh dấu xử lý", description: "Đánh dấu hội thoại đã xử lý hoặc chưa xử lý" },
      { key: "chat.delete", name: "Xóa hội thoại", description: "Xóa hẳn một hội thoại" },
      { key: "chat.guide", name: "Sửa hướng dẫn Chat AI", description: "Sửa nội dung AI dùng để trả lời khách" },
    ],
  },
  {
    code: "E",
    title: "Yêu cầu tư vấn",
    items: [
      { key: "inquiry.view", name: "Xem yêu cầu tư vấn", description: "Xem yêu cầu đặt hướng dẫn viên khách gửi từ trang Liên hệ" },
      { key: "inquiry.handle", name: "Đánh dấu xử lý", description: "Đánh dấu yêu cầu đã xử lý hoặc chưa xử lý" },
      { key: "inquiry.delete", name: "Xóa yêu cầu", description: "Xóa hẳn yêu cầu tư vấn" },
    ],
  },
  {
    code: "F",
    title: "Đăng ký nhận tin",
    items: [
      {
        key: "newsletter.view",
        name: "Xem email đăng ký",
        description: "Xem và tải danh sách email khách để lại ở footer",
      },
      { key: "newsletter.delete", name: "Xóa email đăng ký", description: "Xóa email khỏi danh sách nhận tin" },
    ],
  },
  {
    code: "G",
    title: "Internal link",
    items: [
      { key: "link.view", name: "Xem internal link", description: "Xem số link ra, link vào của từng bài" },
      {
        key: "link.run",
        name: "Gắn và gỡ internal link",
        description: "Gắn link bằng AI (gọi AI tốn phí), duyệt gợi ý và gỡ link trong bài",
      },
      { key: "link.settings", name: "Cài đặt internal link", description: "Đổi số link, giới hạn link vào và tự gắn sau khi AI viết" },
    ],
  },
] as const satisfies PermissionGroup[];

export type PermissionKey = (typeof PERMISSION_GROUPS)[number]["items"][number]["key"];

export const ALL_PERMISSIONS: PermissionKey[] = PERMISSION_GROUPS.flatMap((group) =>
  group.items.map((item) => item.key),
);

export function isPermissionKey(value: unknown): value is PermissionKey {
  return ALL_PERMISSIONS.includes(value as PermissionKey);
}

/**
 * True khi `granted` có ít nhất một quyền trong `required` (một khóa thì phải có
 * đúng khóa đó). Mảng dùng cho thao tác mà nhiều quyền cùng mở được, vd. tải ảnh.
 */
export function hasPermission(granted: readonly string[], required: PermissionKey | readonly PermissionKey[]) {
  return typeof required === "string" ? granted.includes(required) : required.some((key) => granted.includes(key));
}

/** Tải ảnh lên được khi vai trò có quyền thêm hoặc sửa một loại nội dung có ảnh. */
export const UPLOAD_PERMISSIONS = [
  "post.create",
  "post.update_own",
  "post.update_all",
  "site.pages",
  "site.seo",
] as const satisfies PermissionKey[];
