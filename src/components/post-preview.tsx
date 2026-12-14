"use client";

import { useSyncExternalStore } from "react";
import { useI18n } from "@/components/i18n-provider";
import { PostArticle } from "@/components/post-article";
import { withHeadingIds } from "@/lib/posts/headings";
import { sanitizeRichText } from "@/lib/posts/html";
import { PREVIEW_STORAGE_KEY, type PostPreview } from "@/lib/posts/preview";

const read = () => {
  try {
    return localStorage.getItem(PREVIEW_STORAGE_KEY);
  } catch {
    return null;
  }
};

/** Bấm Xem trước lần nữa thì tab đang mở tự cập nhật theo nội dung mới. */
const subscribe = (onChange: () => void) => {
  const listener = (e: StorageEvent) => {
    if (e.key === PREVIEW_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
};

function parse(raw: string | null) {
  if (!raw) return null;
  try {
    const post = JSON.parse(raw) as PostPreview;
    // Thân bài chưa lưu nên chưa qua bộ lọc HTML của máy chủ
    const content = post.content.map((block) =>
      block.type === "text" ? { ...block, html: sanitizeRichText(block.html) } : block,
    );
    return { ...post, ...withHeadingIds(content) };
  } catch {
    return null;
  }
}

export function PostPreviewView() {
  const { locale, t } = useI18n();
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const post = parse(raw);

  if (!post) return <p className="mx-auto max-w-xl px-4 py-24 text-center text-ink/60">{t.blog.previewEmpty}</p>;

  return (
    <>
      <p className="sticky top-[69px] z-10 bg-[#fff8e1] px-4 py-2 text-center text-sm text-[#8a6d00] sm:top-[73px]">
        {t.blog.previewNotice}
      </p>
      <PostArticle post={post} locale={locale} reviewedBy={t.blog.reviewedBy} />
    </>
  );
}
