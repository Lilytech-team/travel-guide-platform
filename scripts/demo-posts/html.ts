import type { PostContentBlock } from "@/lib/posts/types";
import { DEMO_PHOTOS, photoSrc, type DemoPhoto } from "../demo-photos";
import type { DemoLocaleContent, DemoSection } from "./types";

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function sectionHtml(section: DemoSection) {
  const paragraphs = section.paragraphs.map((p) => `<p>${escape(p)}</p>`).join("");
  const bullets = section.bullets?.length
    ? `<ul>${section.bullets.map((b) => `<li>${escape(b)}</li>`).join("")}</ul>`
    : "";
  return `<h2>${escape(section.heading)}</h2>${paragraphs}${bullets}`;
}

/** Thân bài: các phần chữ, chèn một ảnh minh hoạ sau phần thứ hai. */
export function contentBlocks(content: DemoLocaleContent, image: DemoPhoto, lang: "en" | "sr"): PostContentBlock[] {
  const [first, second, ...rest] = content.sections;
  const blocks: PostContentBlock[] = [{ type: "text", html: [first, second].filter(Boolean).map(sectionHtml).join("") }];
  if (rest.length) {
    const alt = DEMO_PHOTOS[image][lang];
    blocks.push({ type: "image", src: photoSrc(image), alt, caption: alt, prompt: "" });
    blocks.push({ type: "text", html: rest.map(sectionHtml).join("") });
  }
  return blocks;
}
