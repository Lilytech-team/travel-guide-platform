"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { MaskIcon } from "@/components/mask-icon";
import { AccountAvatar } from "./account-avatar";
import { AdminLangSwitch, useAdminT } from "./admin-locale";
import { useAdminSite } from "./admin-site";
import { useAdminNav } from "./admin-nav";
import { useSignOut } from "./admin-sidebar";

/** Bỏ dấu để gõ "cau hinh" vẫn tìm ra "Cấu hình". */
const fold = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

/**
 * Thanh trên cùng màn hình rộng, kiểu Shopify: logo, ô tìm nhanh trang quản trị,
 * link xem website, đổi ngôn ngữ và menu tài khoản.
 */
export function AdminTopBar() {
  const t = useAdminT();
  const { name } = useAdminSite();
  return (
    <header className="sticky top-0 z-40 hidden h-14 shrink-0 items-center gap-4 bg-[#1a1a1a] px-4 text-white lg:flex">
      <Link href="/admin" className="flex w-[216px] shrink-0 items-center gap-2 rounded-lg px-1 py-1 hover:bg-white/8">
        <Image src="/cms/icon.svg" alt="" width={28} height={28} className="rounded-md" />
        <span className="text-sm truncate leading-5 font-semibold tracking-[-0.01em]">{name}</span>
      </Link>
      <div className="flex flex-1 justify-center">
        <QuickSearch />
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-[#e3e3e3] hover:bg-white/8 hover:text-white"
        >
          <MaskIcon src="/images/admin/globe.svg" size={16} />
          {t("Xem website")}
        </a>
        <AdminLangSwitch tone="dark" />
        <AccountMenu />
      </div>
    </header>
  );
}

function QuickSearch() {
  const t = useAdminT();
  const router = useRouter();
  const { groups } = useAdminNav();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();

  const items = useMemo(() => groups.flatMap((group) => group.items.map((item) => ({ ...item, group: group.title }))), [groups]);
  const results = useMemo(() => {
    const q = fold(query.trim());
    return q ? items.filter((item) => fold(`${item.label} ${item.group}`).includes(q)) : items;
  }, [items, query]);

  // ⌘K / Ctrl+K đưa con trỏ vào ô tìm như Shopify
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    input.current?.blur();
    router.push(href);
  };

  return (
    <div className="relative w-full max-w-[560px]">
      <label className="flex h-9 items-center gap-2 rounded-lg border border-[#4a4a4a] bg-[#303030] px-3 transition-colors focus-within:border-[#8a8a8a] focus-within:bg-[#3a3a3a] hover:border-[#616161]">
        <MaskIcon src="/images/admin/search.svg" size={16} className="text-[#b5b5b5]" />
        <input
          ref={input}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={t("Tìm trang quản trị")}
          placeholder={t("Tìm trang quản trị")}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setCursor(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setCursor((value) => Math.min(value + 1, results.length - 1));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setCursor((value) => Math.max(value - 1, 0));
            } else if (event.key === "Enter" && results[cursor]) {
              event.preventDefault();
              go(results[cursor].href);
            } else if (event.key === "Escape") {
              input.current?.blur();
            }
          }}
          className="min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-[#b5b5b5]"
        />
        <kbd className="rounded border border-[#616161] px-1.5 text-[11px] leading-4 text-[#b5b5b5]">⌘K</kbd>
      </label>
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-11 max-h-[60vh] overflow-y-auto rounded-xl bg-white p-1.5 text-[#303030] shadow-[0_8px_24px_rgba(0,0,0,0.18),0_0_0_1px_rgba(0,0,0,0.08)] animate-pop-in"
        >
          {results.length === 0 && <li className="px-3 py-2 text-[13px] text-[#616161]">{t("Không tìm thấy trang nào")}</li>}
          {results.map((item, index) => (
            <li key={item.href} role="option" aria-selected={index === cursor}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => go(item.href)}
                onMouseEnter={() => setCursor(index)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] ${index === cursor ? "bg-[#f1f1f1]" : ""}`}
              >
                <MaskIcon src={`/images/admin/${item.icon}.svg`} size={16} className="text-[#4a4a4a]" />
                <span className="flex-1 truncate font-medium">{item.label}</span>
                <span className="truncate text-xs text-[#8a8a8a]">{item.group}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AccountMenu() {
  const t = useAdminT();
  const { user } = useAdminNav();
  const { signingOut, signOut } = useSignOut();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  if (!user) return null;
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("Tài khoản")}
        onClick={() => setOpen((value) => !value)}
        className="flex h-9 items-center gap-2 rounded-lg py-1 pr-2.5 pl-1 hover:bg-white/8"
      >
        <AccountAvatar name={user.name} image={null} size={28} />
        <span className="max-w-[160px] truncate text-[13px] font-medium">{user.name}</span>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-11 right-0 w-[260px] rounded-xl bg-white p-1.5 text-[#303030] shadow-[0_8px_24px_rgba(0,0,0,0.18),0_0_0_1px_rgba(0,0,0,0.08)] animate-pop-in"
        >
          <div className="flex items-center gap-2.5 border-b border-[#ebebeb] px-2.5 pt-1.5 pb-3">
            <AccountAvatar name={user.name} image={null} size={36} />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold">{user.name}</p>
              <p className="truncate text-xs text-[#616161]">{user.email}</p>
              <p className="truncate text-xs text-[#616161]">{t(user.roleName)}</p>
            </div>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={signOut}
            disabled={signingOut}
            className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] hover:bg-[#f1f1f1] disabled:opacity-50"
          >
            {signingOut ? t("Đang đăng xuất…") : t("Đăng xuất")}
          </button>
        </div>
      )}
    </div>
  );
}
