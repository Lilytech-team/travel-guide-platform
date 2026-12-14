"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Pagination } from "@/components/pagination";
import { Select, type SelectOption } from "@/components/ui/select";
import { formatDay } from "@/lib/i18n/config";
import type { PublicPostCard, PublicPostCategory } from "@/lib/posts/public";
import { postHref } from "@/lib/posts/types";
import { useI18n } from "./i18n-provider";

const PAGE_SIZE = 9;

type Sorter = (a: PublicPostCard, b: PublicPostCard) => number;

/** Bỏ dấu để tìm kiếm không phân biệt dấu tiếng Việt */
function normalize(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();
}

type BlogExplorerProps = {
  posts: PublicPostCard[];
  /** Chuyên mục có bài đã xuất bản */
  categories: PublicPostCategory[];
  searchPlaceholder: string;
};

export function BlogExplorer({ posts, categories, searchPlaceholder }: BlogExplorerProps) {
  const { locale, t } = useI18n();
  const sortOptions: SelectOption[] = [
    { value: "popular", label: t.blog.sortPopular },
    { value: "newest", label: t.blog.sortNewest },
    { value: "az", label: t.blog.sortAz },
  ];
  const sorters: Record<string, Sorter> = {
    popular: (a, b) => b.views - a.views,
    newest: (a, b) => b.date.localeCompare(a.date),
    az: (a, b) => a.title.localeCompare(b.title, locale),
  };
  /** Slug chuyên mục đang lọc, "all" là tất cả */
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("popular");
  const [page, setPage] = useState(1);

  const keyword = normalize(query.trim());
  const filtered = posts
    .filter(
      (post) => (category === "all" || post.category?.slug === category) && normalize(post.title).includes(keyword),
    )
    .sort(sorters[sort]);
  const tabs = [
    { value: "all", label: t.common.all },
    ...categories.map(({ slug, name }) => ({ value: slug, label: name })),
  ];
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function changePage(next: number) {
    setPage(next);
    document.getElementById("danh-sach-bai-viet")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div id="danh-sach-bai-viet" className="flex scroll-mt-24 flex-col">
      <div className="flex flex-col gap-4 py-6 lg:py-10 xl:flex-row xl:items-center xl:gap-6">
        <div
          role="group"
          aria-label={t.blog.categories}
          className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-lg border border-line bg-surface p-1 [scrollbar-width:none]"
        >
          {tabs.map((item) => {
            const active = item.value === category;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCategory(item.value);
                  setPage(1);
                }}
                className={`shrink-0 rounded-lg px-4 py-2 text-base leading-6 whitespace-nowrap uppercase transition-colors ${
                  active ? "bg-primary-500 text-white" : "text-ink/60 hover:bg-ink/4 hover:text-ink/90"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-4 sm:flex-row xl:flex-1 xl:justify-end">
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface py-2 pr-2 pl-4 focus-within:border-primary sm:w-[300px]"
          >
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              className="min-w-0 flex-1 bg-transparent text-base leading-6 text-ink/90 outline-none placeholder:text-ink/60"
            />
            <button
              type="submit"
              aria-label={t.common.search}
              className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-500 transition-colors hover:bg-primary"
            >
              <Image src="/images/icon-search.svg" alt="" width={20} height={20} />
            </button>
          </form>
          <div className="sm:w-[240px]">
            <Select
              name="sort"
              size="lg"
              prefix={t.blog.sortPrefix}
              options={sortOptions}
              defaultValue={sort}
              onChange={(value) => {
                setSort(value);
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      <div aria-live="polite">
        {visible.length > 0 ? (
          <ul className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((post, i) => (
              <li key={post.slug}>
                <PostCard post={post} priority={page === 1 && i < 3} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-line bg-surface p-10 text-center text-base text-ink/60">
            {t.blog.empty}
          </p>
        )}
      </div>

      {pageCount > 1 && (
        <Pagination
          label={t.blog.pagination}
          page={page}
          pageCount={pageCount}
          onChange={changePage}
          className="py-10"
        />
      )}
    </div>
  );
}

function PostCard({ post, priority }: { post: PublicPostCard; priority: boolean }) {
  const { locale, href } = useI18n();
  return (
    <article className="group relative flex cursor-pointer flex-col gap-6">
      <div className="relative h-[240px] overflow-hidden rounded-xl bg-ink/4 sm:h-[270px]">
        <Image
          src={post.image}
          alt=""
          fill
          priority={priority}
          // Ảnh tải lên (R2, /uploads) không qua bộ tối ưu ảnh
          unoptimized={!post.image.startsWith("/images/")}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-col gap-4 pr-6">
        <p className="flex items-center gap-2 text-sm leading-[1.43]">
          {post.category && <span className="text-ink/90 uppercase">{post.category.name}</span>}
          <time dateTime={post.date} className="text-ink/60">
            {formatDay(post.date, locale)}
          </time>
        </p>
        <h2 className="text-lg leading-[1.3] font-medium text-ink/90 transition-colors group-hover:text-primary">
          {/* Lớp ::after phủ toàn thẻ để bấm vào đâu cũng mở bài viết */}
          <Link href={href(postHref(post.slug))} className="after:absolute after:inset-0 after:rounded-xl">
            {post.title}
          </Link>
        </h2>
        <p className="flex items-center gap-2 text-sm leading-[1.43] text-ink/60">
          <span className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-surface">
            <Image src="/images/blog/avatar.svg" alt="" width={24} height={24} />
          </span>
          {post.author}
        </p>
      </div>
    </article>
  );
}
