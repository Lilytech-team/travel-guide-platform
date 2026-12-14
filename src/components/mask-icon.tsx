import type { CSSProperties } from "react";

/**
 * Icon SVG một màu tô bằng màu chữ (`currentColor`) qua CSS mask, để icon đổi màu theo trạng thái
 * (mục đang chọn) hoặc theo màu website chọn trong quản trị mà không cần nhiều bản file.
 */
export function MaskIcon({ src, size, className = "" }: { src: string; size: number; className?: string }) {
  const mask = `url("${src}") center / contain no-repeat`;
  const style: CSSProperties = { width: size, height: size, mask, WebkitMask: mask };
  return <span aria-hidden="true" className={`inline-block shrink-0 bg-current ${className}`} style={style} />;
}
