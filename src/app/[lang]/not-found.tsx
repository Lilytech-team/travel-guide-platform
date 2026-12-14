import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { getI18n } from "@/lib/i18n/server";
import { getSiteContent } from "@/lib/site/store";
import { DEFAULT_LOGOS } from "@/lib/site/theme";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.notFound.title };
}

export default async function NotFound() {
  const [{ t, href }, { chatLogo }] = await Promise.all([getI18n(), getSiteContent("general")]);
  const suggestions = [
    { href: href("/#diem-den"), label: t.notFound.exploreDestinations },
    { href: href("/bai-viet"), label: t.notFound.latestPosts },
    { href: href("/contact"), label: t.notFound.support },
  ];
  return (
    <>
      <Navbar />
      <main className="flex flex-1">
        <section className="relative flex flex-1 overflow-hidden bg-[linear-gradient(180deg,var(--color-surface)_27%,var(--color-primary-100)_100%)]">
          <div className="relative mx-auto flex w-full max-w-[1536px] flex-col items-center justify-center gap-10 px-4 pt-32 pb-20 text-center lg:px-[120px] lg:pt-40 lg:pb-28">
            <div
              aria-hidden
              className="flex items-center gap-2 font-roboto text-[112px] leading-none font-medium text-transparent sm:gap-4 sm:text-[180px]"
            >
              <span className="bg-[linear-gradient(180deg,var(--color-primary-500),var(--color-primary-800))] bg-clip-text">4</span>
              <span className="flex size-[96px] shrink-0 items-center justify-center rounded-full border-2 border-white/80 bg-[linear-gradient(226deg,var(--color-primary-100),var(--color-primary-50))] shadow-[0_8px_24px_rgba(37,99,235,0.2)] sm:size-[148px]">
                <Image
                  src={chatLogo || DEFAULT_LOGOS.chat}
                  alt=""
                  width={108}
                  height={108}
                  unoptimized={Boolean(chatLogo)}
                  className="size-[72px] rounded-full object-contain sm:size-[108px]"
                />
              </span>
              <span className="bg-[linear-gradient(180deg,var(--color-primary-500),var(--color-primary-800))] bg-clip-text">4</span>
            </div>

            <div className="flex max-w-[640px] flex-col gap-4">
              <h1 className="font-roboto text-3xl leading-[1.2] font-medium text-ink/90 md:text-5xl">
                {t.notFound.title}
              </h1>
              <p className="font-roboto text-base leading-[1.5] text-ink/60 md:text-xl">{t.notFound.text}</p>
            </div>

            <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
              <Link
                href={href("/")}
                className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 font-roboto text-base leading-6 font-medium text-white transition-colors hover:bg-primary-700"
              >
                {t.notFound.home}
                <Image src="/images/icon-arrow-right.svg" alt="" width={20} height={20} />
              </Link>
              <Link
                href={href("/bai-viet")}
                className="flex items-center justify-center rounded-xl border border-black/23 bg-surface px-6 py-4 font-roboto text-base leading-6 font-medium text-ink/90 transition-colors hover:border-primary hover:text-primary"
              >
                {t.notFound.posts}
              </Link>
            </div>

            <nav aria-label={t.notFound.suggestions} className="flex flex-col items-center gap-3">
              <span className="text-sm leading-5 text-ink/60">{t.notFound.maybe}</span>
              <ul className="flex flex-wrap justify-center gap-2">
                {suggestions.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="block rounded-full border border-primary-200/50 bg-primary-50 px-3 py-1.5 text-sm leading-5 text-primary-700 transition-colors hover:bg-primary-100"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
