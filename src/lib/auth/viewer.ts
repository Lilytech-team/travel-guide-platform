import { headers } from "next/headers";
import { cache } from "react";
import { auth, type Session } from "@/lib/auth";

/** Người đang đăng nhập ở trang công khai (mọi vai trò), hoặc null. Chỉ đọc một lần mỗi request. */
export const getViewer = cache(async (): Promise<Session | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.banned) return null;
  return session;
});
