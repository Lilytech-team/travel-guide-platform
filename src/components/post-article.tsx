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
  "flex flex-col gap-5 text-[17px] leading-[1.8] text-ink/85",
  "[&_h2]:scroll-mt-24 [&_h2]:pt-6 [&_h2]:font-display [&_h2]:text-[30px] [&_h2]:leading-[1.25] [&_h2]:font-medium [&_h2]:text-ink",
  "[&_h3]:pt-3 [&_h3]:text-xl [&_h3]:leading-[1.5] [&_h3]:font-semibold [&_h3]:text-ink",
  "[&_strong]:font-semibold [&_strong]:text-ink",
  "[&_h4]:text-lg [&_h4]:font-semibold",
  "[&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-6 [&_ul]:marker:text-ink/38",
  "[&_ol]:flex [&_ol]:list-decimal [&_ol]:flex-col [&_ol]:gap-2 [&_ol]:pl-6 [&_ol]:marker:text-ink/60",
  "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-primary-800",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-accent [&_blockquote]:pl-6 [&_blockquote]:font-display [&_blockquote]:text-2xl [&_blockquote]:leading-[1.45] [&_blockquote]:text-ink/80 [&_blockquote]:italic",
].join(" ");

type PostArticleProps = {
  post: Omit<PublicPost, "views" | "excerpt"> & { excerpt?: string };
  locale: Locale;
  /** Chữ "Kiểm tra bởi" theo ngôn ngữ; component dùng cả ở server lẫn client nên nhận qua prop */
  reviewedBy: string;
};

/** Phần thân trang bài viết, dùng chung cho trang công khai và trang xem trước. */
export function PostArticle({ post, locale, reviewedBy }: PostArticleProps) {
  return (
    <article className="mx-auto flex max-w-[1320px] flex-col gap-10 px-5 pt-8 pb-16 lg:px-10 lg:pb-24">
      <header className="flex flex-col gap-10 lg:gap-14">
        <div className="mx-auto flex max-w-[880px] flex-col items-center gap-6 text-center">
          <p className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.18em] uppercase">
            {post.category && <span className="text-primary">{post.category.name}</span>}
            {post.category && <span aria-hidden="true" className="h-3 w-px bg-ink/20" />}
            <time dateTime={post.date} className="text-ink/50">
              {formatDay(post.date, locale)}
            </time>
          </p>
          <h1 className="font-display text-4xl leading-[1.12] font-medium tracking-[-0.01em] text-balance text-ink md:text-[56px]">
            {post.title}
          </h1>
          {post.excerpt && <p className="max-w-[680px] text-lg leading-[1.7] text-ink/60 md:text-xl">{post.excerpt}</p>}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-ink/55">
            <span className="font-semibold text-ink">{post.author}</span>
            {post.reviewer && (
              <>
                <span aria-hidden className="h-3 w-px bg-ink/20" />
                <span>
                  {reviewedBy} <span className="font-semibold text-ink">{post.reviewer}</span>
                </span>
              </>
            )}
          </div>
        </div>
        <div className="relative -mx-5 aspect-[16/9] overflow-hidden bg-[#0b1722] sm:mx-0 xl:aspect-[21/9]">
          <Image
            src={post.image}
            alt={post.coverAlt}
            fill
            priority
            unoptimized={isUpload(post.image)}
            sizes="(min-width: 1320px) 1240px, 100vw"
            className="object-cover"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-0">
        <div className="flex min-w-0 flex-col gap-8 lg:col-span-8 lg:pr-12 xl:col-span-7 xl:col-start-3 xl:pr-0">
          {post.content.map((block, i) => (
            <PostBlock key={i} block={block} />
          ))}
        </div>

        {post.headings.length > 0 && (
          <aside className="max-lg:order-first lg:col-span-4 xl:col-span-2 xl:col-start-11">
            <div className="lg:sticky lg:top-28">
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
  const frame = `aspect-video w-full overflow-hidden bg-black ${className}`;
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
        <PostVideo src={block.src} title={block.caption} />
        {block.caption && (
          <figcaption className="border-l-2 border-accent pl-3 text-sm leading-[1.5] text-ink/55 italic">{block.caption}</figcaption>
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
        className="h-auto w-full"
      />
      {block.caption && (
        <figcaption className="border-l-2 border-accent pl-3 text-sm leading-[1.5] text-ink/55 italic">{block.caption}</figcaption>
      )}
    </figure>
  );
}
