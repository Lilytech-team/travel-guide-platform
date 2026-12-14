import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";
import { ALL_PERMISSIONS, type PermissionKey } from "./permission-catalog";

/*
 * Vai trò của tài khoản nằm ở cột `user.role`; quyền của từng vai trò lưu trong
 * bảng `role` và sửa được ở trang "Vai trò và quyền hạn" (xem permission-catalog).
 *
 * - admin: luôn có mọi quyền và là vai trò duy nhất quản lý tài khoản và vai trò.
 * - user:  người dùng trang công khai (viết đánh giá), không vào được trang quản trị.
 * - còn lại: nhân sự, quyền theo bảng `role`.
 *
 * Plugin admin của Better Auth chỉ cần biết admin: các endpoint quản lý tài khoản
 * của nó chỉ admin gọi, và vai trò nhân sự được ghi thẳng vào DB.
 */
const ac = createAccessControl(defaultStatements);

export { ac };

export const roles = {
  admin: ac.newRole(adminAc.statements),
  user: ac.newRole({}),
};

export const ADMIN_ROLE = "admin";
export const USER_ROLE = "user";

/** Vai trò không xóa được; quyền của admin cũng không sửa được. */
export const SYSTEM_ROLES = [ADMIN_ROLE, USER_ROLE] as const;

export type BuiltInRole = { key: string; name: string; description: string; permissions: PermissionKey[] };

const VIEW_ALL: PermissionKey[] = ["post.view"];

/** Vai trò có sẵn; `npm run db:seed` chèn các dòng này vào bảng `role`. */
export const BUILT_IN_ROLES: BuiltInRole[] = [
  {
    key: ADMIN_ROLE,
    name: "Admin",
    description: "Quản lý toàn bộ hệ thống và cấu hình phân quyền",
    permissions: ALL_PERMISSIONS,
  },
  {
    key: "moderator",
    name: "Moderator",
    description: "Kiểm duyệt bình luận, báo cáo vi phạm và xử lý nội dung không phù hợp",
    permissions: [
      ...VIEW_ALL,
      "post.create",
      "post.update_own",
      "inquiry.view",
      "inquiry.handle",
      "comment.view",
      "comment.approve",
      "comment.hide",
      "comment.delete",
    ],
  },
  {
    key: "author",
    name: "Tác giả",
    description: "Tạo bài viết, chỉnh sửa và quản lý bài viết do mình tạo",
    permissions: [...VIEW_ALL, "post.create", "post.update_own"],
  },
  {
    key: "editor",
    name: "Biên tập viên",
    description: "Chỉnh sửa, kiểm tra và duyệt bài viết trước khi xuất bản",
    permissions: [
      ...VIEW_ALL,
      "post.create",
      "post.update_own",
      "post.update_all",
      "post.approve",
      "post.publish",
    ],
  },
  {
    key: "content_manager",
    name: "Quản trị nội dung",
    description: "Quản lý danh mục, bài viết và toàn bộ nội dung trên hệ thống",
    permissions: ALL_PERMISSIONS,
  },
  {
    key: USER_ROLE,
    name: "Người dùng",
    description: "Tài khoản người dùng",
    permissions: [],
  },
];
