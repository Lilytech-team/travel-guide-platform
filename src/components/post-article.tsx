import Image from "next/image";
import { ArticleToc } from "@/components/article-toc";
import { formatDay, type Locale } from "@/lib/i18n/config";
import type { PublicPost } from "@/lib/posts/public";
import type { PostContentBlock } from "@/lib/posts/types";
import { isVideoEmbed } from "@/lib/posts/video";

/** Ảnh tải lên (R2, /uploads) không qua bộ tối ưu ảnh. */
const isUpload = (src: string) => !src.startsWith("/images/");

/** Kiểu chữ cho HTML thân bài (đã lọc trên máy chủ khi lưu). */
const proseClass = [
  "flex flex-col gap-4 text-base leading-[1.5] text-ink/90",
  "[&_h2]:scroll-mt-24 [&_h2]:pt-2 [&_h2]:text-2xl [&_h2]:leading-[1.4] [&_h2]:font-semibold",
  "[&_h3]:pt-2 [&_h3]:text-xl [&_h3]:leading-[1.6] [&_h3]:font-semibold",
  "[&_h4]:text-lg [&_h4]:font-semibold",
  "[&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-6 [&_ul]:marker:text-ink/38",
  "[&_ol]:flex [&_ol]:list-decimal [&_ol]:flex-col [&_ol]:gap-2 [&_ol]:pl-6 [&_ol]:marker:text-ink/60",
  "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-primary-800",
  "[&_blockquote]:border-l-4 [&_blockquote]:border-line [&_blockquote]:pl-4 [&_blockquote]:text-ink/60",
].join(" ");

type PostArticleProps = {
  post: Omit<PublicPost, "views" | "excerpt">;
  locale: Locale;
  /** Chữ "Kiểm tra bởi" theo ngôn ngữ; component dùng cả ở server lẫn client nên nhận qua prop */
  reviewedBy: string;
};

/** Phần thân trang bài viết, dùng chung cho trang công khai và trang xem trước. */
export function PostArticle({ post, locale, reviewedBy }: PostArticleProps) {
  return (
    <article className="mx-auto flex max-w-[1536px] flex-col gap-6 px-4 py-10 lg:px-[120px]">
      <header className="grid grid-cols-1 gap-y-10 lg:grid-cols-12">
        <div className="flex flex-col gap-2 lg:col-span-9 xl:col-span-8 xl:col-start-3">
          <p className="flex items-center gap-4 text-sm leading-[1.43]">
            {post.category && <span className="py-2 text-ink/87 uppercase">{post.category.name}</span>}
            <time dateTime={post.date} className="py-2 text-ink/60">
              {formatDay(post.date, locale)}
            </time>
          </p>
          <h1 className="text-3xl leading-[1.2] font-semibold text-ink/87 md:text-5xl xl:pr-[12.5%]">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-2 py-2 text-sm leading-[1.43]">
            <span className="flex items-center gap-2 text-ink/87">
              <span className="flex size-8 items-center justify-center overflow-hidden rounded-full border border-line bg-surface">
                <Image src="/images/blog/avatar.svg" alt="" width={32} height={32} />
              </span>
              {post.author}
            </span>
            {post.reviewer && (
              <>
                <span aria-hidden className="size-1 rounded-full bg-black/38" />
                <span className="text-ink/60">
                  {reviewedBy} <span className="text-ink/87">{post.reviewer}</span>
                </span>
              </>
            )}
          </div>
        </div>
        <div className="relative aspect-[2/1] overflow-hidden rounded-2xl bg-ink/4 lg:col-span-9 xl:col-span-8 xl:col-start-3 xl:aspect-auto xl:h-[576px]">
          <Image
            src={post.image}
            alt={post.coverAlt}
            fill
            priority
            unoptimized={isUpload(post.image)}
            sizes="(min-width: 1280px) 66vw, (min-width: 1024px) 75vw, 100vw"
            className="object-cover"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-0">
        <div className="flex min-w-0 flex-col gap-6 py-6 lg:col-span-9 lg:pr-10 xl:col-span-8 xl:col-start-3">
          {post.content.map((block, i) => (
            <PostBlock key={i} block={block} />
          ))}
        </div>

        {post.headings.length > 0 && (
          <aside className="max-lg:order-first lg:col-span-3 lg:pt-6 xl:col-span-2">
            <div className="lg:sticky lg:top-24">
              <ArticleToc items={post.headings} />
            </div>
          </aside>
        )}
      </div>
    </article>
  );
}

/** Video trong bài: link YouTube/Vimeo nhúng bằng iframe, file tải lên dùng thẻ video. */
export function PostVideo({ src, title, className = "" }: { src: string; title: string; className?: string }) {
  const frame = `aspect-video w-full overflow-hidden rounded-2xl bg-black ${className}`;
  if (isVideoEmbed(src))
    return (
      <iframe
        src={src}
        title={title || "Video"}
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className={frame}
      />
    );
  return <video src={src} controls preload="metadata" playsInline className={frame} />;
}

/** Một khối thân bài: đoạn chữ đã lọc HTML, ảnh hoặc video. Dùng cả cho trang thông tin. */
export function PostBlock({ block }: { block: PostContentBlock }) {
  if (block.type === "text") return <div className={proseClass} dangerouslySetInnerHTML={{ __html: block.html }} />;
  if (block.type === "video")
    return (
      <figure className="flex flex-col gap-2">
        <PostVideo src={block.src} title={block.caption} className="md:rounded-[40px]" />
        {block.caption && (
          <figcaption className="text-center text-sm leading-[1.43] text-ink/60">{block.caption}</figcaption>
        )}
      </figure>
    );
  return (
    <figure className="flex flex-col gap-2">
      <Image
        src={block.src}
        alt={block.alt}
        width={1536}
        height={1024}
        unoptimized={isUpload(block.src)}
        sizes="(min-width: 1280px) 50vw, (min-width: 1024px) 66vw, 100vw"
        className="h-auto w-full rounded-2xl md:rounded-[40px]"
      />
      {block.caption && (
        <figcaption className="text-center text-sm leading-[1.43] text-ink/60">{block.caption}</figcaption>
      )}
    </figure>
  );
}
