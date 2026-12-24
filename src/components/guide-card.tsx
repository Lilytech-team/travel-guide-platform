import Image from "next/image";
import Link from "next/link";
import { format } from "@/lib/i18n/config";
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
      className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(160deg,color-mix(in_srgb,var(--site-dark)_90%,white)_0%,var(--site-dark)_100%)] font-display text-6xl text-accent/90"
    >
      {initials(guide.name)}
    </span>
  );
}

/** Thẻ hướng dẫn viên: ảnh dọc có dải khu vực, kinh nghiệm ở chân ảnh; tên chữ có chân, chức danh và ngôn ngữ. */
export function GuideCard({
  guide,
  href,
  years,
  priority = false,
  headingLevel = "h3",
}: {
  guide: PublicGuide;
  href: string;
  /** Mẫu chữ số năm kinh nghiệm, vd. "{count} years". */
  years: string;
  priority?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const experience = guide.experienceYears ? format(years, { count: guide.experienceYears }) : "";
  return (
    <article className="group relative flex flex-col gap-4 sm:gap-5">
      <div className="relative aspect-[4/5] overflow-hidden bg-dark">
        <GuidePortrait guide={guide} priority={priority} sizes="(min-width: 1024px) 25vw, 50vw" />
        {(guide.regions.length > 0 || experience) && (
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-[linear-gradient(0deg,color-mix(in_srgb,var(--site-dark)_88%,transparent)_0%,color-mix(in_srgb,var(--site-dark)_55%,transparent)_65%,transparent_100%)] px-3 pt-10 pb-3 text-white sm:flex-row sm:items-end sm:justify-between sm:gap-3 sm:px-5 sm:pb-4">
            {guide.regions.length > 0 && (
              <p className="flex min-w-0 items-start gap-1.5 text-xs leading-snug font-medium sm:text-[13px]">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-px size-3.5 shrink-0 fill-accent sm:size-4">
                  <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z" />
                </svg>
                <span className="line-clamp-2">{guide.regions.join(" · ")}</span>
              </p>
            )}
            {experience && (
              <p className="shrink-0 text-[10px] font-semibold tracking-[0.14em] text-accent uppercase sm:text-[11px]">{experience}</p>
            )}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1.5 sm:gap-2">
        {guide.title && (
          <p className="text-[10px] font-semibold tracking-[0.14em] text-primary uppercase sm:text-[11px] sm:tracking-[0.16em]">{guide.title}</p>
        )}
        <Heading className="font-display text-xl leading-[1.2] text-ink sm:text-2xl">
          {/* Lớp ::after phủ toàn thẻ để bấm vào đâu cũng mở hồ sơ */}
          <Link href={href} className="decoration-1 underline-offset-4 group-hover:underline after:absolute after:inset-0">
            {guide.name}
          </Link>
        </Heading>
        {guide.summary && <p className="line-clamp-3 text-sm leading-[1.6] text-ink/60 sm:text-[15px] sm:leading-[1.65]">{guide.summary}</p>}
        {guide.languages.length > 0 && <p className="text-xs text-ink/45">{guide.languages.join(" · ")}</p>}
      </div>
    </article>
  );
}
