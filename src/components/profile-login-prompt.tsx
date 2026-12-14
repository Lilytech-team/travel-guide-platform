"use client";

import { useCallback, useState } from "react";
import { useI18n } from "./i18n-provider";
import { LoginModal } from "./login-modal";

/** Trang hồ sơ khi chưa đăng nhập. */
export function ProfileLoginPrompt() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <div className="mx-auto flex max-w-[680px] flex-col items-center gap-4 px-4 py-20 text-center">
      <h1 className="text-2xl leading-8 font-semibold text-ink/90">{t.profile.title}</h1>
      <p className="text-base leading-6 text-ink/60">{t.profile.loginPrompt}</p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-primary px-4 py-2.5 font-roboto text-sm leading-5 font-medium text-white transition-colors hover:bg-primary-700"
      >
        {t.common.login}
      </button>
      <LoginModal open={open} onClose={close} />
    </div>
  );
}
