"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useAdminT } from "./admin-locale";

type ImageUploadProps = {
  value: string | null;
  onChange: (url: string | null) => void;
  onUploading: (uploading: boolean) => void;
  onError: (message: string) => void;
  /** Mô tả ảnh xem trước */
  alt?: string;
  /** Kích thước và khoảng đệm của khung kéo thả */
  className?: string;
  /** Cho chọn file SVG (logo) */
  svg?: boolean;
  /** Dung lượng tối đa (byte): vượt thì báo lỗi ngay, không tải lên */
  maxBytes?: number;
};

const RASTER_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

/** Tải ảnh lên ngay khi chọn; form chỉ gửi URL đã lưu. */
export function ImageUpload({
  value,
  onChange,
  onUploading,
  onError,
  alt,
  className = "px-6 py-10",
  svg = false,
  maxBytes,
}: ImageUploadProps) {
  const t = useAdminT();
  const inputRef = useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const preview = localPreview ?? value;
  const types = svg ? [...RASTER_TYPES, "image/svg+xml"] : RASTER_TYPES;

  // Thu hồi URL tạm của ảnh chọn từ máy khi đổi ảnh hoặc rời trang
  useEffect(() => {
    if (!localPreview) return;
    return () => URL.revokeObjectURL(localPreview);
  }, [localPreview]);

  const pick = async (file?: File) => {
    if (!file) return;
    // Kéo thả không bị giới hạn bởi `accept` của ô chọn file
    if (!types.includes(file.type)) {
      onError(t("Định dạng ảnh không được hỗ trợ."));
      return;
    }
    if (maxBytes && file.size > maxBytes) {
      onError(t("Ảnh quá lớn (tối đa {mb} MB).", { mb: Math.round(maxBytes / 1024 / 1024) }));
      return;
    }
    setLocalPreview(URL.createObjectURL(file));
    setUploading(true);
    onUploading(true);
    onError("");

    const body = new FormData();
    body.append("file", file);
    const response = await fetch("/api/admin/upload", {
      method: "POST",
      body,
    }).catch(() => null);
    const result = await response?.json().catch(() => null);

    setUploading(false);
    onUploading(false);
    setLocalPreview(null);
    if (inputRef.current) inputRef.current.value = "";
    if (!response?.ok || typeof result?.url !== "string") {
      onError(typeof result?.error === "string" ? result.error : t("Không tải được ảnh lên. Vui lòng thử lại."));
      return;
    }
    onChange(result.url);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        pick(e.dataTransfer.files[0]);
      }}
      className={`flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-[#303030] text-center transition-colors ${
        dragging ? "bg-[#f1f1f1]!" : ""
      } ${className}`}
    >
      {preview ? (
        <div className="relative size-[118px]">
          <Image
            src={preview}
            alt={alt ?? t("Ảnh")}
            fill
            unoptimized
            className={`rounded-lg object-contain transition-opacity ${uploading ? "opacity-50" : ""}`}
          />
          {!uploading && (
            <button
              type="button"
              aria-label={t("Xóa ảnh")}
              onClick={() => onChange(null)}
              className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-black/75"
            >
              <Image src="/images/admin/x.svg" alt="" width={12} height={12} />
            </button>
          )}
        </div>
      ) : (
        <>
          <p className="text-sm leading-5 text-[#303030]">{t("Kéo và thả file ảnh vào đây")}</p>
          <p className="text-sm leading-5 text-[#616161]">{t("hoặc")}</p>
        </>
      )}
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-2 rounded-lg border border-[#e3e3e3] bg-white px-2.5 py-1.5 font-roboto text-sm leading-5 font-medium text-[#303030] transition-colors hover:bg-[#f1f1f1] disabled:opacity-50"
      >
        <Image src="/images/admin/plus-dark.svg" alt="" width={20} height={20} />
        {uploading ? t("Đang tải lên…") : t("Chọn file từ máy")}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={types.join(",")}
        className="hidden"
        onChange={(e) => pick(e.target.files?.[0])}
      />
    </div>
  );
}
