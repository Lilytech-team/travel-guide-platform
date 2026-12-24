"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { ChatPanel } from "./chat-panel";
import { format } from "@/lib/i18n/config";
import { useI18n } from "./i18n-provider";
import { useSiteBrand } from "./site-brand";

/** Nút linh vật ở góc phải, mở khung Chat AI. */
export function MascotButton() {
  const { t } = useI18n();
  const { chatLogo, brandName } = useSiteBrand();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      {/* Nút chat gọn kiểu thương hiệu du lịch; logo chat riêng (nếu tải lên) vẫn được dùng làm icon */}
      <button
        type="button"
        aria-label={format(t.common.assistant, { brand: brandName })}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="fixed right-4 bottom-[104px] z-40 flex h-14 items-center gap-3 rounded-full bg-dark pr-5 pl-2 text-white shadow-[0_12px_32px_color-mix(in_srgb,var(--site-dark)_30%,transparent)] transition-transform hover:-translate-y-0.5 max-md:size-14 max-md:justify-center max-md:p-0 md:bottom-6 lg:right-8 lg:bottom-8"
      >
        {chatLogo ? (
          <Image src={chatLogo} alt="" width={40} height={40} unoptimized className="size-10 rounded-full bg-white object-contain" />
        ) : (
          <span className="flex size-10 items-center justify-center rounded-full bg-accent text-dark">
            <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
              <path d="M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z" />
            </svg>
          </span>
        )}
        <span className="text-xs font-semibold tracking-[0.12em] uppercase max-md:hidden">
          {format(t.common.assistant, { brand: "" }).trim()}
        </span>
      </button>
      <ChatPanel open={open} onClose={close} />
    </>
  );
}
