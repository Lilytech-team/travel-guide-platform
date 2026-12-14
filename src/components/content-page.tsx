import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/footer";
import { MascotButton } from "@/components/mascot-button";
import { Navbar } from "@/components/navbar";
import { PostBlock } from "@/components/post-article";
import { format, formatDay } from "@/lib/i18n/config";
import { alternates, getI18n } from "@/lib/i18n/server";
import { getContentPage } from "@/lib/pages/store";
import type { PageSlug } from "@/lib/pages/types";
import { htmlToPlainText } from "@/lib/posts/html";

/** Mô tả SEO lấy từ đoạn chữ đầu tiên của trang. */
function describe(content: Awaited<ReturnType<typeof getContentPage>>["content"]) {
  const first = content.find((block) => block.type === "text");
  const text = first ? htmlToPlainText(first.html) : "";
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text;
}

export async function contentPageMetadata(slug: PageSlug): Promise<Metadata> {
  const { locale } = await getI18n();
  const page = await getContentPage(slug, locale);
  if (!page.visible) return {};
  return { title: page.title, description: describe(page.content), alternates: alternates(locale, `/${slug}`) };
}

/** Trang thông tin ở footer (Giới thiệu, Chính sách bảo mật, Điều khoản sử dụng); tắt hiển thị thì 404. */
export async function ContentPageView({ slug }: { slug: PageSlug }) {
  const { locale, t } = await getI18n();
  const page = await getContentPage(slug, locale);
  if (!page.visible) notFound();
  const updated = page.updatedAt
    ? new Date(page.updatedAt).toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" })
    : null;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface pt-[69px] sm:pt-[73px]">
        <article className="mx-auto flex max-w-[1536px] flex-col gap-6 px-4 py-10 lg:px-[120px] lg:py-12">
          <header className="flex flex-col gap-2 border-b border-line pb-6 lg:mx-auto lg:w-full lg:max-w-[864px]">
            <h1 className="text-[32px] leading-[1.2] font-medium text-balance text-ink/90 lg:text-5xl">
              {page.title}
            </h1>
            {updated && (
              <p className="text-sm leading-[1.43] text-ink/60">
                {format(t.page.updated, { date: formatDay(updated, locale) })}
              </p>
            )}
          </header>
          <div className="flex min-w-0 flex-col gap-6 lg:mx-auto lg:w-full lg:max-w-[864px]">
            {page.content.map((block, i) => (
              <PostBlock key={i} block={block} />
            ))}
          </div>
        </article>
      </main>
      <Footer />
      <MascotButton />
    </>
  );
}
