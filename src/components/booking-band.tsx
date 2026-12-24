import Image from "next/image";
import Link from "next/link";
import { RichText } from "@/components/rich-text";
import { getI18n } from "@/lib/i18n/server";
import { getSiteContent } from "@/lib/site/store";
import { ChatButtons, type ChatLink } from "./chat-buttons";

const BAND_IMAGE = "/images/home/altai-valley.jpg";

/**
 * Dải kêu gọi đặt hướng dẫn viên trên nền ảnh, dùng ở trang chủ, chuyên mục, bài viết và hướng dẫn viên.
 * Ảnh nền, dòng chữ nhỏ và liên kết của nút đổi ở Admin → Trang chủ → Khu vực kêu gọi liên hệ.
 */
export async function BookingBand({
  title,
  text,
  button,
  chats,
}: {
  title: string;
  text: string;
  button: string;
  /** Có thì hiện nút WhatsApp / Telegram thay cho nút `button`. */
  chats?: ChatLink[];
}) {
  const { locale, href } = await getI18n();
  const { ctaImage, ctaEyebrow: eyebrow, ctaHref } = await getSiteContent("home", locale);
  const image = ctaImage || BAND_IMAGE;
  return (
    <section className="relative isolate overflow-hidden bg-dark text-white">
      <Image
        src={image}
        alt=""
        fill
        sizes="100vw"
        unoptimized={!image.startsWith("/images/")}
        className="-z-10 object-cover"
      />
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
        {chats?.length ? (
          <div className="flex flex-col gap-3 self-stretch sm:flex-row sm:flex-wrap">
            <ChatButtons links={chats} />
          </div>
        ) : (
          <Link
            href={href(ctaHref)}
            className="group flex items-center gap-3 bg-accent px-7 py-4 text-sm font-semibold tracking-[0.08em] text-dark uppercase transition-colors hover:bg-white"
          >
            {button}
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        )}
      </div>
    </section>
  );
}
