"use client";

import { useRef, useState } from "react";
import { isLink } from "@/lib/site/validate";
import { useAdminT } from "./admin-locale";
import { fieldClass } from "./admin-ui";

type LinkTextareaProps = Omit<React.ComponentProps<"textarea">, "value" | "onChange" | "id"> & {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
};

type Draft = { start: number; end: number; text: string; url: string };

/** Ô chữ nhiều dòng có nút chèn liên kết: bôi đen chữ, bấm nút, nhập địa chỉ; lưu dạng `[chữ](liên kết)`. */
export function LinkTextarea({ id, value, onValueChange, ...props }: LinkTextareaProps) {
  const t = useAdminT();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState<Draft | null>(null);

  const open = () => {
    const start = ref.current?.selectionStart ?? value.length;
    const end = ref.current?.selectionEnd ?? value.length;
    setDraft({ start, end, text: value.slice(start, end), url: "" });
  };
  const text = draft?.text.replace(/[[\]]/g, "").trim() ?? "";
  const url = draft?.url.trim() ?? "";
  const ready = Boolean(text) && isLink(url);
  const insert = () => {
    if (!draft || !ready) return;
    onValueChange(`${value.slice(0, draft.start)}[${text}](${url})${value.slice(draft.end)}`);
    setDraft(null);
    ref.current?.focus();
  };
  // Enter trong hai ô này chèn liên kết, không gửi cả form
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      insert();
    } else if (e.key === "Escape") setDraft(null);
  };

  return (
    <>
      <textarea
        {...props}
        ref={ref}
        id={id}
        value={value}
        onChange={(e) => {
          setDraft(null);
          onValueChange(e.target.value);
        }}
        rows={3}
        className={`${fieldClass} h-auto min-h-[104px] resize-y py-3.5`}
      />
      {draft ? (
        <div className="flex flex-col gap-2 rounded-lg bg-[#f7f7f7] p-3 sm:flex-row sm:items-center" onKeyDown={onKeyDown}>
          <input
            aria-label={t("Chữ hiển thị")}
            placeholder={t("Chữ hiển thị")}
            value={draft.text}
            autoFocus={!draft.text}
            onChange={(e) => setDraft({ ...draft, text: e.target.value })}
            className={`${fieldClass} h-10`}
          />
          <input
            aria-label={t("Địa chỉ liên kết")}
            placeholder="/blog, https://…"
            value={draft.url}
            autoFocus={Boolean(draft.text)}
            onChange={(e) => setDraft({ ...draft, url: e.target.value })}
            className={`${fieldClass} h-10`}
          />
          <div className="flex shrink-0 gap-3 text-sm font-medium">
            <button type="button" onClick={insert} disabled={!ready} className="text-[#005bd3] hover:underline disabled:opacity-40">
              {t("Chèn")}
            </button>
            <button type="button" onClick={() => setDraft(null)} className="text-[#616161] hover:underline">
              {t("Hủy")}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={open} className="self-start text-sm leading-5 font-medium text-[#005bd3] hover:underline">
          {t("Chèn liên kết")}
        </button>
      )}
    </>
  );
}
