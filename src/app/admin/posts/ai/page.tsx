import { NoAccess } from "@/components/admin/admin-ui";
import { PostAiQueue } from "@/components/admin/post-ai-queue";
import { getAdminSession, sessionCan } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { db } from "@/lib/db";
import { post } from "@/lib/db/schema";
import { listAiJobs } from "@/lib/posts/ai-queue";
import { listPostCategories } from "@/lib/posts/store";

export async function generateMetadata() {
  const t = await getAdminT();
  return { title: t("Viết bài bằng AI") };
}

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .toLowerCase();

export default async function AdminPostAiPage() {
  const session = await getAdminSession();
  if (!session) return null;
  if (!sessionCan(session, "post.create")) return <NoAccess />;

  const [jobs, categories, posts] = await Promise.all([
    listAiJobs(),
    listPostCategories(),
    db.select({ title: post.title }).from(post),
  ]);
  const taken = new Set([
    ...posts.map((p) => normalize(p.title)),
    ...jobs
      .filter((j) => j.status === "queued" || j.status === "running")
      .map((j) => normalize(j.title)),
  ]);

  return (
    <PostAiQueue
      initialJobs={jobs}
      categories={categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
      }))}
      takenTitles={[...taken]}
      canPublish={sessionCan(session, "post.publish")}
    />
  );
}
