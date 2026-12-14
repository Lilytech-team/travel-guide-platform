"use client";

import Link from "next/link";
import { useState } from "react";
import { MaskIcon } from "@/components/mask-icon";
import { authClient } from "@/lib/auth/client";
import { AdminLangSwitch, useAdminT } from "./admin-locale";
import { useAdminNav } from "./admin-nav";

export function AdminSidebar() {
  const { user, groups, activeHref } = useAdminNav();
  const { signingOut, signOut } = useSignOut();
  const t = useAdminT();

  return (
    <aside className="sticky top-0 hidden h-screen w-[250px] shrink-0 flex-col gap-4 overflow-y-auto border-r border-black/12 bg-white py-4 pr-4 pl-2 lg:flex">
      <nav className="flex flex-1 flex-col gap-6">
        {groups.map((group) => (
          <div key={group.title} className="flex flex-col gap-2">
            <p className="px-4 text-xs leading-[17px] font-medium text-black/38 uppercase">{group.title}</p>
            <ul className="flex flex-col gap-2">
              {group.items.map((item) => {
                const active = item.href === activeHref;
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-2 rounded-xl py-2 pr-2 pl-4 text-sm leading-5 text-black/90 transition-colors ${
                        active ? "bg-[#e3e5e8]" : "hover:bg-black/4"
                      }`}
                    >
                      <MaskIcon src={`/images/admin/${item.icon}.svg`} size={20} className="text-black/73" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      {user && (
        <div className="flex flex-col gap-2 border-t border-black/12 px-4 pt-4">
          <div className="min-w-0">
            <p className="truncate text-sm leading-5 font-medium text-black/90">{user.name}</p>
            <p className="truncate text-xs leading-[17px] text-black/60">
              {user.roleName} · {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className="self-start text-sm leading-5 text-[#2563eb] hover:underline disabled:opacity-50"
          >
            {signingOut ? t("Đang đăng xuất…") : t("Đăng xuất")}
          </button>
        </div>
      )}
      <div className="px-4">
        <AdminLangSwitch />
      </div>
    </aside>
  );
}

/** Đăng xuất rồi tải lại để layout hiện form đăng nhập. */
export function useSignOut() {
  const [signingOut, setSigningOut] = useState(false);
  const signOut = async () => {
    setSigningOut(true);
    await authClient.signOut();
    window.location.reload();
  };
  return { signingOut, signOut };
}
