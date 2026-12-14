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
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-ink/4">
        <Image
          src={post.image}
          alt=""
          fill
          priority={priority}
          unoptimized={!post.image.startsWith("/images/")}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-col gap-3">
        <p className="flex items-center gap-2 text-sm leading-[1.43]">
          {post.category && <span className="font-medium text-secondary uppercase">{post.category.name}</span>}
          <time dateTime={post.date} className="text-ink/60">
            {formatDay(post.date, locale)}
          </time>
        </p>
        <Heading className="text-lg leading-[1.35] font-semibold text-ink/90 transition-colors group-hover:text-primary">
          {/* Lớp ::after phủ toàn thẻ để bấm vào đâu cũng mở bài viết */}
          <Link href={href(postHref(post.slug))} className="after:absolute after:inset-0 after:rounded-xl">
            {post.title}
          </Link>
        </Heading>
      </div>
    </article>
  );
}
