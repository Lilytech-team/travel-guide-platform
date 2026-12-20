"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { AdminT } from "@/lib/admin/i18n";
import {
  MAX_GUIDE_IMPORT_ROWS,
  type GuideImportPreview,
  type GuideImportResult,
  type GuideSheetRow,
} from "@/lib/guides/xlsx";
import { AdminButton } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { Badge } from "./admin-ui";
import { downloadGuideTemplate, readGuideSheet } from "./guide-xlsx";
import { useModalExit } from "./use-modal-exit";

const th = "px-3 py-2 text-left text-xs font-medium text-[#616161]";
const td = "px-3 py-2.5 align-top";

async function sendRows(mode: "check" | "create", rows: GuideSheetRow[], t: AdminT) {
  const response = await fetch("/api/admin/guides/import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode, rows }),
  }).catch(() => null);
  const result = (await response?.json().catch(() => null)) as (GuideImportResult & { error?: string }) | null;
  if (!response?.ok || !result?.previews) {
    throw new Error(result?.error ?? t("Không kết nối được máy chủ. Vui lòng thử lại."));
  }
  return result;
}

type Busy = "" | "read" | "check" | "create" | "template";

/**
 * Nhập hướng dẫn viên từ Excel: tải file mẫu, chọn file, xem trước từng dòng
 * (tạo mới / cập nhật / lỗi), rồi nhập các dòng hợp lệ.
 */
