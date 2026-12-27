"use client";

import Image from "next/image";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";
import { authErrorMessage } from "@/lib/auth/errors";
import { adminButtonClass } from "../admin-header";
import { AdminLangSwitch, useAdminT } from "../admin-locale";
import { useAdminSite } from "../admin-site";
import { Field, fieldClass } from "../admin-ui";

export function LoginForm() {
  const t = useAdminT();
  const { name, logo } = useAdminSite();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await authClient.signIn.email({ email, password });
    if (error) {
      setError(t(authErrorMessage(error.code)));
      setBusy(false);
      return;
    }
    window.location.reload();
  }

  return (
    <div className="flex min-h-screen flex-1 items-center justify-center bg-[#f7f7f7] px-4 py-10">
      <div className="flex w-full max-w-[420px] flex-col gap-6">
        <div className="flex items-center justify-between">
          <Image src={logo} alt={name} width={157} height={32} priority unoptimized className="h-8 w-auto max-w-[200px] object-contain" />
          <AdminLangSwitch />
        </div>
        <form onSubmit={submit} className="flex flex-col gap-5 rounded-xl bg-white shadow-card p-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl leading-9 font-medium text-[#303030]">{t("Đăng nhập quản trị")}</h1>
            <p className="text-sm leading-5 text-[#616161]">{t("Dùng tài khoản được cấp để quản lý nội dung website.")}</p>
          </div>
          <Field label={t("Email")} htmlFor="login-email">
            <input
              id="login-email"
              type="email"
              required
              autoFocus
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field label={t("Mật khẩu")} htmlFor="login-password">
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={fieldClass}
            />
          </Field>
          {error && (
            <p role="alert" className="rounded-lg border border-[#c70a24]/30 bg-[#c70a24]/8 px-3.5 py-2.5 text-sm text-[#c70a24]">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className={adminButtonClass()}>
            {busy ? t("Đang đăng nhập…") : t("Đăng nhập")}
          </button>
        </form>
      </div>
    </div>
  );
}
