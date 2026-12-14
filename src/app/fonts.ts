import { Google_Sans, Roboto } from "next/font/google";

export const googleSans = Google_Sans({
  variable: "--font-google-sans",
  subsets: ["latin", "vietnamese"],
});

// Dùng bản variable (không khai báo weight): khai báo weight tĩnh khiến Turbopack
// lỗi "next/font/google queries have exactly one entry" khi build. Bản variable vẫn có 400/500.
export const roboto = Roboto({
  variable: "--font-roboto-src",
  subsets: ["latin", "vietnamese"],
});

export const fontClassName = `${googleSans.variable} ${roboto.variable} h-full antialiased`;
