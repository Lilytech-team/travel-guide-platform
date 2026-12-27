"use client";

import { useCallback, useState } from "react";
import { LoginModal } from "@/components/login-modal";
import { UserAvatar } from "@/components/user-avatar";
import { authClient } from "@/lib/auth/client";
import { format, LOCALE_TAG } from "@/lib/i18n/config";
import { MAX_COMMENT, type PublicComment } from "@/lib/comments/types";
import { useI18n } from "./i18n-provider";
import { useSiteBrand } from "./site-brand";

const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
};

/** Bình luận đã duyệt dưới bài viết, kèm ô viết bình luận cho người dùng đã đăng nhập. */
export function PostComments({ postSlug, comments }: { postSlug: string; comments: PublicComment[] }) {
  const { locale, t } = useI18n();
  const { timeZone } = useSiteBrand();
  const dateFormat = new Intl.DateTimeFormat(LOCALE_TAG[locale], { ...DATE_OPTIONS, timeZone });
  return (
    <section
      id="binh-luan"
      aria-labelledby="binh-luan-title"
      className="mx-auto grid max-w-[1320px] scroll-mt-24 grid-cols-1 px-4 pb-16 lg:grid-cols-12 lg:px-10"
    >
      <div className="flex min-w-0 flex-col gap-6 border-t border-line pt-8 lg:col-span-9 lg:mr-10 xl:col-span-8 xl:col-start-3">
        <h2 id="binh-luan-title" className="text-2xl leading-[1.4] font-semibold text-ink/87">
          {format(t.comments.heading, { count: comments.length })}
        </h2>
        <CommentBox postSlug={postSlug} />
        {comments.length > 0 ? (
          <ol className="flex flex-col">
            {comments.map((comment) => (
              <li key={comment.id} className="flex gap-3 border-b border-line py-4 last:border-b-0">
                <UserAvatar name={comment.author} image={comment.image} size={40} className="shrink-0" />
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="flex flex-wrap items-baseline gap-x-2 text-sm leading-[1.43]">
                    <span className="font-semibold text-ink/87">{comment.author}</span>
                    <time dateTime={comment.createdAt} className="text-xs text-ink/60">
                      {dateFormat.format(new Date(comment.createdAt))}
                    </time>
                  </p>
                  <p className="text-base leading-[1.5] break-words whitespace-pre-line text-ink/90">
                    {comment.content}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm leading-[1.57] text-ink/60">{t.comments.empty}</p>
        )}
      </div>
    </section>
  );
}

/** Chỉ người dùng đã đăng nhập (vai trò "user") mới bình luận được; bình luận chờ duyệt mới hiện. */
function CommentBox({ postSlug }: { postSlug: string }) {
  const { t, locale } = useI18n();
  const { data: session, isPending } = authClient.useSession();
  const [loginOpen, setLoginOpen] = useState(false);
  const closeLogin = useCallback(() => setLoginOpen(false), []);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  if (isPending) return <div className="h-[120px]" />;

  if (!session) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-[1.57] text-ink/60">{t.comments.loginPrompt}</p>
        <button
          type="button"
          onClick={() => setLoginOpen(true)}
          className="shrink-0 rounded-lg bg-primary px-4 py-2.5 font-roboto text-sm leading-5 font-medium text-white transition-colors hover:bg-primary-700"
        >
          {t.comments.loginButton}
        </button>
        <LoginModal open={loginOpen} onClose={closeLogin} />
      </div>
    );
  }

  if (session.user.role !== "user") {
    return <p className="text-sm leading-[1.57] text-ink/60">{t.comments.staffNotice}</p>;
  }

  if (sent) {
    return (
      <p role="status" className="rounded-2xl border border-line p-4 text-sm leading-[1.57] text-secondary">
        {t.comments.thanks}{" "}
        <button type="button" onClick={() => setSent(false)} className="text-primary hover:underline">
          {t.comments.writeAnother}
        </button>
      </p>
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const text = content.trim();
    if (!text) return setError(t.comments.required);
    setBusy(true);
    setError("");
    const response = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ post: postSlug, content: text, locale }),
    }).catch(() => null);
    const result = (await response?.json().catch(() => null)) as { error?: string } | null;
    setBusy(false);
    if (!response?.ok) return setError(result?.error ?? t.comments.sendFailed);
    setContent("");
    setSent(true);
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <UserAvatar name={session.user.name} image={session.user.image} size={40} className="shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <label htmlFor="comment-content" className="sr-only">
          {t.comments.label}
        </label>
        <textarea
          id="comment-content"
          rows={3}
          maxLength={MAX_COMMENT}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={t.comments.placeholder}
          className="resize-y rounded-lg border border-black/23 bg-surface px-3.5 py-2 text-base text-ink/90 outline-none placeholder:text-ink/38 focus:border-primary"
        />
        <div className="flex items-center justify-end gap-3">
          {error && (
            <p role="alert" className="mr-auto text-sm text-[#DC2626]">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-primary px-4 py-2.5 font-roboto text-sm leading-5 font-medium text-white transition-colors hover:bg-primary-700 disabled:opacity-60"
          >
            {busy ? t.common.sending : t.comments.submit}
          </button>
        </div>
      </div>
    </form>
  );
}
