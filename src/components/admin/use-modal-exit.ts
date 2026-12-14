"use client";

import { useLayoutEffect, useRef } from "react";

/** Khớp thời gian của [data-modal-exit] trong globals.css. */
const EXIT_MS = 220;

/**
 * Hiệu ứng đóng cho modal. Gắn ref vào lớp phủ ngoài cùng; khi modal bị gỡ khỏi
 * trang (bấm đóng, lưu hoặc xóa xong — dù trang cha gỡ nó ở đâu) một bản sao
 * tĩnh của nó được giữ lại để chạy hiệu ứng trượt xuống / mờ dần rồi bị xóa.
 */
export function useModalExit<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    return () => {
      if (!node?.parentNode || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const parent = node.parentNode;
      const scrollTop = node.scrollTop;
      const ghost = node.cloneNode(true) as T;
      ghost.setAttribute("data-modal-exit", "");
      ghost.setAttribute("aria-hidden", "true");
      ghost.inert = true;
      // Ở chế độ StrictMode React gỡ thử rồi gắn lại ngay: nút gốc vẫn còn thì không phải đóng thật
      queueMicrotask(() => {
        if (node.isConnected) return;
        parent.appendChild(ghost);
        ghost.scrollTop = scrollTop;
        setTimeout(() => ghost.remove(), EXIT_MS);
      });
    };
  }, []);

  return ref;
}
