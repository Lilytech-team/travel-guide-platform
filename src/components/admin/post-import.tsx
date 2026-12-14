"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PostBlock } from "@/components/post-article";
import type { AdminT } from "@/lib/admin/i18n";
import { MAX_IMPORT_ROWS, type PostImportCreated, type PostImportPreview, type PostSheetRow } from "@/lib/posts/xlsx";
import { AdminButton, AdminHeader } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { Checkbox } from "./admin-ui";
import { PostStatusBadge } from "./post-table";
import { downloadPostTemplate, exportPostsXlsx, readPostSheet } from "./post-xlsx";
import { useModalExit } from "./use-modal-exit";

const th = "border-r border-[#e0e0e0] px-4 text-left font-semibold last:border-r-0";
const td = "px-4 py-3 align-top";

type ImportResponse = { previews: PostImportPreview[]; created: PostImportCreated[]; error?: string };

async function sendRows(mode: "check" | "create", rows: PostSheetRow[], t: AdminT) {
  const response = await fetch("/api/admin/posts/import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode, rows }),
  }).catch(() => null);
  const result = (await response?.json().catch(() => null)) as ImportResponse | null;
  if (!response?.ok || !result?.previews) {
    throw new Error(result?.error ?? t("Không kết nối được máy chủ. Vui lòng thử lại."));
  }
  return result;
}

