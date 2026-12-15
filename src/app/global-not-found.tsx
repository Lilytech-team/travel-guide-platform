import type { Metadata } from "next";
import Link from "next/link";
import { fontClassName } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: "404 — Page not found" };

/** 404 cho URL ngoài site công khai (vd. /admin/...); site công khai dùng `[lang]/not-found.tsx`. */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontClassName}>
      <body className="flex min-h-full flex-col items-center justify-center gap-4 bg-[#f7f7f7] p-6 text-center font-sans">
        <p className="font-roboto text-7xl font-medium text-[#2563EB]">404</p>
        <h1 className="text-2xl font-semibold text-black/90">Page not found</h1>
        <Link href="/" className="rounded-xl bg-[#2563EB] px-6 py-3 font-roboto text-white hover:bg-blue-700">
          Back to home
        </Link>
      </body>
    </html>
  );
}
