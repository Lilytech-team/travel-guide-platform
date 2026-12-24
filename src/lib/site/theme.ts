import type { CSSProperties } from "react";
import { googleSans, inter, playfair, roboto } from "@/app/fonts";
import type { GeneralSettings } from "./types";
import { HEX_COLOR_RE } from "./validate";

/** Ảnh mặc định khi chưa tải logo lên ở "Cấu hình chung". */
export const DEFAULT_LOGOS = {
  header: "/images/logo.svg",
  footer: "/images/logo-footer.svg",
  chat: "/images/mascot.png",
};

/** Ô màu trong "Cấu hình chung" ứng với biến CSS `--site-*` (mặc định khai báo ở :root trong globals.css). */
const COLOR_VARS: [keyof GeneralSettings, string][] = [
  ["primaryColor", "--site-primary"],
  ["secondaryColor", "--site-secondary"],
  ["accentColor", "--site-accent"],
  ["backgroundColor", "--site-background"],
  ["surfaceColor", "--site-surface"],
  ["textColor", "--site-text"],
  ["borderColor", "--site-border"],
  ["darkColor", "--site-dark"],
  ["softColor", "--site-soft"],
];

/** Tên phông gốc do next/font tạo; không trỏ tới biến `--font-*` vì `.site-ui` ghi đè hai biến trong số đó. */
const FONT_FAMILIES: Record<string, string> = {
  playfair: playfair.style.fontFamily,
  inter: inter.style.fontFamily,
  roboto: roboto.style.fontFamily,
  googleSans: googleSans.style.fontFamily,
};

/** Biến màu và phông đặt trên thẻ <html> của trang công khai; màu không hợp lệ thì giữ màu mặc định. */
export function siteThemeStyle(general: GeneralSettings): CSSProperties {
  const style: Record<string, string> = {};
  for (const [name, cssVar] of COLOR_VARS) {
    const value = general[name];
    if (typeof value === "string" && HEX_COLOR_RE.test(value)) style[cssVar] = value;
  }
  if (general.headingFont in FONT_FAMILIES) style["--site-heading-font"] = FONT_FAMILIES[general.headingFont];
  if (general.bodyFont in FONT_FAMILIES) style["--site-body-font"] = FONT_FAMILIES[general.bodyFont];
  return style as CSSProperties;
}
