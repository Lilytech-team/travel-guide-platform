"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PostVideo } from "@/components/post-article";
import type { PostContentBlock } from "@/lib/posts/types";
import { adminTranslator, type AdminT } from "@/lib/admin/i18n";
import { MAX_VIDEO_BYTES, VIDEO_TYPES, videoEmbedUrl } from "@/lib/posts/video";
import { useAdminT } from "./admin-locale";
import { AdminButton } from "./admin-header";
import { useModalExit } from "./use-modal-exit";
import { Field, fieldClass } from "./admin-ui";

type ModalShellProps = {
  title: string;
  onClose: () => void;
  onSubmit: () => void;
  submitLabel: string;
  submitDisabled?: boolean;
  error?: string;
  children: React.ReactNode;
};

/** Khung modal của trình soạn, cùng kiểu với modal chuyên mục. */
function ModalShell({ title, onClose, onSubmit, submitLabel, submitDisabled, error, children }: ModalShellProps) {
  const t = useAdminT();
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // Modal nằm ngoài form bài viết (portal) nhưng sự kiện React vẫn nổi lên form,
  const exitRef = useModalExit<HTMLDivElement>();
  // nên chặn submit lan ra để Enter trong modal không lưu cả bài
  return createPortal(
    <div ref={exitRef} className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto animate-fade-in bg-black/20 backdrop-blur-[5px] sm:bg-white/50 sm:px-4 sm:py-10 sm:pt-20">
      <form
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!submitDisabled) onSubmit();
        }}
        className="w-full max-w-[560px] rounded-t-2xl bg-white max-sm:mt-auto max-sm:animate-sheet-up sm:animate-pop-in sm:rounded-xl shadow-[0_7px_8px_-4px_rgba(0,0,0,0.2),0_12px_17px_2px_rgba(0,0,0,0.14),0_5px_22px_4px_rgba(0,0,0,0.12)]"
      >
        <div className="flex items-center justify-end gap-2 px-4 pt-4 pb-1 max-sm:flex-row-reverse sm:items-end sm:justify-between sm:gap-4 sm:px-6 sm:pt-6 sm:pb-4">
          <h2 className="text-xl leading-8 font-semibold text-[#303030] sm:text-2xl">{title}</h2>
          <button
            type="button"
            aria-label={t("Đóng")}
            onClick={onClose}
            className="shrink-0 rounded-lg transition-opacity hover:opacity-70"
          >
            <Image src="/images/admin/close.svg" alt="" width={24} height={24} />
          </button>
        </div>
        <div className="flex flex-col gap-6 px-4 pt-4 pb-6 sm:px-6">
          {children}
          {error && (
            <p role="alert" className="font-roboto text-sm leading-5 text-[#c70a24]">
              {error}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-[#e3e3e3] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 max-sm:[&>*]:flex-1 max-sm:[&>button]:h-11 max-sm:[&>div]:flex-col-reverse max-sm:[&>div]:items-stretch max-sm:[&>div>*]:h-11">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg px-3 font-roboto text-sm leading-5 text-[#303030] transition-colors hover:bg-[#f1f1f1] max-sm:hidden"
          >
            {t("Hủy bỏ")}
          </button>
          <AdminButton type="submit" disabled={submitDisabled}>
            {submitLabel}
          </AdminButton>
        </div>
      </form>
    </div>,
    document.body,
  );
}

/** Thêm https:// khi người dùng dán "example.com"; giữ nguyên link nội bộ, mailto, tel. */
function normalizeHref(input: string) {
  const url = input.trim();
  if (!url || /^(https?:|mailto:|tel:|\/|#)/i.test(url)) return url;
  return `https://${url}`;
}

type LinkModalProps = {
  /** Chữ đang bôi đen trong bài */
  initialText: string;
  /** Link cũ khi đang sửa một liên kết có sẵn */
  initialUrl: string;
  onClose: () => void;
  onSubmit: (text: string, url: string) => void;
};

export function LinkModal({ initialText, initialUrl, onClose, onSubmit }: LinkModalProps) {
  const t = useAdminT();
  const [text, setText] = useState(initialText);
  const [url, setUrl] = useState(initialUrl);
  const href = normalizeHref(url);
  const valid = /^(https?:\/\/[^\s/]+\.[^\s]+|mailto:\S+|tel:\S+|\/\S*|#\S*)$/i.test(href);

  return (
    <ModalShell
      title={initialUrl ? t("Sửa liên kết") : t("Chèn liên kết")}
      onClose={onClose}
      onSubmit={() => onSubmit(text.trim() || href, href)}
      submitLabel={initialUrl ? t("Lưu liên kết") : t("Chèn liên kết")}
      submitDisabled={!valid}
      error={url.trim() && !valid ? t("Địa chỉ liên kết chưa hợp lệ.") : ""}
    >
      <Field label={t("Văn bản hiển thị")} htmlFor="editor-link-text" hint={t("Bỏ trống thì hiện chính địa chỉ liên kết.")}>
        <input
          id="editor-link-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("VD: kinh nghiệm đi hồ Baikal")}
          className={fieldClass}
        />
      </Field>
      <Field
        label={t("Địa chỉ liên kết")}
        htmlFor="editor-link-url"
        required
        hint={t("Link bài trong site nên dùng dạng /blog/post-name. Link ra ngoài sẽ mở ở tab mới.")}
      >
        <input
          id="editor-link-url"
          autoFocus
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={t("https://… hoặc /blog/…")}
          className={fieldClass}
        />
      </Field>
    </ModalShell>
  );
}

const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";
const VIDEO_ACCEPT = Object.keys(VIDEO_TYPES).join(",");

/** Tải một file lên; nginx trả trang HTML khi file quá lớn nên phải tự đoán lỗi. */
/** Tải một ảnh/video lên; trả về địa chỉ đã lưu, lỗi thì ném Error có thông báo (dịch bằng `t`). */
export async function uploadMedia(file: File, t: AdminT = adminTranslator("en")): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/admin/upload", { method: "POST", body }).catch(() => null);
  const result = await response?.json().catch(() => null);
  if (response?.ok && typeof result?.url === "string") return result.url;
  if (typeof result?.error === "string") throw new Error(result.error);
  if (response?.status === 413) throw new Error(t("File quá lớn."));
  throw new Error(t("Không tải được file lên. Vui lòng thử lại."));
}

type DropZoneProps = {
  kind: "image" | "video";
  value: string | null;
  uploading: boolean;
  onPick: (file: File) => void;
  onClear: () => void;
};

export function DropZone({ kind, value, uploading, onPick, onClear }: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const t = useAdminT();
  const image = kind === "image";

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) onPick(file);
      }}
      className={`flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-[#303030] p-6 text-center transition-colors ${
        dragging ? "bg-[#f1f1f1]" : ""
      }`}
    >
      {value ? (
        <div className="relative w-full">
          {kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element -- ảnh vừa tải lên, chỉ xem trước
            <img src={value} alt="" className="mx-auto max-h-[240px] rounded-lg object-contain" />
          ) : (
            <PostVideo src={value} title={t("Video vừa tải lên")} />
          )}
          <button
            type="button"
            aria-label={image ? t("Bỏ ảnh") : t("Bỏ video")}
            onClick={onClear}
            className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-black/75"
          >
            <Image src="/images/admin/x.svg" alt="" width={12} height={12} />
          </button>
        </div>
      ) : (
        <>
          <p className="text-sm leading-5 text-[#303030]">
            {image ? t("Kéo và thả file ảnh vào đây") : t("Kéo và thả file video vào đây")}
          </p>
          <p className="text-sm leading-5 text-[#616161]">{t("hoặc")}</p>
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="flex items-center gap-2 rounded-lg border border-[#e3e3e3] bg-white px-2.5 py-1.5 font-roboto text-sm leading-5 font-medium text-[#303030] transition-colors hover:bg-[#f1f1f1] disabled:opacity-50"
          >
            <Image src="/images/admin/plus-dark.svg" alt="" width={20} height={20} />
            {uploading ? t("Đang tải lên…") : t("Chọn file từ máy")}
          </button>
          <p className="text-xs leading-[17px] text-[#616161]">
            {image
              ? t("JPG, PNG, WebP, AVIF, GIF; tối đa 5MB")
              : t("MP4 hoặc WebM; tối đa {mb}MB", { mb: MAX_VIDEO_BYTES / 1024 / 1024 })}
          </p>
        </>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={kind === "image" ? IMAGE_ACCEPT : VIDEO_ACCEPT}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onPick(file);
        }}
      />
    </div>
  );
}

