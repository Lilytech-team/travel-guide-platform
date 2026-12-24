"use client";

import { createContext, useContext } from "react";

/**
 * Thương hiệu cho Client Component: logo AI tải lên ở "Cấu hình chung" (rỗng là
 * dùng ảnh mặc định), ảnh hộp đăng nhập, múi giờ và tên thương hiệu ở "Thương hiệu và footer".
 */
export type SiteBrand = { chatLogo: string; brandName: string; loginImage: string; timeZone: string };

const SiteBrandContext = createContext<SiteBrand>({ chatLogo: "", brandName: "", loginImage: "", timeZone: "UTC" });

/** Đặt trong layout `[lang]`; Client Component đọc bằng `useSiteBrand()`. */
export function SiteBrandProvider({ brand, children }: { brand: SiteBrand; children: React.ReactNode }) {
  return <SiteBrandContext value={brand}>{children}</SiteBrandContext>;
}

export function useSiteBrand() {
  return useContext(SiteBrandContext);
}