export function GuideImport({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const t = useAdminT();
  const [rows, setRows] = useState<GuideSheetRow[]>([]);
  const [previews, setPreviews] = useState<GuideImportPreview[] | null>(null);
  const [fileName, setFileName] = useState("");
  const [done, setDone] = useState<GuideImportResult | null>(null);
  const [busy, setBusy] = useState<Busy>("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const exitRef = useModalExit<HTMLDivElement>();

  const valid = previews?.filter((preview) => preview.errors.length === 0) ?? [];
  const failed = previews?.filter((preview) => preview.errors.length > 0) ?? [];

  const openFile = async (file: File | undefined) => {
    if (!file || busy) return;
    setError("");
    if (!/\.xlsx$/i.test(file.name)) return setError(t("Hãy chọn file Excel có đuôi .xlsx."));
    setBusy("read");
    try {
      const sheet = await readGuideSheet(file, t);
      if (sheet.length === 0) throw new Error(t("File không có dòng hướng dẫn viên nào."));
      if (sheet.length > MAX_GUIDE_IMPORT_ROWS) {
        throw new Error(
          t("File có {rows} dòng, mỗi lần nhập tối đa {max} hướng dẫn viên. Hãy tách thành nhiều file.", {
            rows: sheet.length,
            max: MAX_GUIDE_IMPORT_ROWS,
          }),
        );
      }
      setBusy("check");
      const result = await sendRows("check", sheet, t);
      setRows(sheet);
      setFileName(file.name);
      setPreviews(result.previews);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : t("Không đọc được file."));
    } finally {
      setBusy("");
      if (input.current) input.current.value = "";
    }
  };

  const importRows = async () => {
    if (busy || valid.length === 0) return;
    setError("");
    setBusy("create");
    try {
      const lines = new Set(valid.map((preview) => preview.line));
      const result = await sendRows(
        "create",
        rows.filter((row) => lines.has(row.line)),
        t,
      );
      setDone(result);
      onDone();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : t("Không nhập được. Vui lòng thử lại."));
    } finally {
      setBusy("");
    }
  };

  const template = async () => {
    if (busy) return;
    setBusy("template");
    await downloadGuideTemplate(t).catch(() => setError(t("Không tạo được file mẫu. Vui lòng thử lại.")));
    setBusy("");
  };

  const reset = () => {
    setPreviews(null);
    setRows([]);
    setDone(null);
    setError("");
  };

  const busyLabel = { "": "", read: t("Đang đọc file…"), check: t("Đang kiểm tra…"), create: t("Đang nhập…"), template: "" }[busy];
  const pickHint = t("hoặc {link} từ máy, tối đa {n} hướng dẫn viên mỗi lần", { n: MAX_GUIDE_IMPORT_ROWS }).split("{link}");

  return createPortal(
    <div
      ref={exitRef}
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto animate-fade-in bg-black/20 backdrop-blur-[5px] sm:bg-white/50 sm:px-4 sm:py-10 sm:pt-16"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-import-title"
        className="w-full max-w-[860px] rounded-t-2xl bg-white max-sm:mt-auto max-sm:animate-sheet-up sm:animate-pop-in sm:rounded-xl shadow-[0_7px_8px_-4px_rgba(0,0,0,0.2),0_12px_17px_2px_rgba(0,0,0,0.14),0_5px_22px_4px_rgba(0,0,0,0.12)]"
      >
        <div className="flex items-center justify-between gap-4 px-4 pt-4 pb-1 sm:px-6 sm:pt-6 sm:pb-4">
          <h2 id="guide-import-title" className="text-xl leading-8 font-semibold text-[#303030] sm:text-2xl">
            {t("Nhập hướng dẫn viên từ Excel")}
          </h2>
          <button type="button" aria-label={t("Đóng")} onClick={onClose} className="shrink-0 rounded-lg transition-opacity hover:opacity-70">
            <Image src="/images/admin/close.svg" alt="" width={24} height={24} />
          </button>
        </div>

        <div className="flex flex-col gap-4 px-4 pt-2 pb-6 font-roboto text-sm leading-5 text-[#303030] sm:px-6">
          {done ? (
            <p role="status" className="rounded-lg border border-[#81c784] bg-[#ebfaf1] px-4 py-3 text-[#29845a]">
              {t("Đã nhập xong: {created} hồ sơ mới, {updated} hồ sơ được cập nhật.", {
                created: done.created,
                updated: done.updated,
              })}
            </p>
          ) : previews ? (
            <>
              <p className="text-[#616161]">
                {t("File {file}: {ok} dòng hợp lệ, {bad} dòng lỗi (sẽ bị bỏ qua).", {
                  file: fileName,
                  ok: valid.length,
                  bad: failed.length,
                })}
              </p>
              <div className="max-h-[420px] overflow-auto rounded-lg border border-[#e3e3e3]">
                <table className="w-full min-w-[720px] table-fixed text-sm">
                  <thead className="sticky top-0 bg-[#f7f7f7]">
                    <tr className="border-b border-[#ebebeb]">
                      <th className={`${th} w-[56px]`}>{t("Dòng")}</th>
                      <th className={`${th} w-[22%]`}>{t("Họ và tên")}</th>
                      <th className={`${th} w-[30%]`}>{t("Đường dẫn")}</th>
                      <th className={`${th} w-[96px]`}>{t("Kết quả")}</th>
                      <th className={th}>{t("Ghi chú")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previews.map((preview) => (
                      <tr key={preview.line} className="border-b border-[#ebebeb] last:border-b-0">
                        <td className={td}>{preview.line}</td>
                        <td className={`${td} font-medium`}>{preview.name || "—"}</td>
                        <td className={`${td} break-words text-[#616161]`}>{preview.slug ? `/guides/${preview.slug}` : "—"}</td>
                        <td className={td}>
                          {preview.errors.length ? (
                            <Badge tone="critical">{t("Lỗi")}</Badge>
                          ) : preview.action === "update" ? (
                            <Badge tone="info">{t("Cập nhật")}</Badge>
                          ) : (
                            <Badge tone="success">{t("Tạo mới")}</Badge>
                          )}
                        </td>
                        <td className={td}>
                          {preview.errors.map((message) => (
                            <p key={message} className="text-[#c70a24]">
                              {message}
                            </p>
                          ))}
                          {preview.warnings.map((message) => (
                            <p key={message} className="text-[#8a6100]">
                              {message}
                            </p>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-3 rounded-lg bg-[#f7f7f7] p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[#4a4a4a]">
                  {t(
                    "Tải file mẫu, điền mỗi hướng dẫn viên một dòng rồi chọn file để nhập. File xuất từ trang này cũng nhập lại được: dòng có Đường dẫn trùng hồ sơ đã có sẽ cập nhật hồ sơ đó.",
                  )}
                </p>
                <AdminButton variant="neutral" icon="/images/admin/download.svg" onClick={template} disabled={!!busy} className="shrink-0">
                  {t("Tải file mẫu")}
                </AdminButton>
              </div>
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  openFile(e.dataTransfer.files[0]);
                }}
                className={`flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  dragging ? "border-[#303030] bg-[#f1f1f1]" : "border-black/20 bg-white hover:border-[#616161]"
                } ${busy && busy !== "template" ? "pointer-events-none opacity-60" : ""}`}
              >
                <span className="flex size-14 items-center justify-center rounded-full bg-[#f1f1f1]">
                  <Image src="/images/admin/file-plus.svg" alt="" width={32} height={32} className="opacity-80" />
                </span>
                <span className="font-sans text-base leading-6 font-semibold">{busyLabel || t("Kéo thả file Excel vào đây")}</span>
                {!busyLabel && (
                  <span className="text-[#616161]">
                    {pickHint[0]}
                    <span className="text-[#005bd3] underline">{t("chọn file .xlsx")}</span>
                    {pickHint[1]}
                  </span>
                )}
                <input
                  ref={input}
                  type="file"
                  accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  className="sr-only"
                  onChange={(e) => openFile(e.target.files?.[0])}
                />
              </label>
            </>
          )}

          {error && (
            <p role="alert" className="rounded-lg border border-[#c70a24]/30 bg-[#c70a24]/8 px-4 py-2.5 text-[#c70a24]">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#e3e3e3] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6">
          {done ? (
            <AdminButton onClick={onClose}>{t("Xong")}</AdminButton>
          ) : previews ? (
            <>
              <AdminButton variant="neutral" onClick={reset} disabled={!!busy}>
                {t("Chọn file khác")}
              </AdminButton>
              <AdminButton onClick={importRows} disabled={!!busy || valid.length === 0}>
                {busy === "create" ? busyLabel : t("Nhập {n} hồ sơ", { n: valid.length })}
              </AdminButton>
            </>
          ) : (
            <AdminButton variant="neutral" onClick={onClose}>
              {t("Hủy bỏ")}
            </AdminButton>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
