"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { ChatPanel } from "./chat-panel";
import { format } from "@/lib/i18n/config";
import { DEFAULT_LOGOS } from "@/lib/site/theme";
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
      <button
        type="button"
        aria-label={format(t.common.assistant, { brand: brandName })}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="fixed right-4 bottom-[104px] z-40 flex size-16 items-center justify-center rounded-full border border-white/80 bg-[linear-gradient(226deg,var(--color-primary-100),var(--color-primary-50))] shadow-[0_4.57px_6.86px_rgba(0,0,0,0.15)] transition-transform hover:scale-105 md:bottom-6 lg:right-8 lg:bottom-10"
      >
        <Image
          src={chatLogo || DEFAULT_LOGOS.chat}
          alt=""
          width={54}
          height={54}
          unoptimized={Boolean(chatLogo)}
          className="size-[54px] rounded-full object-contain"
        />
      </button>
      <ChatPanel open={open} onClose={close} />
    </>
  );
}
