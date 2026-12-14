"use client";

import { createContext, useContext } from "react";
import type { AdminUser } from "@/lib/admin/auth";
import { hasPermission, type PermissionKey } from "@/lib/auth/permission-catalog";

const AdminUserContext = createContext<AdminUser | null>(null);

/**
 * Tài khoản đang đăng nhập, truyền xuống từ layout quản trị để mọi màn hình
 * biết ai đang dùng và ẩn những gì vai trò đó không làm được. Server vẫn chặn
 * theo cùng luật; ẩn chỉ để không ai bấm vào nút chắc chắn lỗi.
 */
export function AdminUserProvider({ user, children }: { user: AdminUser; children: React.ReactNode }) {
  return <AdminUserContext.Provider value={user}>{children}</AdminUserContext.Provider>;
}

export function useAdminUser() {
  return useContext(AdminUserContext);
}

/** True khi vai trò có quyền (một trong các quyền nếu truyền mảng). */
export function useCan(required: PermissionKey | readonly PermissionKey[]) {
  return hasPermission(useAdminUser()?.permissions ?? [], required);
}
