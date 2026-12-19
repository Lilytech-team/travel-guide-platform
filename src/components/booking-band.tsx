import Image from "next/image";
import Link from "next/link";
import { getSiteContent } from "@/lib/site/store";

const BAND_IMAGE = "/images/home/altai-valley.jpg";

/**
 * Dải kêu gọi đặt hướng dẫn viên trên nền ảnh, dùng ở trang chủ, chuyên mục, bài viết và hướng dẫn viên.
 * Ảnh nền đổi ở Admin → Trang chủ → Khu vực kêu gọi liên hệ.
 */
export async function BookingBand({
  eyebrow,
  title,
  text,
  button,
  href,
}: {
  eyebrow?: string;
  title: string;
  text: string;
  button: string;
  href: string;
}) {
  const { ctaImage } = await getSiteContent("home");
  const image = ctaImage || BAND_IMAGE;
  return (
    <section className="relative isolate overflow-hidden bg-[#0b1722] text-white">
      <Image
        src={image}
        alt=""
        fill
        sizes="100vw"
        unoptimized={!image.startsWith("/images/")}
        className="-z-10 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(8,16,24,0.85)_0%,rgba(8,16,24,0.55)_60%,rgba(8,16,24,0.35)_100%)]" />
      <div className="mx-auto flex max-w-[1320px] flex-col items-start gap-8 px-5 py-20 lg:px-10 lg:py-28">
        <div className="flex max-w-[680px] flex-col gap-4">
          {eyebrow && (
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.22em] text-white/75 uppercase">
              <span aria-hidden="true" className="h-px w-10 bg-accent" />
              {eyebrow}
            </p>
          )}
          <h2 className="font-display text-4xl leading-[1.12] font-medium md:text-5xl">{title}</h2>
          <p className="text-base leading-[1.7] text-white/80 md:text-lg">{text}</p>
        </div>
        <Link
          href={href}
          className="group flex items-center gap-3 bg-accent px-7 py-4 text-sm font-semibold tracking-[0.08em] text-[#0b1722] uppercase transition-colors hover:bg-white"
        >
          {button}
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </div>
    </section>
  );
}
