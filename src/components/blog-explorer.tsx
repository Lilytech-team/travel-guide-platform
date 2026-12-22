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
      <div className="mb-12 flex flex-col gap-6 pt-8">
        {/* Hàng riêng cho chuyên mục: máy tính tự xuống dòng khi nhiều, điện thoại vuốt ngang (mép phải mờ dần) */}
        <div
          role="group"
          aria-label={t.blog.categories}
          className="flex gap-x-7 overflow-x-auto border-b border-ink/10 [scrollbar-width:none] max-md:-mr-5 max-md:pr-10 max-md:[mask-image:linear-gradient(90deg,#000_calc(100%-48px),transparent)] md:flex-wrap md:overflow-visible"
        >
          {tabs.map((item) => {
            const active = item.value === category;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={(e) => {
                  setCategory(item.value);
                  setPage(1);
                  // Điện thoại: đưa tab vừa chọn vào giữa để thấy trọn tên
                  e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
                }}
                className={`-mb-px shrink-0 border-b-2 py-4 text-xs font-semibold tracking-[0.14em] whitespace-nowrap uppercase transition-colors ${
                  active ? "border-ink text-ink" : "border-transparent text-ink/50 hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center gap-2 border border-ink/15 bg-white py-1.5 pr-1.5 pl-4 focus-within:border-ink sm:w-[360px]"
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
              className="min-w-0 flex-1 bg-transparent text-sm leading-6 text-ink outline-none placeholder:text-ink/45"
            />
            <button
              type="submit"
              aria-label={t.common.search}
              className="flex size-8 shrink-0 items-center justify-center bg-[#0b1722] transition-colors hover:bg-primary"
            >
              <Image src="/images/icon-search.svg" alt="" width={20} height={20} />
            </button>
          </form>
          <div className="sm:w-[240px] [&_[role=combobox]]:rounded-none [&_[role=combobox]]:border-ink/15 [&_[role=combobox]]:py-2.5 [&_[role=combobox]]:text-sm">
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
          <ul className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((post, i) => (
              <li key={post.slug}>
                <PostCard post={post} priority={page === 1 && i < 3} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="border border-dashed border-line bg-surface p-10 text-center text-base text-ink/60">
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
    <article className="group relative flex cursor-pointer flex-col gap-5">
      <div className="relative aspect-[3/2] overflow-hidden bg-[#0b1722]">
        <Image
          src={post.image}
          alt=""
          fill
          priority={priority}
          // Ảnh tải lên (R2, /uploads) không qua bộ tối ưu ảnh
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
        <h2 className="font-display text-[22px] leading-[1.3] text-ink">
          {/* Lớp ::after phủ toàn thẻ để bấm vào đâu cũng mở bài viết */}
          <Link href={href(postHref(post.slug))} className="decoration-1 underline-offset-4 group-hover:underline after:absolute after:inset-0">
            {post.title}
          </Link>
        </h2>
        {post.excerpt && <p className="line-clamp-2 text-[15px] leading-[1.65] text-ink/60">{post.excerpt}</p>}
        <p className="text-xs text-ink/45">{post.author}</p>
      </div>
    </article>
  );
}
