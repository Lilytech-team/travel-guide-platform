import { notFound } from "next/navigation";

/** URL không khớp trang nào vẫn hiện trang 404 có giao diện site, đúng ngôn ngữ. */
export default function CatchAll() {
  notFound();
}

// Cache Components cần ít nhất một giá trị để dựng thử
export function generateStaticParams() {
  return [{ rest: ["404"] }];
}
