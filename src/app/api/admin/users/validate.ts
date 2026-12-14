import { NextResponse } from "next/server";
import type { AdminT } from "@/lib/admin/i18n";
import { COUNTRIES } from "@/data/countries";
import { listRoles } from "@/lib/roles/store";
import { isStoredMediaUrl } from "@/lib/storage";
import type { AccountInput } from "@/lib/users/types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Đổi dữ liệu modal gửi lên thành tài khoản, hoặc thành lỗi để modal hiển thị.
 * Tạo mới nhân sự cần mật khẩu để đăng nhập; người dùng thì không đặt mật khẩu ở đây.
 */
export async function readAccount(
  request: Request,
  t: AdminT,
  creating: boolean,
): Promise<{ account: AccountInput } | { error: NextResponse }> {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const fail = (message: string) => ({ error: NextResponse.json({ error: message }, { status: 400 }) }) as const;
  if (!body) return fail(t("Dữ liệu không hợp lệ."));
  const str = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

  const name = str(body.name, 100);
  if (!name) return fail(t("Hãy nhập họ và tên."));

  const email = str(body.email, 200).toLowerCase();
  if (!EMAIL.test(email)) return fail(t("Email không hợp lệ."));

  const roles = await listRoles();
  const role = roles.find((row) => row.id === body.role)?.id ?? null;
  if (!role) return fail(t("Hãy chọn vai trò."));

  const password = typeof body.password === "string" ? body.password : "";
  if (password && (password.length < 8 || password.length > 128)) return fail(t("Mật khẩu cần từ 8 đến 128 ký tự."));
  if (creating && role !== "user" && !password) return fail(t("Nhân sự cần có mật khẩu để đăng nhập."));

  const country = role === "user" ? str(body.country, 60) || null : null;
  if (country && !COUNTRIES.includes(country)) return fail(t("Quốc gia không hợp lệ."));

  const image = str(body.image, 1000) || null;
  if (image && !isStoredMediaUrl(image)) return fail(t("Ảnh hồ sơ cần được tải lên từ trang quản trị."));

  return { account: { name, email, password, role, country, image } };
}

/** Thông báo lỗi Better Auth trả về, hoặc `fallback`. */
export function authErrorOf(error: unknown, fallback: string) {
  const message = (error as { body?: { message?: unknown } })?.body?.message;
  return NextResponse.json({ error: typeof message === "string" ? message : fallback }, { status: 400 });
}
