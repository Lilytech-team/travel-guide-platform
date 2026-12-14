"use client";

import { useEffect } from "react";

/** Đăng ký service worker để trang quản trị cài được thành ứng dụng (PWA). */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/cms-sw.js", { scope: "/admin", updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}
