import { cookies } from "next/headers";
import { ADMIN_LOCALE_COOKIE, DEFAULT_ADMIN_LOCALE, adminTranslator, isAdminLocale, type AdminLocale } from ".";

/**
 * Ngôn ngữ giao diện quản trị của người đang đăng nhập (cookie `admin_lang`).
 * Đọc cookie nên chỉ gọi trong component/route động — không gọi bên trong hàm "use cache".
 */
export async function getAdminLocale(): Promise<AdminLocale> {
  const value = (await cookies()).get(ADMIN_LOCALE_COOKIE)?.value;
  return isAdminLocale(value) ? value : DEFAULT_ADMIN_LOCALE;
}

export async function getAdminT() {
  return adminTranslator(await getAdminLocale());
}
