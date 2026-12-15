import { Google_Sans, Inter, Playfair_Display, Roboto } from "next/font/google";

export const googleSans = Google_Sans({
  variable: "--font-google-sans",
  subsets: ["latin", "cyrillic"],
});

// Dùng bản variable (không khai báo weight): khai báo weight tĩnh khiến Turbopack
// lỗi "next/font/google queries have exactly one entry" khi build. Bản variable vẫn có 400/500.
export const roboto = Roboto({
  variable: "--font-roboto-src",
  subsets: ["latin", "cyrillic"],
});

// Font của trang quản trị (giao diện kiểu Shopify Polaris)
export const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

// Font tiêu đề có chân cho trang công khai (giọng tạp chí du lịch)
export const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "cyrillic"],
});

export const fontClassName = `${googleSans.variable} ${roboto.variable} h-full antialiased`;
