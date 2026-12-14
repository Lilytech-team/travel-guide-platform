import Link from "next/link";

/** Dải kêu gọi đặt hướng dẫn viên, dùng ở trang chủ, chuyên mục và cuối bài viết. */
export function BookingBand({ title, text, button, href }: { title: string; text: string; button: string; href: string }) {
  return (
    <section className="bg-primary-900 text-white">
      <div className="mx-auto flex max-w-[1536px] flex-col items-start justify-between gap-6 px-4 py-14 md:flex-row md:items-center lg:px-[120px]">
        <div className="flex max-w-[760px] flex-col gap-2">
          <h2 className="text-2xl leading-[1.25] font-semibold md:text-[32px]">{title}</h2>
          <p className="text-base leading-[1.5] text-white/80 md:text-lg">{text}</p>
        </div>
        <Link
          href={href}
          className="shrink-0 rounded-xl bg-accent px-6 py-4 text-base leading-6 font-semibold text-ink transition-[filter] hover:brightness-95"
        >
          {button}
        </Link>
      </div>
    </section>
  );
}
