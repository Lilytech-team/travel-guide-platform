import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { PostPreviewView } from "@/components/post-preview";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.blog.previewTitle, robots: { index: false, follow: false } };
}

export default function PostPreviewPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface pt-[69px] sm:pt-[73px]">
        <PostPreviewView />
      </main>
      <Footer />
    </>
  );
}