function Alert({ children, tone = "error" }: { children: React.ReactNode; tone?: "error" | "success" }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl border px-4 py-2.5 font-roboto text-sm leading-5 ${
        tone === "error"
          ? "border-[#d32f2f]/30 bg-[#d32f2f]/8 text-[#d32f2f]"
          : "border-[#81c784] bg-[#f4faf5] text-[#2e7d32]"
      }`}
    >
      {children}
    </p>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-black/12 bg-white p-4">
      <p className="text-xs leading-[17px] text-black/60">{label}</p>
      <p className={`text-xl leading-[1.6] font-semibold ${tone ?? "text-black/90"}`}>{value}</p>
    </div>
  );
}

/**
 * Nhập nhiều bài viết từ file Excel: chọn file, xem lại từng bài với lỗi/cảnh báo,
 * chọn bài cần tạo, rồi xuất các bài vừa tạo ra Excel.
 */
type Busy = "" | "read" | "check" | "create" | "export" | "template";

export function PostImport() {
  const t = useAdminT();
  const [step, setStep] = useState<"upload" | "review" | "done">("upload");
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<PostSheetRow[]>([]);
  const [previews, setPreviews] = useState<PostImportPreview[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [created, setCreated] = useState<PostImportCreated[]>([]);
  const [failed, setFailed] = useState<PostImportPreview[]>([]);
  const [exportIds, setExportIds] = useState<string[]>([]);
  const [viewing, setViewing] = useState<PostImportPreview | null>(null);
  const [busy, setBusy] = useState<Busy>("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const reset = () => {
    setStep("upload");
    setRows([]);
    setPreviews([]);
    setSelected([]);
    setCreated([]);
    setFailed([]);
    setError("");
  };

  const openFile = async (file: File | undefined) => {
    if (!file || busy) return;
    setError("");
    if (!/\.xlsx$/i.test(file.name)) return setError(t("Hãy chọn file Excel có đuôi .xlsx."));
    setBusy("read");
    try {
      const sheet = await readPostSheet(file, t);
      if (sheet.length === 0) throw new Error(t("File không có dòng bài viết nào."));
      if (sheet.length > MAX_IMPORT_ROWS) {
        throw new Error(
          t("File có {rows} dòng, mỗi lần nhập tối đa {max} bài. Hãy tách thành nhiều file.", {
            rows: sheet.length,
            max: MAX_IMPORT_ROWS,
          }),
        );
      }
      setBusy("check");
      const result = await sendRows("check", sheet, t);
      setFileName(file.name);
      setRows(sheet);
      setPreviews(result.previews);
      setSelected(result.previews.filter((p) => p.errors.length === 0).map((p) => p.line));
      setStep("review");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : t("Không đọc được file."));
    } finally {
      setBusy("");
      if (input.current) input.current.value = "";
    }
  };

  const createSelected = async () => {
    if (busy || selected.length === 0) return;
    setError("");
    setBusy("create");
    try {
      const result = await sendRows(
        "create",
        rows.filter((row) => selected.includes(row.line)),
        t,
      );
      setCreated(result.created);
      setExportIds(result.created.map((post) => post.id));
      setFailed(result.previews.filter((p) => p.errors.length > 0));
      setStep("done");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : t("Không tạo được bài viết."));
    } finally {
      setBusy("");
    }
  };

  const exportSelected = async () => {
    if (busy || exportIds.length === 0) return;
    setError("");
    setBusy("export");
    const failure = await exportPostsXlsx(exportIds, t);
    setBusy("");
    if (failure) setError(failure);
  };

  const template = async () => {
    setBusy("template");
    await downloadPostTemplate(t).catch(() => setError(t("Không tạo được file mẫu.")));
    setBusy("");
  };

  const valid = previews.filter((p) => p.errors.length === 0);
  const warned = valid.filter((p) => p.warnings.length > 0).length;
  const selectable = valid.map((p) => p.line);
  const allSelected = selectable.length > 0 && selectable.every((line) => selected.includes(line));

  const busyLabel = {
    "": "",
    read: t("Đang đọc file…"),
    check: t("Đang kiểm tra bài viết…"),
    create: t("Đang tạo {n} bài viết…", { n: selected.length }),
    export: t("Đang xuất file…"),
    template: t("Đang tạo file mẫu…"),
  }[busy];

  // Chuỗi có phần in đậm/gạch chân: tách bản dịch tại chỗ giữ chỗ `{link}`, `{button}`.
  const pickHint = t("hoặc {link} từ máy, tối đa {n} bài mỗi lần", { n: MAX_IMPORT_ROWS }).split("{link}");
  const stepOne = t('Bấm {button}, điền mỗi bài viết một dòng. Sheet "{sheet}" giải thích từng cột.', {
    sheet: t("Hướng dẫn"),
  }).split("{button}");

  const createdIds = created.map((post) => post.id);
  const allExport = createdIds.length > 0 && createdIds.every((id) => exportIds.includes(id));

  return (
    <>
      <AdminHeader title={t("Nhập bài viết từ Excel")} backHref="/admin/posts">
        {step === "upload" && (
          <AdminButton variant="outline" icon="/images/admin/download.svg" disabled={!!busy} onClick={template}>
            {t("Tải file mẫu")}
          </AdminButton>
        )}
        {step === "review" && (
          <>
            <AdminButton variant="neutral" disabled={!!busy} onClick={reset}>
              {t("Chọn file khác")}
            </AdminButton>
            <AdminButton icon="/images/admin/plus.svg" disabled={!!busy || selected.length === 0} onClick={createSelected}>
              {busy === "create" ? busyLabel : t("Tạo {n} bài viết", { n: selected.length })}
            </AdminButton>
          </>
        )}
        {step === "done" && (
          <>
            <AdminButton variant="neutral" disabled={!!busy} onClick={reset}>
              {t("Nhập file khác")}
            </AdminButton>
            <AdminButton icon="/images/admin/download.svg" disabled={!!busy || exportIds.length === 0} onClick={exportSelected}>
              {busy === "export" ? busyLabel : t("Xuất Excel ({n})", { n: exportIds.length })}
            </AdminButton>
          </>
        )}
      </AdminHeader>

      <div className="flex flex-col gap-4 p-4">
        {error && <Alert>{error}</Alert>}

        {step === "upload" && (
          <>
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
              className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
                dragging ? "border-[#2563eb] bg-[#eff6ff]" : "border-black/20 bg-white hover:border-[#2563eb]/60"
              } ${busy ? "pointer-events-none opacity-60" : ""}`}
            >
              <span className="flex size-14 items-center justify-center rounded-full bg-[#eff6ff]">
                <Image src="/images/admin/file-plus.svg" alt="" width={32} height={32} className="opacity-80" />
              </span>
              <span className="text-base leading-6 font-semibold text-black/90">
                {busyLabel || t("Kéo thả file Excel vào đây")}
              </span>
              {!busy && (
                <span className="font-roboto text-sm leading-5 text-black/60">
                  {pickHint[0]}
                  <span className="text-[#2563eb] underline">{t("chọn file .xlsx")}</span>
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

            <div className="rounded-2xl border border-black/12 bg-white p-4 font-roboto text-sm leading-6 text-black/73 sm:p-6">
              <p className="mb-2 font-sans text-base font-semibold text-black/90">{t("Cách nhập")}</p>
              <ol className="list-decimal space-y-1 pl-5">
                <li>
                  {stepOne[0]}
                  <strong>{t("Tải file mẫu")}</strong>
                  {stepOne[1]}
                </li>
                <li>{t('Cột Nội dung nhận văn bản thường (dòng trống tách đoạn, "## " là tiêu đề) hoặc HTML.')}</li>
                <li>{t("Chọn file để kiểm tra. Bài có lỗi sẽ được đánh dấu, bạn chọn những bài muốn tạo.")}</li>
                <li>{t("Sau khi tạo có thể xuất các bài ra Excel. File xuất cũng dùng để nhập lại được.")}</li>
              </ol>
            </div>
          </>
        )}

        {step === "review" && (
          <>
            <p className="font-roboto text-sm leading-5 text-black/60">
              {t("File")} <strong className="text-black/90">{fileName}</strong>.{" "}
              {t('Chưa có bài nào được tạo: chọn bài rồi bấm "Tạo bài viết".')}
            </p>
            <div className="grid grid-cols-2 gap-[14px] sm:grid-cols-4">
              <Stat label={t("Tổng số dòng")} value={previews.length} />
              <Stat label={t("Hợp lệ")} value={valid.length} tone="text-[#2e7d32]" />
              <Stat label={t("Có cảnh báo")} value={warned} tone="text-[#b45309]" />
              <Stat label={t("Có lỗi (không tạo được)")} value={previews.length - valid.length} tone="text-[#c62828]" />
            </div>

            <div className="overflow-hidden rounded-2xl border border-black/12 bg-white max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0">
              <div className="relative overflow-x-auto">
                <table className="w-full min-w-[1040px] table-fixed font-roboto text-sm text-black/90">
                  <thead className="bg-[#f2f2f2] leading-[22px]">
                    <tr className="h-14 border-b border-[#e0e0e0]">
                      <th className={`${th} w-[110px]`}>
                        <div className="flex items-center gap-4">
                          <Checkbox
                            checked={allSelected}
                            indeterminate={!allSelected && selected.length > 0}
                            onChange={() => setSelected(allSelected ? [] : selectable)}
                            label={t("Chọn tất cả bài hợp lệ")}
                          />
                          {t("Dòng")}
                        </div>
                      </th>
                      <th className={th}>{t("Bài viết")}</th>
                      <th className={`${th} w-[150px]`}>{t("Chuyên mục")}</th>
                      <th className={`${th} w-[140px]`}>{t("Trạng thái")}</th>
                      <th className={`${th} w-[120px]`}>{t("Ngày đăng")}</th>
                      <th className={`${th} w-[300px]`}>{t("Kiểm tra")}</th>
                      <th className={`${th} w-[80px]`}>
                        <span className="sr-only">{t("Xem")}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="leading-5">
                    {previews.map((p) => {
                      const ok = p.errors.length === 0;
                      const checked = selected.includes(p.line);
                      return (
                        <tr
                          key={p.line}
                          className={`border-b border-black/12 last:border-b-0 ${ok ? "hover:bg-black/2" : "bg-[#fdf3f3]/60"}`}
                        >
                          <td className={td}>
                            <div className="flex items-center gap-4">
                              {ok ? (
                                <Checkbox
                                  checked={checked}
                                  onChange={() =>
                                    setSelected(checked ? selected.filter((l) => l !== p.line) : [...selected, p.line])
                                  }
                                  label={t("Chọn dòng {line}", { line: p.line })}
                                />
                              ) : (
                                <span
                                  aria-hidden
                                  title={t("Dòng có lỗi, không tạo được")}
                                  className="size-6 shrink-0 rounded border-2 border-black/20 bg-black/4"
                                />
                              )}
                              <span className="text-black/60">{p.line}</span>
                            </div>
                          </td>
                          <td className={td}>
                            <p className={`line-clamp-2 font-medium ${p.title ? "" : "text-black/38 italic"}`}>
                              {p.title || t("(không có tiêu đề)")}
                            </p>
                            {p.slug && <p className="truncate text-xs leading-[17px] text-black/50">/{p.slug}</p>}
                          </td>
                          <td className={td}>{p.category || <span className="text-black/38">{t("Chưa có")}</span>}</td>
                          <td className={td}>
                            <PostStatusBadge status={p.status} />
                          </td>
                          <td className={td}>{p.publishedAt.split("-").reverse().join("/")}</td>
                          <td className={td}>
                            {p.errors.length === 0 && p.warnings.length === 0 && (
                              <span className="text-[#2e7d32]">{t("Hợp lệ")}</span>
                            )}
                            <ul className="flex flex-col gap-1 text-xs leading-[17px]">
                              {p.errors.map((message) => (
                                <li key={message} className="text-[#c62828]">
                                  ● {message}
                                </li>
                              ))}
                              {p.warnings.map((message) => (
                                <li key={message} className="text-[#b45309]">
                                  ▲ {message}
                                </li>
                              ))}
                            </ul>
                          </td>
                          <td className={td}>
                            <button
                              type="button"
                              onClick={() => setViewing(p)}
                              className="text-[#2563eb] transition-opacity hover:underline hover:opacity-80"
                            >
                              {t("Xem")}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {step === "done" && (
          <>
            <Alert tone="success">
              {t("Đã tạo {n} bài viết từ file {file}.", { n: created.length, file: fileName })}
              {failed.length > 0 && ` ${t("{n} dòng không tạo được (xem bên dưới).", { n: failed.length })}`}
            </Alert>

            {created.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-black/12 bg-white max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0">
                <div className="relative overflow-x-auto">
                  <table className="w-full min-w-[720px] table-fixed font-roboto text-sm text-black/90">
                    <thead className="bg-[#f2f2f2] leading-[22px]">
                      <tr className="h-14 border-b border-[#e0e0e0]">
                        <th className={`${th} w-[110px]`}>
                          <div className="flex items-center gap-4">
                            <Checkbox
                              checked={allExport}
                              indeterminate={!allExport && exportIds.length > 0}
                              onChange={() => setExportIds(allExport ? [] : createdIds)}
                              label={t("Chọn tất cả để xuất")}
                            />
                            {t("Dòng")}
                          </div>
                        </th>
                        <th className={th}>{t("Bài viết đã tạo")}</th>
                        <th className={`${th} w-[260px]`}>Slug</th>
                        <th className={`${th} w-[90px]`}>
                          <span className="sr-only">{t("Sửa")}</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="leading-5">
                      {created.map((post) => {
                        const checked = exportIds.includes(post.id);
                        return (
                          <tr key={post.id} className="h-14 border-b border-black/12 last:border-b-0 hover:bg-black/2">
                            <td className={td}>
                              <div className="flex items-center gap-4">
                                <Checkbox
                                  checked={checked}
                                  onChange={() =>
                                    setExportIds(checked ? exportIds.filter((id) => id !== post.id) : [...exportIds, post.id])
                                  }
                                  label={t("Chọn {title}", { title: post.title })}
                                />
                                <span className="text-black/60">{post.line}</span>
                              </div>
                            </td>
                            <td className={`${td} truncate`}>
                              <Link href={`/admin/posts/${post.id}`} className="hover:text-[#2563eb] hover:underline">
                                {post.title}
                              </Link>
                            </td>
                            <td className={`${td} truncate text-black/60`}>/{post.slug}</td>
                            <td className={td}>
                              <Link
                                href={`/admin/posts/${post.id}`}
                                aria-label={t("Sửa {title}", { title: post.title })}
                                className="inline-block transition-opacity hover:opacity-70"
                              >
                                <Image src="/images/admin/pencil.svg" alt="" width={24} height={24} />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {failed.length > 0 && (
              <div className="rounded-2xl border border-[#e57373] bg-white p-4 font-roboto text-sm leading-5">
                <p className="mb-2 font-semibold text-[#c62828]">{t("Dòng không tạo được")}</p>
                <ul className="flex flex-col gap-1">
                  {failed.map((p) => (
                    <li key={p.line}>
                      {t("Dòng {line}:", { line: p.line })} {p.title || t("(không có tiêu đề)")} · {p.errors.join(" ")}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Link href="/admin/posts" className="self-start font-roboto text-sm text-[#2563eb] hover:underline">
              {t("Về danh sách bài viết")}
            </Link>
          </>
        )}
      </div>

      {viewing && <PreviewModal post={viewing} onClose={() => setViewing(null)} />}
    </>
  );
}

/** Xem trước một bài như khi đăng: ảnh bìa, mô tả và thân bài đã lọc. */
function PreviewModal({ post, onClose }: { post: PostImportPreview; onClose: () => void }) {
  const t = useAdminT();
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const exitRef = useModalExit<HTMLDivElement>();
  return createPortal(
    <div
      ref={exitRef}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto animate-fade-in bg-black/20 backdrop-blur-[5px] sm:bg-white/50 sm:px-4 sm:py-10"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-preview-title"
        className="w-full max-w-[760px] rounded-t-2xl bg-white max-sm:mt-auto max-sm:max-h-[90dvh] max-sm:overflow-y-auto max-sm:animate-sheet-up sm:animate-pop-in sm:rounded-2xl shadow-[0_7px_8px_-4px_rgba(0,0,0,0.2),0_12px_17px_2px_rgba(0,0,0,0.14),0_5px_22px_4px_rgba(0,0,0,0.12)]"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 rounded-t-2xl border-b border-black/12 bg-white px-4 py-3 sm:px-6 sm:py-4">
          <p className="font-roboto text-sm leading-5 text-black/60">{t("Xem trước · dòng {line}", { line: post.line })}</p>
          <button type="button" aria-label={t("Đóng")} onClick={onClose} className="shrink-0 rounded-lg transition-opacity hover:opacity-70">
            <Image src="/images/admin/close.svg" alt="" width={24} height={24} />
          </button>
        </div>
        <article className="flex flex-col gap-4 px-4 pt-4 pb-[max(24px,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <PostStatusBadge status={post.status} />
            {post.category && (
              <span className="inline-flex rounded-full border border-black/12 bg-[#f0f0f0] px-3 py-1 text-xs leading-[17px]">
                {post.category}
              </span>
            )}
            <span className="font-roboto text-xs text-black/60">
              {post.publishedAt.split("-").reverse().join("/")}
              {post.author && ` · ${post.author}`}
              {post.hasEn && ` · ${t("có bản tiếng Anh")}`}
            </span>
          </div>
          <h2 id="import-preview-title" className="text-2xl leading-[1.4] font-semibold text-black/90">
            {post.title || t("(không có tiêu đề)")}
          </h2>
          {post.excerpt && <p className="text-base leading-6 text-black/60">{post.excerpt}</p>}
          {post.cover && (
            <Image src={post.cover} alt="" width={760} height={400} unoptimized className="w-full rounded-xl object-cover" />
          )}
          {post.content.length > 0 ? (
            <div className="flex flex-col gap-4 text-black/90">
              {post.content.map((block, index) => (
                <PostBlock key={index} block={block} />
              ))}
            </div>
          ) : (
            <p className="text-black/38 italic">{t("Bài chưa có nội dung.")}</p>
          )}
        </article>
      </div>
    </div>,
    document.body,
  );
}
