import { count, eq, inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { ALL_PERMISSIONS } from "@/lib/auth/permission-catalog";
import { ADMIN_ROLE, USER_ROLE } from "@/lib/auth/permissions";
import { db, schema } from "@/lib/db";
import { toSlug } from "@/lib/slug";
import type { Role, RoleInput, RoleRow } from "./types";

const { role, user } = schema;

/** Tag của bảng vai trò; xóa sau mỗi lần thêm, sửa, xóa vai trò. */
export const ROLES_TAG = "roles";

/**
 * Mọi vai trò theo thứ tự tạo; mỗi request quản trị đều đọc nên được cache.
 * Admin luôn đủ quyền dù DB ghi gì.
 */
export async function listRoles(): Promise<Role[]> {
  "use cache";
  cacheTag(ROLES_TAG);
  cacheLife("max");

  const rows = await db
    .select({ id: role.id, name: role.name, description: role.description, permissions: role.permissions })
    .from(role)
    .orderBy(role.createdAt);
  return rows.map((row) => (row.id === ADMIN_ROLE ? { ...row, permissions: ALL_PERMISSIONS } : row));
}

/** Vai trò nhân sự kèm số tài khoản, cho trang "Vai trò và quyền hạn". */
export async function listRoleRows(): Promise<RoleRow[]> {
  const [roles, members] = await Promise.all([
    listStaffRoles(),
    db.select({ role: user.role, n: count() }).from(user).groupBy(user.role),
  ]);
  const byRole = new Map(members.map((row) => [row.role, row.n]));
  return roles.map((row) => ({ ...row, memberCount: byRole.get(row.id) ?? 0 }));
}

/** Số tài khoản đang mang một trong các vai trò `ids`. */
export async function countMembers(ids: string[]) {
  if (!ids.length) return 0;
  const [row] = await db.select({ n: count() }).from(user).where(inArray(user.role, ids));
  return row?.n ?? 0;
}

/** Vai trò của nhân sự: mọi vai trò trừ người dùng trang công khai. */
export async function listStaffRoles() {
  return (await listRoles()).filter((row) => row.id !== USER_ROLE);
}

export async function getRole(id: string) {
  return (await listRoles()).find((row) => row.id === id) ?? null;
}

/** Khóa mới từ tên ("Kiểm duyệt viên" → "kiem_duyet_vien"), thêm số khi trùng. */
async function newRoleId(name: string) {
  const base = toSlug(name).replace(/-/g, "_").slice(0, 40) || "role";
  const taken = new Set((await db.select({ id: role.id }).from(role)).map((row) => row.id));
  let id = base;
  for (let i = 2; taken.has(id); i++) id = `${base}_${i}`;
  return id;
}

export async function createRole(input: RoleInput) {
  const id = await newRoleId(input.name);
  await db.insert(role).values({ id, ...input });
  return id;
}

/** False khi vai trò không còn. */
export async function updateRole(id: string, input: RoleInput) {
  const updated = await db
    .update(role)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(role.id, id))
    .returning({ id: role.id });
  return updated.length > 0;
}

/** Số vai trò đã xóa. Kiểm tra vai trò hệ thống và tài khoản đang dùng trước khi gọi. */
export async function deleteRoles(ids: string[]) {
  if (!ids.length) return 0;
  const deleted = await db.delete(role).where(inArray(role.id, ids)).returning({ id: role.id });
  return deleted.length;
}

/** True khi đã có vai trò khác cùng tên (không phân biệt hoa thường). */
export async function roleNameTaken(name: string, exceptId?: string) {
  const key = name.trim().toLowerCase();
  return (await listRoles()).some((row) => row.id !== exceptId && row.name.trim().toLowerCase() === key);
}
