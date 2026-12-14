"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useTransition } from "react";
import {
  ADMIN_INTL_LOCALE,
  ADMIN_LOCALE_COOKIE,
  DEFAULT_ADMIN_LOCALE,
  adminTranslator,
  type AdminLocale,
} from "@/lib/admin/i18n";

const AdminLocaleContext = createContext<AdminLocale>(DEFAULT_ADMIN_LOCALE);

export function AdminLocaleProvider({ locale, children }: { locale: AdminLocale; children: React.ReactNode }) {
  // <html lang> của layout quản trị là tĩnh; cập nhật theo lựa chọn để trình đọc màn hình đọc đúng.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return <AdminLocaleContext.Provider value={locale}>{children}</AdminLocaleContext.Provider>;
}

export function useAdminLocale() {
  return useContext(AdminLocaleContext);
}

/** `t("Chuỗi tiếng Việt")` → bản dịch theo ngôn ngữ quản trị đang chọn. */
export function useAdminT() {
  const locale = useAdminLocale();
  return useMemo(() => adminTranslator(locale), [locale]);
}

/** "vi-VN" hoặc "en-GB", dùng cho định dạng ngày giờ, số. */
export function useAdminIntlLocale() {
  return ADMIN_INTL_LOCALE[useAdminLocale()];
}

function saveAdminLocale(locale: AdminLocale) {
  document.cookie = `${ADMIN_LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

/** Nút chuyển VI / EN: lưu cookie một năm rồi tải lại dữ liệu trang từ server. */
export function AdminLangSwitch({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const locale = useAdminLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function choose(next: AdminLocale) {
    if (next === locale) return;
    saveAdminLocale(next);
    startTransition(() => router.refresh());
  }

  return (
    <div
      role="group"
      aria-label={locale === "en" ? "Interface language" : "Ngôn ngữ giao diện"}
      className={`inline-flex rounded-lg border p-0.5 text-xs font-medium ${tone === "dark" ? "border-[#4a4a4a] bg-[#303030]" : "border-[#e3e3e3] bg-white"} ${pending ? "opacity-60" : ""} ${className}`}
    >
      {(["vi", "en"] as const).map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => choose(value)}
          aria-pressed={locale === value}
          disabled={pending}
          className={`rounded-md px-2 py-1 uppercase transition-colors ${
            locale === value
              ? tone === "dark" ? "bg-white text-[#303030]" : "bg-[#303030] text-white"
              : tone === "dark" ? "text-[#b5b5b5] hover:text-white" : "text-[#616161] hover:bg-[#f1f1f1]"
          }`}
        >
          {value}
        </button>
      ))}
    </div>
  );
}

/** Nút quay lại của AdminHeader (AdminHeader dùng được cả ở server component nên nhãn dịch nằm ở đây). */
export function AdminBackLink({ href }: { href: string }) {
  const t = useAdminT();
  return (
    <Link href={href} aria-label={t("Quay lại")} className="shrink-0 rounded-lg p-1 transition-colors hover:bg-[#f1f1f1]">
      <Image src="/images/admin/arrow-left.svg" alt="" width={24} height={24} />
    </Link>
  );
}
