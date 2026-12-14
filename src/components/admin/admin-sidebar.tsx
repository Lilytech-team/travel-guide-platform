"use client";

import Link from "next/link";
import { useState } from "react";
import { MaskIcon } from "@/components/mask-icon";
import { authClient } from "@/lib/auth/client";
import { useAdminNav } from "./admin-nav";

export function AdminSidebar() {
  const { groups, activeHref } = useAdminNav();

  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[240px] shrink-0 flex-col overflow-y-auto bg-[#ebebeb] px-3 pt-3 pb-6 lg:flex">
      <nav className="flex flex-col gap-4">
        {groups.map((group) => {
          // Nhóm một mục trùng tên (Tổng quan) không cần tiêu đề nhóm
          const showTitle = !(group.items.length === 1 && group.items[0].label === group.title);
          return (
            <div key={group.key ?? group.title} className="flex flex-col gap-0.5">
              {showTitle && <p className="px-2 pb-1 text-xs leading-4 font-semibold text-[#616161]">{group.title}</p>}
              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const active = item.href === activeHref;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`flex h-8 items-center gap-2 rounded-lg px-2 text-[13px] leading-5 transition-colors ${
                          active
                            ? "bg-white font-semibold text-[#303030] shadow-[0_1px_0_rgba(0,0,0,0.06)]"
                            : "font-medium text-[#303030] hover:bg-black/5"
                        }`}
                      >
                        <MaskIcon
                          src={`/images/admin/${item.icon}.svg`}
                          size={18}
                          className={active ? "text-[#303030]" : "text-[#4a4a4a]"}
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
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
