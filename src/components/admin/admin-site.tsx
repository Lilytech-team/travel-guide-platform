"use client";

import { createContext, useContext } from "react";

export type AdminSite = {
  /** Tên hiện ở trang quản trị */
  name: string;
  /** Logo ở màn hình đăng nhập */
  logo: string;
  timeZone: string;
  /** Phong cách ảnh bìa AI vẽ */
  coverStyle: string;
  defaultCover: string;
};

const AdminSiteContext = createContext<AdminSite | null>(null);

/** Cấu hình website mà các màn hình quản trị cần, truyền xuống từ layout quản trị. */
export function AdminSiteProvider({ site, children }: { site: AdminSite; children: React.ReactNode }) {
  return <AdminSiteContext.Provider value={site}>{children}</AdminSiteContext.Provider>;
}

export function useAdminSite(): AdminSite {
  const site = useContext(AdminSiteContext);
  if (!site) throw new Error("useAdminSite phải nằm trong AdminSiteProvider");
  return site;
}
