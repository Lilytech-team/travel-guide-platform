"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { splitLocale } from "@/lib/i18n/config";
import type { MobileNavSettings } from "@/lib/site/types";
import { useI18n } from "./i18n-provider";

/** Icon Phosphor (regular), viewBox 256, tô theo `currentColor`. */
function Icon({ path }: { path: string }) {
  return (
    <svg width={20} height={20} viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

const PATHS = {
  house: "M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z",
  newspaper:
    "M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48Zm-8,144H40V64H216ZM184,96a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,96Zm0,32a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,128Zm-56,32a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h40A8,8,0,0,1,128,160Z",
  user: "M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z",
  fileText:
    "M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216ZM160,136a8,8,0,0,1-8,8H104a8,8,0,0,1,0-16h48A8,8,0,0,1,160,136Zm0,32a8,8,0,0,1-8,8H104a8,8,0,0,1,0-16h48A8,8,0,0,1,160,168Z",
  phone:
    "M222.37,158.46l-47.11-21.11-.13-.06a16,16,0,0,0-15.17,1.4,8.12,8.12,0,0,0-.75.56L134.87,160c-15.42-7.49-31.34-23.29-38.83-38.51l20.78-24.71c.2-.25.39-.5.57-.77a16,16,0,0,0,1.32-15.06l0-.12L97.54,33.64a16,16,0,0,0-16.62-9.52A56.26,56.26,0,0,0,32,80c0,79.4,64.6,144,144,144a56.26,56.26,0,0,0,55.88-48.92A16,16,0,0,0,222.37,158.46ZM176,208A128.14,128.14,0,0,1,48,80,40.2,40.2,0,0,1,82.87,40a.61.61,0,0,0,0,.12l21,47L83.2,111.86a6.13,6.13,0,0,0-.57.77,16,16,0,0,0-1,15.7c9.06,18.53,27.73,37.06,46.46,46.11a16,16,0,0,0,15.75-1.14,8.44,8.44,0,0,0,.74-.56L168.89,152l47,21.05h0s.08,0,.11,0A40.21,40.21,0,0,1,176,208Z",
} as const;

type Item = { id: string; show: boolean; path: string; label: string; icon: ReactNode };

/** Mục trỏ tới `path` có phải trang đang xem; trang chủ gồm cả các trang chuyên mục. */
function isActive(path: string, current: string) {
  const target = path.split(/[?#]/)[0];
  if (target === "/") return path === "/" && (current === "/" || current.startsWith("/category/"));
  return target !== "" && (current === target || current.startsWith(`${target}/`));
}

/**
 * Thanh điều hướng dưới cùng cho mobile (ẩn từ md trở lên, nơi header đã có menu).
 * Tối đa năm mục (Trang chủ, Cẩm nang, Giới thiệu, Liên hệ, Người dùng) dạng viên thuốc theo thiết kế Figma; mục đang xem tô nền xanh nhạt.
 */
export function MobileBottomNav({ settings }: { settings: MobileNavSettings }) {
  const { t, href } = useI18n();
  // Tên và icon sửa ở "Menu dưới cùng (mobile)" trong quản trị; icon trống thì dùng icon mặc định
  // Ảnh tải lên có thể nằm ở domain khác (R2) nên hiện bằng <img>, không tô màu bằng CSS mask
  // Icon mặc định (/images/nav/...) vẽ inline để tô theo màu mục đang chọn
  const icon = (uploaded: string, path: string) =>
    // eslint-disable-next-line @next/next/no-img-element
    uploaded && !uploaded.startsWith("/images/nav/") ? <img src={uploaded} alt="" width={20} height={20} className="size-5 object-contain" /> : <Icon path={path} />;
  const pathname = usePathname();
  // Bỏ tiền tố ngôn ngữ ("/ru") để so khớp mục đang xem
  const rel = splitLocale(pathname).path;

  const allItems: Item[] = [
    { id: "home", show: settings.homeShow, path: settings.homeHref, label: settings.homeLabel || t.nav.home, icon: icon(settings.homeIcon, PATHS.house) },
    { id: "posts", show: settings.postsShow, path: settings.postsHref, label: settings.postsLabel || t.nav.posts, icon: icon(settings.postsIcon, PATHS.newspaper) },
    { id: "about", show: settings.aboutShow, path: settings.aboutHref, label: settings.aboutLabel || t.nav.about, icon: icon(settings.aboutIcon, PATHS.fileText) },
    { id: "contact", show: settings.contactShow, path: settings.contactHref, label: settings.contactLabel || t.nav.contact, icon: icon(settings.contactIcon, PATHS.phone) },
    { id: "account", show: settings.accountShow, path: settings.accountHref, label: settings.accountLabel || t.nav.account, icon: icon(settings.accountIcon, PATHS.user) },
  ];
  const items = allItems.filter((item) => item.show);
  if (items.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      <nav
        aria-label={t.nav.menu}
        className="mx-auto grid max-w-[480px] auto-cols-fr grid-flow-col px-2"
      >
        {items.map((item) => {
          const active = isActive(item.path, rel);
          return (
            <Link
              key={item.id}
              href={href(item.path)}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-0 flex-col items-center justify-center gap-1 border-t-2 px-0.5 pt-2 pb-2.5 transition-colors duration-200 ${
                active
                  ? "border-ink font-semibold text-ink"
                  : "border-transparent text-ink/50 hover:text-ink"
              }`}
            >
              <span className={`flex ${active ? "" : "[&>img]:opacity-60"}`}>{item.icon}</span>
              <span className="w-full truncate text-center font-sans text-[10px] leading-[1.2] font-medium tracking-[0.02em]">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
