/**
 * Embed mọi bài chưa có vector hoặc đã đổi nội dung, cho phần gợi ý internal
 * link. Chạy lại bao nhiêu lần cũng được: bài không đổi không tốn gì.
 *
 *   npm run embed:posts
 *   npm run embed:posts -- "lãi suất tiết kiệm"   # in thêm 5 bài gần nhất
 */
import "./env";
import { findRelated, syncEmbeddings } from "@/lib/posts/embeddings";
import { postHref } from "@/lib/posts/types";

async function main() {
  const { embedded, removed } = await syncEmbeddings();
  console.log(`· đã embed ${embedded}, đã xoá ${removed}`);

  const query = process.argv[2];
  if (query) {
    for (const { post, score } of await findRelated({ text: query, limit: 5 })) {
      console.log(`  ${score.toFixed(3)}  ${post.title}  (${postHref(post.slug)})`);
    }
  }
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
