/**
 * Cỡ hiển thị của logo đã tải lên, chọn ở Admin → Cài đặt chung (ô "Cỡ logo").
 * Lớp Tailwind phải viết đủ ở đây để trình biên dịch CSS nhìn thấy.
 */
export const LOGO_SIZES = ["sm", "md", "lg", "xl"] as const;
export type LogoSize = (typeof LOGO_SIZES)[number];

export const LOGO_SIZE_OPTIONS: { value: LogoSize; label: string }[] = [
  { value: "sm", label: "Nhỏ" },
  { value: "md", label: "Vừa" },
  { value: "lg", label: "Lớn" },
  { value: "xl", label: "Rất lớn" },
];

const pick = (value: string): LogoSize =>
  (LOGO_SIZES as readonly string[]).includes(value) ? (value as LogoSize) : "md";

/** Header cao 72px; trên điện thoại logo giới hạn chiều rộng để còn chỗ cho nút ngôn ngữ, đăng nhập. */
const HEADER: Record<LogoSize, string> = {
  sm: "h-8 max-w-[160px] sm:h-10 sm:max-w-[260px]",
  md: "h-10 max-w-[180px] sm:h-12 sm:max-w-[300px]",
  lg: "h-11 max-w-[180px] sm:h-14 sm:max-w-[340px]",
  xl: "h-12 max-w-[190px] sm:h-16 sm:max-w-[380px]",
};

const FOOTER: Record<LogoSize, string> = {
  sm: "h-10 max-w-[220px] sm:h-12 sm:max-w-[260px]",
  md: "h-12 max-w-[260px] sm:h-14 sm:max-w-[300px]",
  lg: "h-14 max-w-[280px] sm:h-[72px] sm:max-w-[360px]",
  xl: "h-16 max-w-[300px] sm:h-[88px] sm:max-w-[420px]",
};

export const headerLogoClass = (size: string) => HEADER[pick(size)];
export const footerLogoClass = (size: string) => FOOTER[pick(size)];
