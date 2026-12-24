"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth/client";
import { USER_ROLE } from "@/lib/auth/permissions";
import { useI18n } from "./i18n-provider";
import { LoginModal } from "./login-modal";
import { UserAvatar } from "./user-avatar";

/** `label`: chữ nút đăng nhập, sửa ở "Menu trên cùng (header)" trong quản trị. */
export function LoginButton({ label }: { label: string }) {
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  // Giữ chỗ trong lúc đọc phiên để navbar không nháy nút "Đăng nhập"
  if (isPending) return <span aria-hidden className="size-10 rounded-full bg-ink/4" />;
  if (session) return <AccountMenu user={session.user} />;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="px-1 py-2 text-xs font-semibold tracking-[0.12em] whitespace-nowrap text-ink/75 uppercase transition-colors hover:text-ink"
      >
        {label}
      </button>
      <LoginModal open={open} onClose={close} />
    </>
  );
}

type MenuUser = { name: string; image?: string | null; role?: string | null };

function AccountMenu({ user }: { user: MenuUser }) {
  const router = useRouter();
  const { t, href } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function signOut() {
    setOpen(false);
    await authClient.signOut();
    router.refresh();
  }

  const item = "block w-full px-4 py-2 text-left text-sm leading-5 text-ink/90 transition-colors hover:bg-ink/4";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-3 rounded-full transition-opacity hover:opacity-80"
      >
        <UserAvatar name={user.name} image={user.image} />
        <span className="hidden max-w-[160px] truncate text-sm leading-5 text-ink sm:inline">{user.name}</span>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 mt-2 w-48 overflow-hidden rounded-sm border border-line bg-surface py-1 shadow-[0_12px_32px_color-mix(in_srgb,var(--site-dark)_14%,transparent)]"
        >
          <Link role="menuitem" href={href("/account")} onClick={() => setOpen(false)} className={item}>
            {t.account.myProfile}
          </Link>
          {/* Vai trò nào khác "user" cũng là nhân sự; trang quản trị kiểm tra lại */}
          {user.role && user.role !== USER_ROLE && (
            <Link role="menuitem" href="/admin" onClick={() => setOpen(false)} className={item}>
              {t.account.admin}
            </Link>
          )}
          <button role="menuitem" type="button" onClick={signOut} className={`${item} text-[#DC2626]`}>
            {t.account.logout}
          </button>
        </div>
      )}
    </div>
  );
}
