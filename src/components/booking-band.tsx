import Image from "next/image";
import Link from "next/link";
import { RichText } from "@/components/rich-text";
import { getI18n } from "@/lib/i18n/server";
import { getSiteContent } from "@/lib/site/store";

/** Dải kêu gọi đặt hướng dẫn viên trên nền ảnh, dùng ở trang chủ, chuyên mục và cuối bài viết. Ảnh và link nút sửa trong quản trị. */
export async function BookingBand({
  eyebrow,
  title,
  text,
  button,
}: {
  eyebrow?: string;
  title: string;
  text: string;
  button: string;
}) {
  const { locale, href } = await getI18n();
  const [{ bandImage }, { ctaHref }] = await Promise.all([getSiteContent("general"), getSiteContent("home", locale)]);
  return (
    <section className="relative isolate overflow-hidden bg-dark text-white">
      {bandImage && (
        <Image
          src={bandImage}
          alt=""
          fill
          sizes="100vw"
          unoptimized={!bandImage.startsWith("/images/")}
          className="-z-10 object-cover"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,color-mix(in_srgb,var(--site-dark)_85%,transparent)_0%,color-mix(in_srgb,var(--site-dark)_55%,transparent)_60%,color-mix(in_srgb,var(--site-dark)_35%,transparent)_100%)]" />
      <div className="mx-auto flex max-w-[1320px] flex-col items-start gap-8 px-5 py-20 lg:px-10 lg:py-28">
        <div className="flex max-w-[680px] flex-col gap-4">
          {eyebrow && (
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.22em] text-white/75 uppercase">
              <span aria-hidden="true" className="h-px w-10 bg-accent" />
              {eyebrow}
            </p>
          )}
          <h2 className="font-display text-4xl leading-[1.12] font-medium md:text-5xl">{title}</h2>
          <p className="text-base leading-[1.7] text-white/80 md:text-lg">
            <RichText text={text} href={href} />
          </p>
        </div>
        <Link
          href={href(ctaHref)}
          className="group flex items-center gap-3 bg-accent px-7 py-4 text-sm font-semibold tracking-[0.08em] text-dark uppercase transition-colors hover:bg-white"
        >
          {button}
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </div>
    </section>
  );
}
