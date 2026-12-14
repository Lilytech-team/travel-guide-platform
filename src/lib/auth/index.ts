import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { COUNTRIES } from "@/data/countries";
import { db, schema } from "@/lib/db";
import { isUploadUrl } from "@/lib/storage";
import { ac, roles } from "./permissions";

/** Quốc gia và ảnh đại diện người dùng tự gửi lên: chỉ nhận giá trị hợp lệ. */
function cleanProfile<T extends { country?: unknown; image?: unknown }>(data: T): T {
  const next = { ...data };
  if ("country" in next && !COUNTRIES.includes(next.country as string)) next.country = null;
  if ("image" in next && next.image != null && !isUploadUrl(String(next.image))) next.image = null;
  return next;
}

/*
 * Người dùng trang công khai tự đăng ký (vai trò "user", để viết đánh giá).
 * Tài khoản nhân viên do quản trị viên tạo (hoặc `npm run db:seed`).
 *
 * Phiên đăng nhập lưu trong Postgres, kèm một bản JWT đã ký trong cookie sống
 * 5 phút: phần lớn request chỉ cần kiểm tra token, còn phiên bị thu hồi hay
 * đổi vai trò sẽ có hiệu lực khi bản sao đó hết hạn.
 */
export const auth = betterAuth({
  appName: "Siberia Guide Admin",
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      country: { type: "string", required: false, input: true },
    },
  },
  databaseHooks: {
    user: {
      create: { before: async (user) => ({ data: cleanProfile(user) }) },
      update: { before: async (user) => ({ data: cleanProfile(user) }) },
    },
  },
  session: {
    expiresIn: 60 * 60 * 12, // 12 giờ
    updateAge: 60 * 60,
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 5 * 60,
    },
  },
  advanced: {
    // Chạy sau proxy (Cloudflare → nginx) thì địa chỉ socket luôn là proxy.
    // Không lấy IP thật thì mọi lần đăng nhập dùng chung một hạn mức, một bot
    // có thể khoá tất cả mọi người.
    ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-real-ip"] },
  },
  plugins: [
    admin({
      ac,
      roles,
      defaultRole: "user",
      adminRoles: ["admin"],
    }),
    // Cho server action và route handler đặt cookie phiên. Giữ ở cuối.
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
