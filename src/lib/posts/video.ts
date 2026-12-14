/** Định dạng video được tải lên, theo đuôi file sẽ lưu. */
export const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};

/** Video tải lên tối đa 50MB (nginx của server cho phép 55MB). */
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

const YOUTUBE_ID = /^[\w-]{11}$/;

/**
 * Link nhúng của một video YouTube hoặc Vimeo, hoặc null khi không nhận ra.
 * Chỉ dựng lại từ mã video, không giữ nguyên link người dùng dán vào iframe.
 */
export function videoEmbedUrl(input: string): string | null {
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(input.trim()) ? input.trim() : `https://${input.trim()}`);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);

  let youtube: string | undefined;
  if (host === "youtu.be") youtube = parts[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    youtube = parts[0] === "watch" ? (url.searchParams.get("v") ?? undefined) : ["embed", "shorts", "live", "v"].includes(parts[0]) ? parts[1] : undefined;
  }
  if (youtube && YOUTUBE_ID.test(youtube)) return `https://www.youtube-nocookie.com/embed/${youtube}`;

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = parts.find((part) => /^\d+$/.test(part));
    if (id) return `https://player.vimeo.com/video/${id}`;
  }
  return null;
}

/** True với link nhúng đã chuẩn hoá bởi `videoEmbedUrl`. */
export const isVideoEmbed = (src: string) =>
  src.startsWith("https://www.youtube-nocookie.com/embed/") || src.startsWith("https://player.vimeo.com/video/");

/** True với file video tải lên (theo đuôi). */
export const isVideoFile = (src: string) => /\.(mp4|webm)$/i.test(src);
