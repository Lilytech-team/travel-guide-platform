"use client";

import { useState, type FormEvent } from "react";
import { format } from "@/lib/i18n/config";
import { useI18n } from "./i18n-provider";
import { useSiteBrand } from "./site-brand";

type Status = { kind: "idle" } | { kind: "busy" } | { kind: "done" } | { kind: "error"; message: string };

/** Ô "Đăng ký nhận tin" ở footer: lưu email vào `/admin/newsletter`. */
export function NewsletterForm() {
  const { t, locale } = useI18n();
  const { brandName } = useSiteBrand();
  const f = t.footer;
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status.kind === "busy") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    if (!data.get("consent")) return setStatus({ kind: "error", message: f.consentRequired });

    setStatus({ kind: "busy" });
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: String(data.get("email") ?? "").trim(), consent: true, locale }),
    }).catch(() => null);
    if (response?.ok) {
      form.reset();
      setStatus({ kind: "done" });
      return;
    }
    const message = response?.status === 429 ? f.subscribeLimit : f.subscribeError;
    setStatus({ kind: "error", message });
  }

  return (
    <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
      <div className="flex gap-2">
        <input
          type="email"
          name="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder={f.emailPlaceholder}
          aria-label={t.contact.email}
          onInput={() => status.kind !== "busy" && setStatus({ kind: "idle" })}
          className="h-11 min-w-0 flex-1 border-b border-white/30 bg-transparent px-0 text-sm text-white outline-none placeholder:text-white/40 focus:border-white"
        />
        <button
          type="submit"
          disabled={status.kind === "busy"}
          className="h-11 shrink-0 bg-accent px-4 text-xs font-semibold tracking-[0.1em] text-dark uppercase transition-colors hover:bg-white disabled:opacity-60"
        >
          {f.subscribe}
        </button>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-xs leading-[1.43] text-white/55">
        <input
          type="checkbox"
          name="consent"
          defaultChecked
          className="size-[18px] shrink-0 cursor-pointer accent-primary"
        />
        {format(f.consent, { brand: brandName })}
      </label>
      {status.kind === "done" && (
        <p role="status" className="text-xs leading-[1.43] text-accent">
          {f.subscribed}
        </p>
      )}
      {status.kind === "error" && (
        <p role="alert" className="text-xs leading-[1.43] text-red-300">
          {status.message}
        </p>
      )}
    </form>
  );
}
