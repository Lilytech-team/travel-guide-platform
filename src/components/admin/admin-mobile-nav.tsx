"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MaskIcon } from "@/components/mask-icon";
import { AccountAvatar } from "./account-avatar";
import { AdminLangSwitch, useAdminT } from "./admin-locale";
import { BOTTOM_TABS, useAdminNav, type NavGroup } from "./admin-nav";
import { useSignOut } from "./admin-sidebar";

/**
 * Phần đầu trang trên mobile (dưới lg): thông tin tài khoản, nút mở menu và các
 * tab của nhóm đang xem. Trang chi tiết dùng thanh tiêu đề có nút quay lại nên ẩn.
 */
export function AdminMobileTop() {
  const { user, groups, activeHref, activeGroup, isDetail } = useAdminNav();
  const t = useAdminT();
  const [menuOpen, setMenuOpen] = useState(false);
  const activeTab = useRef<HTMLAnchorElement>(null);

  // Tab đang mở có thể nằm ngoài khung cuộn ngang
  useEffect(() => {
    activeTab.current?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [activeHref]);

  if (isDetail || !user) return null;

  return (
    <div className="lg:hidden">
      <div className="flex items-center justify-between gap-3 border-b border-[#e3e3e3] bg-white px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <AccountAvatar name={user.name} image={null} size={40} />
          <div className="min-w-0">
            <p className="truncate text-sm leading-5 font-semibold text-[#303030]">{user.name}</p>
            <p className="truncate text-xs leading-[17px] text-[#303030]">
              {user.roleName} · {user.email}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label={t("Mở menu")}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
          className="shrink-0 rounded-lg p-1.5 transition-[background-color,transform] hover:bg-[#f1f1f1] active:scale-90"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {activeGroup && activeGroup.items.length > 1 && (
        <nav
          aria-label={activeGroup.title}
          className="flex gap-2 overflow-x-auto border-b border-[#e3e3e3] bg-white px-3 py-3 [scrollbar-width:none]"
        >
          {activeGroup.items.map((item) => {
            const active = item.href === activeHref;
            return (
              <Link
                key={item.href}
                ref={active ? activeTab : undefined}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm leading-5 whitespace-nowrap transition-[color,background-color,border-color,transform] duration-200 active:scale-95 ${
                  active
                    ? "border-[#8a8a8a] bg-[#303030] text-white"
                    : "border-[#e3e3e3] bg-white text-[#303030] hover:bg-[#f1f1f1]"
                }`}
              >
                <MaskIcon src={`/images/admin/${item.icon}.svg`} size={16} className={active ? "" : "text-[#4a4a4a]"} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}

      {menuOpen && <MenuDrawer groups={groups} activeHref={activeHref} onClose={() => setMenuOpen(false)} />}
    </div>
  );
}

/**
 * Phần cuối trang trên mobile: chừa chỗ cho thanh nút cố định của trang chi tiết,
 * hoặc hiện thanh điều hướng nổi ở trang danh sách.
 */
export function AdminMobileBottom() {
  const { groups, activeGroup, isDetail } = useAdminNav();
  const t = useAdminT();
  const [moreOpen, setMoreOpen] = useState(false);

  if (isDetail) return <div aria-hidden="true" className="h-52 shrink-0 lg:hidden" />;

  const tabs = BOTTOM_TABS.map((tab) => ({
    ...tab,
    groups: groups.filter((group) => tab.groups.includes(group.key ?? group.title)),
  })).filter((tab) => tab.groups.length > 0);
  if (tabs.length === 0) return null;

  return (
    <>
      <div aria-hidden="true" className="h-28 shrink-0 lg:hidden" />
      <nav
        aria-label={t("Điều hướng quản trị")}
        className="fixed inset-x-4 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex rounded-full border border-black/8 bg-white p-1 shadow-[0_4px_16px_rgba(0,0,0,0.12)] lg:hidden"
      >
        {tabs.map((tab) => {
          const active = activeGroup ? tab.groups.some((group) => group.title === activeGroup.title) : false;
          const className = `flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-full px-1 py-1.5 text-[11px] leading-4 transition-[color,background-color,transform] duration-200 active:scale-95 ${
            active ? "bg-[#f1f1f1] text-[#005bd3]" : "text-[#616161] hover:bg-[#f1f1f1]"
          }`;
          const content = (
            <>
              {tab.icon ? (
                <MaskIcon
                  src={`/images/admin/${tab.icon}.svg`}
                  size={22}
                  className={active ? "text-[#005bd3]" : "text-[#4a4a4a]"}
                />
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              )}
              <span className="w-full truncate text-center">{t(tab.label)}</span>
            </>
          );
          // Tab có nhiều nhóm (Khác) mở bảng chọn; tab còn lại đi thẳng tới mục đầu tiên
          return tab.groups.length > 1 ? (
            <button
              key={tab.label}
              type="button"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen(true)}
              className={className}
            >
              {content}
            </button>
          ) : (
            <Link
              key={tab.label}
              href={tab.groups[0].items[0].href}
              aria-current={active ? "page" : undefined}
              className={className}
            >
              {content}
            </Link>
          );
        })}
      </nav>
      {moreOpen && (
        <MoreSheet
          title={t("Khác")}
          groups={tabs.find((tab) => tab.groups.length > 1)?.groups ?? []}
          onClose={() => setMoreOpen(false)}
        />
      )}
    </>
  );
}

/** Thời gian chạy hiệu ứng đóng (khớp --animate-*-out trong globals.css). */
const EXIT_MS = 200;

/**
 * Khóa cuộn trang và đóng bằng Esc khi lớp phủ đang mở. `close` chạy hiệu ứng
 * đóng xong mới gỡ lớp phủ; `closing` báo đang trong lúc đó.
 */
function useOverlay(onClose: () => void) {
  const [closing, setClosing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const close = useCallback(() => {
    if (timer.current) return;
    setClosing(true);
    timer.current = setTimeout(onClose, EXIT_MS);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [close]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { closing, close };
}

function NavGroups({ groups, activeHref, onNavigate }: { groups: NavGroup[]; activeHref?: string; onNavigate: () => void }) {
  return (
    <div className="flex flex-col gap-4">
      {groups.map((group) => (
        <div key={group.title} className="flex flex-col gap-1">
          <p className="px-4 pt-1 text-xs leading-[17px] font-medium text-[#8a8a8a] uppercase">{group.title}</p>
          <ul className="flex flex-col">
            {group.items.map((item) => {
              const active = item.href === activeHref;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 px-4 py-2.5 text-sm leading-5 text-[#303030] transition-colors ${
                      active ? "bg-[#e3e5e8]" : "hover:bg-[#f1f1f1]"
                    }`}
                  >
                    <MaskIcon src={`/images/admin/${item.icon}.svg`} size={20} className="text-[#4a4a4a]" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function MenuDrawer({ groups, activeHref, onClose }: { groups: NavGroup[]; activeHref?: string; onClose: () => void }) {
  const { user } = useAdminNav();
  const t = useAdminT();
  const { signingOut, signOut } = useSignOut();
  const { closing, close } = useOverlay(onClose);

  return createPortal(
    <div className="fixed inset-0 z-[100] lg:hidden">
      <button
        type="button"
        aria-label={t("Đóng menu")}
        onClick={close}
        className={`absolute inset-0 bg-black/40 ${closing ? "animate-fade-out" : "animate-fade-in"}`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("Menu quản trị")}
        className={`absolute inset-y-0 left-0 flex w-[320px] max-w-[85vw] flex-col bg-white shadow-xl ${
          closing ? "animate-drawer-out" : "animate-drawer-in"
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#e3e3e3] px-4 py-3">
          {user && (
            <div className="flex min-w-0 items-center gap-2">
              <AccountAvatar name={user.name} image={null} size={40} />
              <div className="min-w-0">
                <p className="truncate text-sm leading-5 font-semibold text-[#303030]">{user.name}</p>
                <p className="truncate text-xs leading-[17px] text-[#303030]">
                  {user.roleName} · {user.email}
                </p>
              </div>
            </div>
          )}
          <button
            type="button"
            aria-label={t("Đóng menu")}
            onClick={close}
            className="shrink-0 rounded-lg p-1.5 transition-colors hover:bg-[#f1f1f1]"
          >
            <Image src="/images/admin/close.svg" alt="" width={24} height={24} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-4">
          <NavGroups groups={groups} activeHref={activeHref} onNavigate={close} />
        </nav>
        <div className="flex items-center justify-between gap-3 border-t border-[#e3e3e3] px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className="text-sm leading-5 text-[#005bd3] hover:underline disabled:opacity-50"
          >
            {signingOut ? t("Đang đăng xuất…") : t("Đăng xuất")}
          </button>
          <AdminLangSwitch />
        </div>
      </div>
    </div>,
    document.body,
  );
}

function MoreSheet({ title, groups, onClose }: { title: string; groups: NavGroup[]; onClose: () => void }) {
  const { activeHref } = useAdminNav();
  const t = useAdminT();
  const { closing, close } = useOverlay(onClose);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end lg:hidden">
      <button
        type="button"
        aria-label={t("Đóng")}
        onClick={close}
        className={`absolute inset-0 bg-black/20 backdrop-blur-[5px] ${closing ? "animate-fade-out" : "animate-fade-in"}`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative max-h-[85dvh] w-full overflow-y-auto rounded-t-2xl bg-white pb-[max(24px,env(safe-area-inset-bottom))] ${
          closing ? "animate-sheet-down" : "animate-sheet-up"
        }`}
      >
        <div className="flex items-center gap-2 px-4 pt-5 pb-3">
          <button type="button" aria-label={t("Quay lại")} onClick={close} className="rounded-lg p-1 hover:bg-[#f1f1f1]">
            <Image src="/images/admin/arrow-left.svg" alt="" width={24} height={24} />
          </button>
          <h2 className="text-xl leading-8 font-semibold text-[#303030]">{title}</h2>
        </div>
        <NavGroups groups={groups} activeHref={activeHref} onNavigate={close} />
      </div>
    </div>,
    document.body,
  );
}
