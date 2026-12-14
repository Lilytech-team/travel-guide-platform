"use client";

import { adminClient, inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { ac, roles } from "./permissions";

/** Phía trình duyệt của `lib/auth`: đăng nhập/đăng xuất và các API quản lý tài khoản. */
export const authClient = createAuthClient({
  plugins: [
    adminClient({ ac, roles }),
    // Khớp `user.additionalFields` bên server
    inferAdditionalFields({ user: { country: { type: "string", required: false } } }),
  ],
});
