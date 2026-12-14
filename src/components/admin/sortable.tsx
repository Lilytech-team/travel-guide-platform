"use client";

import Image from "next/image";
import { useState, type Dispatch, type SetStateAction } from "react";
import { useAdminT } from "./admin-locale";

type Keyed = { key: number };

function moveTo<T extends Keyed>(rows: T[], key: number, to: number) {
  const from = rows.findIndex((r) => r.key === key);
  if (from < 0 || to < 0 || to >= rows.length || from === to) return rows;
  const next = [...rows];
  const [row] = next.splice(from, 1);
  next.splice(to, 0, row);
  return next;
}

/**
 * Đổi thứ tự các dòng trong form: giữ tay nắm rồi kéo, hoặc focus tay nắm và
 * bấm mũi tên lên/xuống. Thứ tự trong state chính là thứ tự được lưu.
 */
export function useSortable<T extends Keyed>(rows: T[], setRows: Dispatch<SetStateAction<T[]>>) {
  // Dòng chỉ draggable khi đang giữ tay nắm, để vẫn bôi đen được chữ trong ô nhập
  const [armed, setArmed] = useState<number | null>(null);
  const [dragging, setDragging] = useState<number | null>(null);

  const rowProps = (key: number) => ({
    draggable: armed === key,
    onDragStart: (e: React.DragEvent) => {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", "");
      setDragging(key);
    },
    onDragOver: (e: React.DragEvent<HTMLElement>) => {
      if (dragging === null) return;
      e.preventDefault();
      if (dragging === key) return;
      // Chỉ đổi chỗ khi con trỏ đã qua nửa dòng kia, tránh nhảy qua lại với dòng cao hơn
      const rect = e.currentTarget.getBoundingClientRect();
      const pastMiddle = e.clientY > rect.top + rect.height / 2;
      const from = rows.findIndex((r) => r.key === dragging);
      const over = rows.findIndex((r) => r.key === key);
      if (from < over ? pastMiddle : !pastMiddle) setRows((current) => moveTo(current, dragging, over));
    },
    onDrop: (e: React.DragEvent) => e.preventDefault(),
    onDragEnd: () => {
      setDragging(null);
      setArmed(null);
    },
    className: dragging === key ? "opacity-40" : "",
  });

  const handleProps = (key: number) => ({
    "data-sort-handle": key,
    onPointerDown: () => setArmed(key),
    onPointerUp: () => setArmed(null),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      e.preventDefault();
      const index = rows.findIndex((r) => r.key === key);
      setRows((current) => moveTo(current, key, index + (e.key === "ArrowUp" ? -1 : 1)));
      // React chuyển node DOM sang chỗ mới nên tay nắm có thể mất focus
      requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-sort-handle="${key}"]`)?.focus());
    },
  });

  return { rowProps, handleProps };
}

type DragHandleProps = ReturnType<ReturnType<typeof useSortable>["handleProps"]>;

export function DragHandle(props: DragHandleProps) {
  const t = useAdminT();
  return (
    <button
      type="button"
      aria-label={t("Kéo để đổi thứ tự, hoặc dùng phím mũi tên lên/xuống")}
      title={t("Kéo để đổi thứ tự")}
      className="shrink-0 cursor-grab rounded transition-opacity hover:opacity-70 active:cursor-grabbing"
      {...props}
    >
      <Image src="/images/admin/dots-six.svg" alt="" width={24} height={24} draggable={false} />
    </button>
  );
}
