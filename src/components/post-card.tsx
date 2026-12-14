import Image from "next/image";
import Link from "next/link";
import { formatDay, type Locale } from "@/lib/i18n/config";
import type { PublicPostCard } from "@/lib/posts/public";
import { postHref } from "@/lib/posts/types";

type PostCardProps = {
  post: PublicPostCard;
  locale: Locale;
  href: (path: string) => string;
  /** Ảnh của vài thẻ đầu trang tải ngay, phần còn lại tải lười */
  priority?: boolean;
  /** Cấp tiêu đề: h2 khi danh sách là nội dung chính, h3 khi nằm dưới một khối có h2 */
  headingLevel?: "h2" | "h3";
};

/** Thẻ bài viết dựng sẵn ở máy chủ: link thật nên công cụ tìm kiếm đi theo được. */
export function PostCard({ post, locale, href, priority = false, headingLevel = "h3" }: PostCardProps) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex flex-col gap-5">
      <div className="relative aspect-[3/2] overflow-hidden bg-[#0b1722]">
        <Image
          src={post.image}
          alt=""
          fill
          priority={priority}
          unoptimized={!post.image.startsWith("/images/")}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex flex-col gap-3">
        <p className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.16em] uppercase">
          {post.category && <span className="text-primary">{post.category.name}</span>}
          {post.category && <span aria-hidden="true" className="h-3 w-px bg-ink/20" />}
          <time dateTime={post.date} className="text-ink/50">
            {formatDay(post.date, locale)}
          </time>
        </p>
        <Heading className="font-display text-[22px] leading-[1.3] text-ink">
          {/* Lớp ::after phủ toàn thẻ để bấm vào đâu cũng mở bài viết */}
          <Link href={href(postHref(post.slug))} className="decoration-1 underline-offset-4 group-hover:underline after:absolute after:inset-0">
            {post.title}
          </Link>
        </Heading>
        {post.excerpt && <p className="line-clamp-2 text-[15px] leading-[1.65] text-ink/60">{post.excerpt}</p>}
      </div>
    </article>
  );
}
