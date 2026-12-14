"use client";

import Image from "next/image";
import { useAdminT } from "./admin-locale";

/** Nhãn là khoá dịch, gọi `t(label)` khi hiển thị */
const TOOLBAR = [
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


type RichTextAreaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

/** Ô soạn nội dung dài kèm thanh định dạng; `className` đặt chiều cao ô nhập. */
export function RichTextArea({ className = "", ...props }: RichTextAreaProps) {
  const t = useAdminT();
  return (
    <div className="overflow-hidden rounded-lg border border-[#3c3c43]/35 focus-within:border-[#005bd3]">
      <div role="toolbar" aria-label={t("Định dạng văn bản")} className="flex flex-wrap items-center gap-6 bg-[#f1f1f1] p-4">
        {TOOLBAR.map((group, i) => (
          <div key={i} className={`flex items-center gap-6 ${i > 0 ? "border-l border-[#e3e3e3] pl-6" : ""}`}>
            {group.map((tool) => (
              <button
                key={tool.icon}
                type="button"
                aria-label={t(tool.label)}
                title={t(tool.label)}
                className="rounded transition-opacity hover:opacity-70"
              >
                <Image src={`/images/admin/${tool.icon}.svg`} alt="" width={24} height={24} />
              </button>
            ))}
          </div>
        ))}
      </div>
      <textarea
        className={`field-sizing-content block w-full resize-none border-t border-[#3c3c43]/35 bg-white px-4 py-2 text-base leading-6 text-[#303030] outline-none placeholder:text-[#616161] ${className}`}
        {...props}
      />
    </div>
  );
}
