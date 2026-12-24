import Link from "next/link";
import { parseLinks } from "@/lib/site/rich-text";
import { isLink } from "@/lib/site/validate";

/** Chữ nhập ở trang quản trị, `[chữ](liên kết)` hiện thành liên kết. `href` thêm tiền tố ngôn ngữ cho đường dẫn nội bộ. */
export function RichText({ text, href }: { text: string; href: (path: string) => string }) {
  return parseLinks(text).map((part, i) =>
    part.href && isLink(part.href) ? (
      <Link
        key={i}
        href={href(part.href)}
        className="font-medium underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
      >
        {part.text}
      </Link>
    ) : (
      part.text
    ),
  );
}
