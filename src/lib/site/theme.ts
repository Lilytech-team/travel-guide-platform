import type { CSSProperties } from "react";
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
];

/** Biến màu đặt trên thẻ <html> của trang công khai; màu không hợp lệ thì giữ màu mặc định. */
export function siteThemeStyle(general: GeneralSettings): CSSProperties {
  const style: Record<string, string> = {};
  for (const [name, cssVar] of COLOR_VARS) {
    const value = general[name];
    if (HEX_COLOR_RE.test(value)) style[cssVar] = value;
  }
  return style as CSSProperties;
}
