"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { COUNTRIES } from "@/data/countries";
import { authClient } from "@/lib/auth/client";
import { useI18n } from "./i18n-provider";
import { useSiteBrand } from "./site-brand";
import { Select } from "./ui/select";

type Tab = "login" | "register";
type Dictionary = ReturnType<typeof useI18n>["t"];

/** Better Auth trả mã lỗi tiếng Anh; đổi thành câu theo ngôn ngữ đang xem. */
function authError(t: Dictionary, code: string | undefined, fallback: string) {
  const errors = t.login.errors;
  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
    case "INVALID_PASSWORD":
      return errors.invalidCredentials;
    case "INVALID_EMAIL":
      return errors.invalidEmail;
    case "BANNED_USER":
      return errors.banned;
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return errors.exists;
    case "PASSWORD_TOO_SHORT":
      return t.login.passwordShort;
    case "PASSWORD_TOO_LONG":
      return errors.passwordLong;
    case "TOO_MANY_REQUESTS":
      return errors.tooMany;
    default:
      return fallback;
  }
}

/** Ảnh mặc định; đổi ở Admin → Cài đặt chung → Ảnh popup đăng nhập. */
const LOGIN_IMAGE = "/images/home/hero-baikal.jpg";

type LoginModalProps = {
  open: boolean;
  onClose: () => void;
};

export function LoginModal({ open, onClose }: LoginModalProps) {
  const router = useRouter();
  const { t, href } = useI18n();
  const { brandName, loginImage } = useSiteBrand();
  const [tab, setTab] = useState<Tab>("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [forgot, setForgot] = useState(false);

  function switchTab(next: Tab) {
    setTab(next);
    setError("");
    setForgot(false);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    const field = (key: string) => String(data.get(key) ?? "").trim();
    const email = field("email");
    const password = String(data.get("password") ?? "");

    let result;
    if (tab === "login") {
      setBusy(true);
      result = await authClient.signIn.email({ email, password });
    } else {
      const name = field("name");
      const country = field("country");
      if (!name) return setError(t.common.nameRequired);
      if (!country) return setError(t.common.countryRequired);
      if (password.length < 8) return setError(t.login.passwordShort);
      setBusy(true);
      result = await authClient.signUp.email({ name, email, password, country });
    }
    setBusy(false);
    if (result.error) {
      return setError(
        authError(t, result.error.code, tab === "login" ? t.login.errors.loginFailed : t.login.errors.registerFailed),
      );
    }
    setError("");
    onClose();
    // Phần hiển thị từ server (vd. trang hồ sơ) đọc lại phiên mới
    router.refresh();
  }

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  // Render vào body: header dùng backdrop-filter nên sẽ giam phần tử fixed bên trong nó
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-modal-title"
        className="relative flex max-h-full w-full max-w-[960px] pr-10"
      >
        <div className="grid w-full overflow-hidden rounded-xl rounded-tr-none bg-surface md:h-[640px] md:grid-cols-2">
          <div className="relative hidden flex-col px-10 py-[38px] md:flex">
            <Image
              src={loginImage || LOGIN_IMAGE}
              alt=""
              fill
              sizes="480px"
              unoptimized={Boolean(loginImage) && !loginImage.startsWith("/images/")}
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,#fff_25%,rgba(255,255,255,0)_45%)]" />
            <h2
              id="login-modal-title"
              className="relative text-center text-[40px] leading-[1.24] font-medium text-ink/90"
            >
              {t.login.welcome} <strong className="font-bold text-primary">{brandName}</strong>
            </h2>
          </div>

          {/* my-auto thay cho justify-center để form dài (đăng ký) vẫn cuộn được từ đầu */}
          <div className="flex flex-col overflow-y-auto p-6 sm:p-10">
            <div className="my-auto flex flex-col gap-10">
              <div className="flex h-[46px] shrink-0 rounded-xl border border-black/5 bg-ink/4 p-1">
                {(
                  [
                    ["login", t.common.login],
                    ["register", t.common.register],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => switchTab(value)}
                    className={`flex-1 rounded-lg text-sm font-medium transition-colors ${
                      tab === value
                        ? "bg-primary text-white shadow-[0_1px_2px_rgba(0,0,0,0.1)]"
                        : "text-ink/60 hover:text-ink/90"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {tab === "login" ? (
                <form className="flex flex-col gap-6" onSubmit={submit}>
                  <Field label={t.contact.email} name="email" type="email" autoComplete="email" />
                  <Field label={t.common.password} name="password" type="password" autoComplete="current-password" />
                  <FormError message={error} />
                  <div className="flex flex-col gap-4">
                    <SubmitButton busy={busy}>{t.common.login}</SubmitButton>
                    <button
                      type="button"
                      aria-expanded={forgot}
                      onClick={() => setForgot((v) => !v)}
                      className="self-center text-base leading-6 font-medium text-primary hover:underline"
                    >
                      {t.login.forgot}
                    </button>
                    {forgot && (
                      <p className="text-center text-sm leading-5 text-ink/60">
                        {t.login.forgotBefore}{" "}
                        <Link href={href("/contact")} onClick={onClose} className="text-primary hover:underline">
                          {t.login.forgotLink}
                        </Link>{" "}
                        {t.login.forgotAfter}
                      </p>
                    )}
                  </div>
                </form>
              ) : (
                <form className="flex flex-col gap-6" onSubmit={submit}>
                  <Field label={t.common.fullName} name="name" type="text" autoComplete="name" maxLength={80} />
                  <Field label={t.contact.email} name="email" type="email" autoComplete="email" />
                  <Field
                    label={t.common.password}
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                  />
                  <label className="flex flex-col gap-1">
                    <span className="text-base leading-6 text-ink">{t.common.country}</span>
                    <Select
                      name="country"
                      required
                      placeholder={t.common.chooseCountry}
                      options={COUNTRIES.map((country) => ({ value: country, label: country }))}
                    />
                  </label>
                  <FormError message={error} />
                  <SubmitButton busy={busy}>{t.common.register}</SubmitButton>
                </form>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-label={t.common.close}
          onClick={onClose}
          className="absolute top-0 right-0 rounded-r-xl bg-neutral-200 p-2 transition-colors hover:bg-neutral-300"
        >
          <Image src="/images/icon-x.svg" alt="" width={24} height={24} />
        </button>
      </div>
    </div>,
    document.body,
  );
}

function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="-mt-2 text-sm leading-5 text-[#DC2626]">
      {message}
    </p>
  );
}

function SubmitButton({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <button
      type="submit"
      disabled={busy}
      className="rounded-xl bg-primary px-6 py-4 font-roboto text-base leading-6 font-medium text-white transition-colors hover:bg-primary-700 disabled:opacity-60"
    >
      {busy ? t.common.processing : children}
    </button>
  );
}

type FieldProps = {
  label: string;
  name: string;
  type: string;
  autoComplete?: string;
  minLength?: number;
  maxLength?: number;
};

function Field({ label, name, type, autoComplete, minLength, maxLength }: FieldProps) {
  const { t } = useI18n();
  return (
    <label className="flex flex-col gap-1">
      <span className="text-base leading-6 text-ink">{label}</span>
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        minLength={minLength}
        maxLength={maxLength}
        required
        placeholder={t.common.fillIn}
        className="rounded-xl border border-black/23 px-3.5 py-4 font-roboto text-base leading-6 text-ink/90 outline-none placeholder:text-ink/60 focus:border-primary"
      />
    </label>
  );
}
