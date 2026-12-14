"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { PostVideo } from "@/components/post-article";
import type { PostContentBlock } from "@/lib/posts/types";
import { AdminButton } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { LinkModal, MediaModal } from "./editor-modals";

export type EditorBlock = PostContentBlock & { key: number };

let nextKey = 0;

/** Gắn khoá cho từng khối để React giữ nguyên ô đang soạn khi thêm, xoá ảnh */
export const withKeys = (blocks: PostContentBlock[]): EditorBlock[] =>
  blocks.map((block) => ({ ...block, key: ++nextKey }));

/** Bỏ khoá trước khi lưu lên máy chủ */
export const withoutKeys = (blocks: EditorBlock[]): PostContentBlock[] =>
  blocks.map((block) => {
    const copy: Partial<EditorBlock> = { ...block };
    delete copy.key;
    return copy as PostContentBlock;
  });

/** Nhãn là khoá dịch, gọi `t(label)` khi hiển thị */
const TOOL_GROUPS = [
  [
    { icon: "fmt-bold", label: "In đậm" },
    { icon: "fmt-italic", label: "In nghiêng" },
    { icon: "fmt-underline", label: "Gạch chân" },
    { icon: "fmt-link", label: "Chèn liên kết" },
    { icon: "fmt-image", label: "Chèn ảnh" },
    { icon: "fmt-video", label: "Chèn video" },
  ],
  [
    { icon: "fmt-ordered-list", label: "Danh sách số" },
    { icon: "fmt-bullet-list", label: "Danh sách chấm" },
    { icon: "fmt-quote", label: "Trích dẫn" },
  ],
];

const subFieldClass =
  "w-full resize-none rounded-xl border border-black/23 bg-white px-3.5 py-2 text-base leading-6 text-black/90 outline-none transition-colors placeholder:text-black/60 hover:border-black/60 focus:border-[#2563eb]";

/** Định dạng hiển thị của HTML trong ô soạn, gần với trang bài viết */
const contentClass =
  "min-h-6 text-base leading-6 text-black/90 outline-none [&_a]:text-[#2563eb] [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-black/12 [&_blockquote]:pl-4 [&_blockquote]:italic [&_h2]:mt-6 [&_h2]:font-bold [&_h3]:mt-6 [&_h3]:font-bold [&_ol]:mt-3 [&_ol]:list-decimal [&_p]:mt-3 [&_ul]:mt-3 [&_blockquote]:mt-3 [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&>:first-child]:mt-0 empty:before:text-black/60 empty:before:content-[attr(data-placeholder)]";

type TextBlockProps = {
  initialHtml: string;
  label: string;
  placeholder?: string;
  onFocus: () => void;
  onChange: (html: string) => void;
};

/**
 * Đoạn soạn thảo tự quản lý DOM: chỉ lấy HTML ban đầu một lần, nếu render lại
 * từ state thì con trỏ sẽ nhảy về đầu đoạn mỗi lần gõ.
 */
function TextBlock({ initialHtml, label, placeholder, onFocus, onChange }: TextBlockProps) {
  const [html] = useState(initialHtml);
  return (
    <div
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-multiline="true"
      aria-label={label}
      data-placeholder={placeholder}
      onFocus={onFocus}
      onInput={(e) => onChange(e.currentTarget.innerHTML)}
      dangerouslySetInnerHTML={{ __html: html }}
      className={contentClass}
    />
  );
}

type PostEditorProps = {
  blocks: EditorBlock[];
  onChange: (blocks: EditorBlock[]) => void;
  onUploading: (uploading: boolean) => void;
  /** Bấm Tạo lại ảnh: form vẽ lại ảnh của khối `key` theo `prompt`; bỏ trống thì ẩn ô prompt và nút */
  onRegenerate?: (key: number, prompt: string) => void;
  /** Khoá của khối ảnh đang được vẽ lại */
  regenerating?: number | null;
  /** Tên ô soạn cho trình đọc màn hình */
  label?: string;
  placeholder?: string;
};

