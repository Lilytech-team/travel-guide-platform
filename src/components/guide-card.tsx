import Image from "next/image";
import Link from "next/link";
import { initials, type PublicGuide } from "@/lib/guides/types";

/** Ảnh chân dung, hoặc chữ cái đầu của tên khi chưa có ảnh. */
export function GuidePortrait({ guide, sizes, priority = false }: { guide: PublicGuide; sizes: string; priority?: boolean }) {
  if (guide.photo)
    return (
      <Image
        src={guide.photo}
        alt={guide.name}
        fill
        priority={priority}
        sizes={sizes}
        unoptimized={!guide.photo.startsWith("/images/")}
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
    );
  return (
    <span
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(160deg,#16293a_0%,#0b1722_100%)] font-display text-6xl text-accent/90"
    >
      {initials(guide.name)}
    </span>
  );
}

/** Thẻ hướng dẫn viên: ảnh dọc, tên chữ có chân, chức danh và ngôn ngữ. */
export function GuideCard({
  guide,
  href,
  priority = false,
  headingLevel = "h3",
}: {
  guide: PublicGuide;
  href: string;
  priority?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex flex-col gap-5">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#0b1722]">
        <GuidePortrait guide={guide} priority={priority} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
      </div>
      <div className="flex flex-col gap-2">
        {guide.title && (
          <p className="text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">{guide.title}</p>
        )}
        <Heading className="font-display text-2xl leading-[1.2] text-ink">
          {/* Lớp ::after phủ toàn thẻ để bấm vào đâu cũng mở hồ sơ */}
          <Link href={href} className="decoration-1 underline-offset-4 group-hover:underline after:absolute after:inset-0">
            {guide.name}
          </Link>
        </Heading>
        {guide.summary && <p className="line-clamp-3 text-[15px] leading-[1.65] text-ink/60">{guide.summary}</p>}
        {guide.languages.length > 0 && <p className="text-xs text-ink/45">{guide.languages.join(" · ")}</p>}
      </div>
    </article>
  );
}
