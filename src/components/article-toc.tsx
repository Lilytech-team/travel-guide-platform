"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useI18n } from "./i18n-provider";

type TocItem = { id: string; title: string };

export function ArticleToc({ items }: { items: TocItem[] }) {
  const { t } = useI18n();
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    // Mục đang đọc = tiêu đề cuối cùng đã cuộn qua mép trên (dưới header)
    const update = () => {
      const passed = headings.filter((el) => el.getBoundingClientRect().top <= 120);
      setActive((passed.at(-1) ?? headings[0])?.id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [items]);

  return (
    <nav aria-label={t.blog.toc} className="flex flex-col rounded-xl border border-line bg-surface p-4">
      <p className="flex items-center gap-3 py-2 text-xs leading-[1.6] font-medium text-ink/38 uppercase">
        <Image src="/images/blog/icon-book.svg" alt="" width={20} height={20} />
        {t.blog.toc}
      </p>
      <ol className="flex flex-col gap-3 border-l border-line">
        {items.map((item) => {
          const current = item.id === active;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={current ? "location" : undefined}
                className={`-ml-px block border-l py-0.5 pl-3 text-xs leading-[1.5] font-medium transition-colors ${
                  current ? "border-black/87 text-ink/87" : "border-transparent text-ink/60 hover:text-ink/87"
                }`}
              >
                {item.title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