type Modal =
  | { kind: "link"; text: string; url: string }
  | { kind: "image" }
  | { kind: "video" };

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Ô soạn thân bài: các đoạn HTML xen kẽ ảnh minh hoạ và video; chèn link, ảnh, video qua modal. */
export function PostEditor({
  blocks,
  onChange,
  onUploading,
  onRegenerate,
  regenerating = null,
  label,
  placeholder,
}: PostEditorProps) {
  const t = useAdminT();
  const rootRef = useRef<HTMLDivElement>(null);
  const focusedKey = useRef<number | null>(null);
  /** Vùng chọn lúc mở modal; mở modal làm ô soạn mất con trỏ */
  const savedRange = useRef<Range | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [modal, setModal] = useState<Modal | null>(null);

  const update = (key: number, patch: Partial<PostContentBlock>) =>
    onChange(blocks.map((block) => (block.key === key ? ({ ...block, ...patch } as EditorBlock) : block)));

  /** Lệnh định dạng cần con trỏ nằm trong một đoạn; chưa có thì đặt vào đoạn cuối */
  const exec = (command: string, value?: string) => {
    const active = document.activeElement;
    if (!(active instanceof HTMLElement) || !active.isContentEditable || !rootRef.current?.contains(active)) {
      const editables = rootRef.current?.querySelectorAll<HTMLElement>("[contenteditable]");
      editables?.[editables.length - 1]?.focus();
    }
    document.execCommand(command, false, value);
  };

  const saveSelection = () => {
    const selection = window.getSelection();
    const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
    savedRange.current = range && rootRef.current?.contains(range.commonAncestorContainer) ? range.cloneRange() : null;
    return savedRange.current;
  };

  /** Đưa con trỏ về chỗ cũ trước khi chạy lệnh; không có thì exec tự chọn đoạn cuối */
  const restoreSelection = () => {
    const range = savedRange.current;
    const node = range?.startContainer;
    const editable = (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>("[contenteditable]");
    if (!range || !editable || !rootRef.current?.contains(editable)) return;
    editable.focus();
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  };

  const openLink = () => {
    const range = saveSelection();
    const node = range?.startContainer;
    const anchor = (node instanceof Element ? node : node?.parentElement)?.closest("a");
    // Con trỏ nằm trong link có sẵn thì sửa cả link đó
    if (anchor && range) {
      range.selectNodeContents(anchor);
      savedRange.current = range;
    }
    setModal({ kind: "link", text: range?.toString() ?? "", url: anchor?.getAttribute("href") ?? "" });
  };

  const insertLink = (text: string, url: string) => {
    const original = modal?.kind === "link" ? modal.text : "";
    setModal(null);
    restoreSelection();
    // Giữ nguyên chữ (và định dạng) đã bôi đen nếu không đổi văn bản hiển thị
    if (original && text === original) exec("createLink", url);
    else exec("insertHTML", `<a href="${escapeHtml(url)}">${escapeHtml(text)}</a>`);
  };

  /** Chèn ảnh/video ngay sau đoạn đang soạn, chưa soạn đoạn nào thì thêm vào cuối bài */
  const insertBlock = (block: PostContentBlock) => {
    setModal(null);
    const [media] = withKeys([block]);
    const at = blocks.findIndex((item) => item.key === focusedKey.current);
    const index = at === -1 ? blocks.length : at + 1;
    onChange([...blocks.slice(0, index), media, ...withKeys([{ type: "text", html: "" }]), ...blocks.slice(index)]);
    if (block.type === "image") setSelected(media.key);
  };

  const runTool = (icon: string) => {
    if (icon === "fmt-bold") exec("bold");
    else if (icon === "fmt-italic") exec("italic");
    else if (icon === "fmt-underline") exec("underline");
    else if (icon === "fmt-link") openLink();
    else if (icon === "fmt-image") setModal({ kind: "image" });
    else if (icon === "fmt-video") setModal({ kind: "video" });
    else if (icon === "fmt-ordered-list") exec("insertOrderedList");
    else if (icon === "fmt-bullet-list") exec("insertUnorderedList");
    else if (icon === "fmt-quote") exec("formatBlock", "blockquote");
  };

  return (
    <div ref={rootRef} className="overflow-hidden rounded-xl border border-[#3c3c43]/35 focus-within:border-[#2563eb]">
      <div
        role="toolbar"
        aria-label={t("Định dạng văn bản")}
        className="flex flex-wrap items-center gap-6 border-b border-[#3c3c43]/35 bg-[#eff6ff] p-4"
      >
        {TOOL_GROUPS.map((group, i) => (
          <div key={i} className={`flex items-center gap-6 ${i > 0 ? "border-l border-black/12 pl-6" : ""}`}>
            {group.map((tool) => (
              <button
                key={tool.icon}
                type="button"
                aria-label={t(tool.label)}
                title={t(tool.label)}
                // Giữ vùng chọn trong ô soạn khi bấm nút
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => runTool(tool.icon)}
                className="rounded transition-opacity hover:opacity-70 disabled:opacity-40"
              >
                <Image src={`/images/admin/${tool.icon}.svg`} alt="" width={24} height={24} />
              </button>
            ))}
          </div>
        ))}
      </div>

      {modal?.kind === "link" && (
        <LinkModal initialText={modal.text} initialUrl={modal.url} onClose={() => setModal(null)} onSubmit={insertLink} />
      )}
      {(modal?.kind === "image" || modal?.kind === "video") && (
        <MediaModal kind={modal.kind} onClose={() => setModal(null)} onInsert={insertBlock} onUploading={onUploading} />
      )}

      <div className="flex min-h-[392px] flex-col gap-4 bg-white p-4">
        {blocks.map((block, i) =>
          block.type === "text" ? (
            <TextBlock
              key={block.key}
              initialHtml={block.html}
              label={label ?? t("Nội dung bài viết")}
              placeholder={blocks.length === 1 ? placeholder : undefined}
              onFocus={() => {
                focusedKey.current = block.key;
                setSelected(null);
              }}
              onChange={(html) => update(block.key, { html })}
            />
          ) : block.type === "video" ? (
            <figure key={block.key} className="flex flex-col gap-3">
              <PostVideo src={block.src} title={block.caption} />
              <div className="flex items-center gap-2">
                <input
                  aria-label={t("Chú thích video")}
                  value={block.caption}
                  onChange={(e) => update(block.key, { caption: e.target.value })}
                  placeholder={t("Thêm chú thích video")}
                  className="min-w-0 flex-1 bg-transparent text-center text-xs leading-[17px] text-black/60 outline-none placeholder:text-black/38"
                />
                <button
                  type="button"
                  onClick={() => onChange(blocks.filter((item) => item.key !== block.key))}
                  className="h-8 shrink-0 rounded-lg px-3 text-xs leading-5 text-[#c01a25] transition-colors hover:bg-[#c01a25]/8"
                >
                  {t("Xóa video")}
                </button>
              </div>
            </figure>
          ) : (
            <figure key={block.key} className="flex flex-col gap-3">
              <button
                type="button"
                aria-label={t("Ảnh minh hoạ {n}", { n: i + 1 })}
                aria-pressed={selected === block.key}
                onClick={() => setSelected(selected === block.key ? null : block.key)}
                className={`overflow-hidden rounded-2xl transition-shadow ${
                  selected === block.key ? "border border-[#2563eb] shadow-[0_0_0_5px_rgba(37,99,235,0.2)]" : ""
                }`}
              >
                <Image
                  src={block.src}
                  alt={block.alt}
                  width={1200}
                  height={800}
                  unoptimized
                  className="aspect-[3/2] w-full object-cover"
                />
              </button>
              <input
                aria-label={t("Chú thích ảnh")}
                value={block.caption}
                onChange={(e) => update(block.key, { caption: e.target.value })}
                placeholder={t("Thêm chú thích ảnh")}
                className="w-full bg-transparent text-center text-xs leading-[17px] text-black/60 outline-none placeholder:text-black/38"
              />
              {selected === block.key && (
                <div className="flex flex-col gap-4 rounded-2xl border border-black/12 p-4">
                  {onRegenerate && (
                    <label className="flex flex-col gap-2">
                      <span className="text-sm leading-[22px] font-bold text-black/90">{t("Prompt tạo ảnh")}</span>
                      <textarea
                        value={block.prompt}
                        onChange={(e) => update(block.key, { prompt: e.target.value })}
                        placeholder={t("Điền mô tả cho ảnh")}
                        rows={5}
                        className={subFieldClass}
                      />
                    </label>
                  )}
                  <label className="flex flex-col gap-2">
                    <span className="text-sm leading-[22px] font-bold text-black/90">{t("Mô tả ảnh (Alt, SEO)")}</span>
                    <textarea
                      value={block.alt}
                      onChange={(e) => update(block.key, { alt: e.target.value })}
                      placeholder={t("Điền mô tả cho ảnh")}
                      rows={2}
                      className={subFieldClass}
                    />
                  </label>
                  <div className="flex justify-end gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        onChange(blocks.filter((item) => item.key !== block.key));
                        setSelected(null);
                      }}
                      className="h-10 rounded-xl px-4 text-sm leading-5 text-[#c01a25] transition-colors hover:bg-[#c01a25]/8"
                    >
                      {t("Xóa ảnh")}
                    </button>
                    {onRegenerate && (
                      <AdminButton
                        disabled={!block.prompt.trim() || regenerating !== null}
                        onClick={() => onRegenerate(block.key, block.prompt.trim())}
                      >
                        {regenerating === block.key ? t("Đang tạo ảnh… (khoảng 15 giây)") : t("Tạo lại ảnh")}
                      </AdminButton>
                    )}
                  </div>
                </div>
              )}
            </figure>
          ),
        )}
      </div>
    </div>
  );
}