type MediaModalProps = {
  kind: "image" | "video";
  onClose: () => void;
  onInsert: (block: PostContentBlock) => void;
  /** Báo form đang tải file để chặn lưu bài giữa chừng */
  onUploading: (uploading: boolean) => void;
};

/** Chèn ảnh (tải lên) hoặc video (tải lên hay dán link YouTube/Vimeo) vào bài. */
export function MediaModal({ kind, onClose, onInsert, onUploading }: MediaModalProps) {
  const t = useAdminT();
  const [source, setSource] = useState<"upload" | "link">("upload");
  const [src, setSrc] = useState<string | null>(null);
  const [link, setLink] = useState("");
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const image = kind === "image";
  const embed = link.trim() ? videoEmbedUrl(link) : null;
  const finalSrc = source === "link" ? embed : src;

  const pick = async (file: File) => {
    const accepted = image ? file.type.startsWith("image/") : file.type in VIDEO_TYPES;
    if (!accepted) {
      setError(image ? t("File này không phải ảnh.") : t("Chỉ nhận video MP4 hoặc WebM."));
      return;
    }
    if (!image && file.size > MAX_VIDEO_BYTES) {
      setError(t("Video quá lớn (tối đa {mb}MB).", { mb: MAX_VIDEO_BYTES / 1024 / 1024 }));
      return;
    }
    setUploading(true);
    onUploading(true);
    setError("");
    try {
      setSrc(await uploadMedia(file, t));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Không tải được file lên."));
    } finally {
      setUploading(false);
      onUploading(false);
    }
  };

  const insert = () => {
    if (!finalSrc) return;
    onInsert(
      image
        ? { type: "image", src: finalSrc, alt: alt.trim(), caption: caption.trim(), prompt: "" }
        : { type: "video", src: finalSrc, caption: caption.trim() },
    );
  };

  const tabClass = (active: boolean) =>
    `h-9 flex-1 rounded-lg text-sm leading-5 font-medium transition-colors ${
      active ? "bg-white text-[#303030] shadow-sm" : "text-[#616161] hover:text-[#303030]"
    }`;

  return (
    <ModalShell
      title={image ? t("Chèn ảnh") : t("Chèn video")}
      onClose={onClose}
      onSubmit={insert}
      submitLabel={image ? t("Chèn ảnh") : t("Chèn video")}
      submitDisabled={!finalSrc || uploading}
      error={error || (source === "link" && link.trim() && !embed ? t("Chưa nhận ra link YouTube hoặc Vimeo.") : "")}
    >
      {!image && (
        <div role="tablist" className="flex gap-1 rounded-lg bg-[#f1f1f1] p-1">
          <button
            type="button"
            role="tab"
            aria-selected={source === "upload"}
            onClick={() => setSource("upload")}
            className={tabClass(source === "upload")}
          >
            {t("Tải video lên")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={source === "link"}
            onClick={() => setSource("link")}
            className={tabClass(source === "link")}
          >
            {t("Link YouTube / Vimeo")}
          </button>
        </div>
      )}

      {source === "upload" ? (
        <DropZone kind={kind} value={src} uploading={uploading} onPick={pick} onClear={() => setSrc(null)} />
      ) : (
        <Field label={t("Link video")} htmlFor="editor-video-link">
          <input
            id="editor-video-link"
            autoFocus
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=…"
            className={fieldClass}
          />
          {embed && <PostVideo src={embed} title={t("Xem trước video")} />}
        </Field>
      )}

      {image && (
        <Field label={t("Mô tả ảnh (alt, cho SEO)")} htmlFor="editor-media-alt">
          <input
            id="editor-media-alt"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder={t("Điền mô tả cho ảnh")}
            className={fieldClass}
          />
        </Field>
      )}
      <Field label={t("Chú thích")} htmlFor="editor-media-caption" hint={t("Hiện bên dưới ảnh/video, có thể bỏ trống.")}>
        <input
          id="editor-media-caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder={t("Điền chú thích")}
          className={fieldClass}
        />
      </Field>
    </ModalShell>
  );
}
