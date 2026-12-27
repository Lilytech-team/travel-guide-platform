"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Select } from "@/components/ui/select";
import { adminMessage, type AdminT } from "@/lib/admin/i18n";
import { formatCost } from "@/lib/ai/pricing";
import {
  AI_JOB_STATUS_LABEL,
  AI_LENGTH_LABEL,
  DEFAULT_AI_OPTIONS,
  MAX_AI_ROWS,
  type AiJobOptions,
  type AiJobRow,
  type AiJobStatus,
  type AiPostLength,
  type AiSheetRow,
} from "@/lib/posts/ai-queue-types";
import { MAX_ILLUSTRATIONS } from "@/lib/posts/ai-types";
import { AdminButton, AdminHeader } from "./admin-header";
import { useAdminIntlLocale, useAdminT } from "./admin-locale";
import { useAdminSite } from "./admin-site";
import { Checkbox, Switch } from "./admin-ui";
import { downloadAiTemplate, readAiSheet } from "./post-ai-xlsx";
import { internalLinkPosts } from "./post-ai";
import { exportPostsXlsx } from "./post-xlsx";
import { askConfirm } from "./confirm-dialog";

const th =
  "border-r border-[#ebebeb] px-4 text-left font-semibold last:border-r-0";
const td = "px-4 py-3 align-top";

type Category = { id: string; name: string; slug: string };

type Props = {
  categories: Category[];
  /** Tiêu đề (đã chuẩn hoá) của bài đã có và bài đang trong hàng đợi, để cảnh báo trùng. */
  takenTitles: string[];
  canPublish: boolean;
  initialJobs: AiJobRow[];
};

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .toLowerCase();

/** Một dòng của file sau khi đối chiếu chuyên mục và tiêu đề trùng. */
type Draft = AiSheetRow & {
  categoryId: string | null;
  errors: string[];
  warnings: string[];
};

function check(
  rows: AiSheetRow[],
  categories: Category[],
  taken: Set<string>,
  t: AdminT,
): Draft[] {
  const seen = new Set<string>();
  return rows.map((row) => {
    const errors: string[] = [];
    const warnings: string[] = [];
    if (!row.title) errors.push(t("Thiếu tiêu đề."));
    else if (row.title.length > 300) errors.push(t("Tiêu đề dài quá 300 ký tự."));
    const key = normalize(row.title);
    if (key && taken.has(key)) warnings.push(t("Đã có bài cùng tiêu đề."));
    else if (key && seen.has(key))
      warnings.push(t("Trùng tiêu đề với dòng khác trong file."));
    seen.add(key);

    let categoryId: string | null = null;
    if (row.category) {
      const wanted = normalize(row.category);
      const found = categories.find(
        (c) => normalize(c.name) === wanted || normalize(c.slug) === wanted,
      );
      if (found) categoryId = found.id;
      else
        warnings.push(
          t('Không có chuyên mục "{category}", dùng chuyên mục mặc định.', {
            category: row.category,
          }),
        );
    }
    return { ...row, categoryId, errors, warnings };
  });
}

async function send(
  body: unknown,
  t: AdminT,
): Promise<{ jobs: AiJobRow[]; added?: number }> {
  const response = await fetch("/api/admin/posts/ai-queue", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => null);
  const result = await response?.json().catch(() => null);
  if (!response?.ok || !result?.jobs)
    throw new Error(
      result?.error ?? t("Không kết nối được máy chủ. Vui lòng thử lại."),
    );
  return result;
}

function Alert({
  children,
  tone = "error",
}: {
  children: React.ReactNode;
  tone?: "error" | "success";
}) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-lg border px-4 py-2.5 font-roboto text-sm leading-5 ${
        tone === "error"
          ? "border-[#c70a24]/30 bg-[#c70a24]/8 text-[#c70a24]"
          : "border-[#81c784] bg-[#ebfaf1] text-[#29845a]"
      }`}
    >
      {children}
    </p>
  );
}

/** Nhóm nút chọn một giá trị */
function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string; disabled?: boolean }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex rounded-lg border border-[#8a8a8a] bg-white p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          disabled={option.disabled}
          onClick={() => onChange(option.value)}
          className={`min-w-0 flex-1 rounded-lg px-2 py-1.5 text-sm leading-5 font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
            value === option.value
              ? "bg-[#303030] text-white"
              : "text-[#4a4a4a] hover:bg-[#f1f1f1]"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function OptionRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div>
        <p className="text-sm leading-5 font-semibold text-[#303030]">{label}</p>
        {hint && <p className="text-xs leading-[17px] text-[#616161]">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

const STATUS_CLASS: Record<AiJobStatus, string> = {
  queued: "border-[#e3e3e3] bg-[#f5f5f5] text-[#4a4a4a]",
  running: "border-[#8a8a8a] bg-[#f1f1f1] text-[#005bd3]",
  done: "border-[#81c784] bg-[#ebfaf1] text-[#29845a]",
  failed: "border-[#e57373] bg-[#fee9e8] text-[#8e0b21]",
  cancelled: "border-[#e3e3e3] bg-white text-black/50",
};

function JobBadge({ status }: { status: AiJobStatus }) {
  const t = useAdminT();
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs leading-[17px] font-medium ${STATUS_CLASS[status]}`}
    >
      {status === "running" && (
        <span
          aria-hidden
          className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {t(AI_JOB_STATUS_LABEL[status])}
    </span>
  );
}

const clock = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const TIME_FORMAT: Intl.DateTimeFormatOptions = {
  hour: "2-digit",
  minute: "2-digit",
  day: "2-digit",
  month: "2-digit",
};

/** Chữ đầu của nhãn độ dài: "Ngắn", "Vừa", "Dài" (tiếng Anh: "Short", "Medium", "Long"). */
const lengthWord = (length: AiPostLength, t: AdminT) =>
  t(AI_LENGTH_LABEL[length]).split(" ")[0];

function optionSummary(o: AiJobOptions, t: AdminT) {
  return [
    lengthWord(o.length, t),
    o.cover ? t("ảnh bìa") : "",
    o.images ? t("{n} ảnh", { n: o.images }) : "",
    o.translate ? "SR" : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

const FILTERS: { value: AiJobStatus | ""; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "running", label: "Đang viết" },
  { value: "queued", label: "Đang chờ" },
  { value: "done", label: "Đã xong" },
  { value: "failed", label: "Lỗi" },
  { value: "cancelled", label: "Đã huỷ" },
];

/**
 * Viết bài hàng loạt bằng AI: nhập file Excel tiêu đề + chuyên mục, chọn tuỳ
 * chọn rồi đưa vào hàng đợi. Máy chủ viết lần lượt; trang tự cập nhật tiến độ.
 */
export function PostAiQueue({
  categories,
  takenTitles,
  canPublish,
  initialJobs,
}: Props) {
  const t = useAdminT();
  const intlLocale = useAdminIntlLocale();
  const { timeZone } = useAdminSite();
  const timeFormat = useMemo(
    () => new Intl.DateTimeFormat(intlLocale, { ...TIME_FORMAT, timeZone }),
    [intlLocale, timeZone],
  );
  const [jobs, setJobs] = useState(initialJobs);
  const [options, setOptions] = useState<AiJobOptions>(DEFAULT_AI_OPTIONS);
  const [defaultCategory, setDefaultCategory] = useState("");
  const [fileName, setFileName] = useState("");
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [filter, setFilter] = useState<AiJobStatus | "">("");
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [dragging, setDragging] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const input = useRef<HTMLInputElement>(null);

  const active = jobs.some(
    (job) => job.status === "queued" || job.status === "running",
  );

  // Còn bài chờ hoặc đang viết thì hỏi tiến độ mỗi 3 giây
  useEffect(() => {
    if (!active) return;
    const poll = setInterval(async () => {
      const response = await fetch("/api/admin/posts/ai-queue", {
        cache: "no-store",
      }).catch(() => null);
      const result = await response?.json().catch(() => null);
      if (response?.ok && result?.jobs) setJobs(result.jobs);
    }, 3000);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(tick);
    };
  }, [active]);

  const set = <K extends keyof AiJobOptions>(key: K, value: AiJobOptions[K]) =>
    setOptions({ ...options, [key]: value });

  const openFile = async (file: File | undefined) => {
    if (!file || busy) return;
    setError("");
    setNotice("");
    if (!/\.xlsx$/i.test(file.name))
      return setError(t("Hãy chọn file Excel có đuôi .xlsx."));
    setBusy("read");
    try {
      const rows = await readAiSheet(file, t);
      if (rows.length === 0) throw new Error(t("File không có dòng nào."));
      if (rows.length > MAX_AI_ROWS)
        throw new Error(
          t(
            "File có {rows} dòng, mỗi lần tối đa {max} bài. Hãy tách thành nhiều file.",
            { rows: rows.length, max: MAX_AI_ROWS },
          ),
        );
      const checked = check(rows, categories, new Set(takenTitles), t);
      setFileName(file.name);
      setDrafts(checked);
      setPicked(
        checked.filter((d) => d.errors.length === 0).map((d) => d.line),
      );
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : t("Không đọc được file."),
      );
    } finally {
      setBusy("");
      if (input.current) input.current.value = "";
    }
  };

  const clearFile = () => {
    setDrafts([]);
    setPicked([]);
    setFileName("");
  };

  const enqueue = async () => {
    const rows = drafts.filter(
      (d) => picked.includes(d.line) && d.errors.length === 0,
    );
    if (busy || rows.length === 0) return;
    setError("");
    setBusy("enqueue");
    try {
      const result = await send({
        action: "enqueue",
        options,
        rows: rows.map((d) => ({
          title: d.title,
          keyword: d.keyword,
          note: d.note,
          categoryId: d.categoryId ?? defaultCategory,
        })),
      }, t);
      setJobs(result.jobs);
      setNotice(
        t(
          "Đã đưa {n} bài vào hàng đợi. AI sẽ viết lần lượt, bạn có thể đóng trang này.",
          { n: result.added ?? rows.length },
        ),
      );
      setFilter("");
      clearFile();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : t("Không đưa được vào hàng đợi."),
      );
    } finally {
      setBusy("");
    }
  };

  const act = async (action: "cancel" | "retry" | "remove", ids: string[]) => {
    if (busy || ids.length === 0) return;
    if (
      action === "remove" &&
      !(await askConfirm({
        title: t("Xóa {n} dòng khỏi hàng đợi?", { n: ids.length }),
        message: t("Bài đã viết vẫn được giữ."),
        confirmLabel: t("Xóa"),
        danger: true,
      }))
    )
      return;
    setError("");
    setBusy(action);
    try {
      const result = await send({ action, ids }, t);
      setJobs(result.jobs);
      setSelected(selected.filter((id) => !ids.includes(id)));
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : t("Không thực hiện được."),
      );
    } finally {
      setBusy("");
    }
  };

  const exportDone = async (ids: string[]) => {
    const postIds = jobs
      .filter((job) => ids.includes(job.id) && job.postId)
      .map((job) => job.postId!);
    if (busy || postIds.length === 0) return;
    setError("");
    setBusy("export");
    const failure = await exportPostsXlsx(postIds, t);
    setBusy("");
    if (failure) setError(failure);
  };

  // Gắn internal link cho các bài đã viết: link trang chủ (tên thương hiệu),
  // self-link (từ khoá) và tối đa 3 bài liên quan. Gọi AI nên có thể mất ít phút.
  const internalLink = async (ids: string[]) => {
    const items = jobs
      .filter((job) => ids.includes(job.id) && job.status === "done" && job.postId)
      .map((job) => ({ postId: job.postId!, keyword: job.keyword || "" }));
    if (busy || items.length === 0) return;
    setError("");
    setNotice("");
    setBusy("internal-link");
    try {
      const { results } = await internalLinkPosts(items, t);
      const ok = results.filter((r) => r.ok);
      const links = ok.reduce((sum, r) => sum + r.applied, 0);
      const failed = results.filter((r) => !r.ok);
      const parts = [
        t("Đã gắn {links} link cho {ok}/{total} bài.", {
          links,
          ok: ok.length,
          total: results.length,
        }),
      ];
      if (failed.length)
        parts.push(
          t("{n} bài lỗi: {titles}.", {
            n: failed.length,
            titles: failed.map((r) => r.title || r.postId).join(", "),
          }),
        );
      setNotice(parts.join(" "));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Không gắn được internal link."));
    }
    setBusy("");
  };

  const template = async () => {
    setBusy("template");
    await downloadAiTemplate(t).catch(() =>
      setError(t("Không tạo được file mẫu.")),
    );
    setBusy("");
  };

  const valid = drafts.filter((d) => d.errors.length === 0);
  const allPicked =
    valid.length > 0 && valid.every((d) => picked.includes(d.line));
  const pickedCount = valid.filter((d) => picked.includes(d.line)).length;

  const count = (status: AiJobStatus) =>
    jobs.filter((job) => job.status === status).length;
  const visible = jobs.filter((job) => !filter || job.status === filter);
  const chosen = selected.filter((id) => jobs.some((job) => job.id === id));
  const chosenJobs = jobs.filter((job) => chosen.includes(job.id));
  const allSelected =
    visible.length > 0 && visible.every((job) => chosen.includes(job.id));
  const totalUsd = jobs.reduce((sum, job) => sum + job.usd, 0);
  const totalTokens = jobs.reduce((sum, job) => sum + job.tokens, 0);

  const categoryOptions = [
    { value: "", label: t("Không có chuyên mục") },
    ...categories.map((c) => ({ value: c.id, label: c.name })),
  ];
  // Gợi ý dưới ô thả file: tách bản dịch tại `{link}` và `{column}` để chèn phần gạch chân, in đậm.
  const pickHint = t(
    "hoặc {link}. Cột bắt buộc: {column}. Không bắt buộc: Chuyên mục, Từ khoá, Ghi chú cho AI. Tối đa {n} bài mỗi lần.",
    { n: MAX_AI_ROWS },
  ).split(/\{link\}|\{column\}/);

  const categoryName = (id: string | null) =>
    categories.find((c) => c.id === id)?.name;

  return (
    <>
      <AdminHeader
        title={t("Viết bài bằng AI")}
        subtitle={t("Nhập tiêu đề từ Excel, AI tự viết từng bài")}
        backHref="/admin/posts"
      >
        <AdminButton
          variant="outline"
          icon="/images/admin/download.svg"
          disabled={!!busy}
          onClick={template}
        >
          {t("Tải file mẫu")}
        </AdminButton>
        {drafts.length > 0 && (
          <AdminButton
            icon="/images/admin/plus.svg"
            disabled={!!busy || pickedCount === 0}
            onClick={enqueue}
          >
            {busy === "enqueue"
              ? t("Đang đưa vào hàng đợi…")
              : t("Viết {n} bài", { n: pickedCount })}
          </AdminButton>
        )}
      </AdminHeader>

      <div className="flex flex-col gap-4 p-4">
        {error && <Alert>{error}</Alert>}
        {notice && <Alert tone="success">{notice}</Alert>}

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div className="flex min-w-0 flex-col gap-4">
            {drafts.length === 0 ? (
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
                  dragging
                    ? "border-[#303030] bg-[#f1f1f1]"
                    : "border-black/20 bg-white hover:border-[#616161]"
                } ${busy ? "pointer-events-none opacity-60" : ""}`}
              >
                <span className="flex size-14 items-center justify-center rounded-full bg-[#f1f1f1]">
                  <Image
                    src="/images/admin/file-plus.svg"
                    alt=""
                    width={32}
                    height={32}
                    className="opacity-80"
                  />
                </span>
                <span className="text-base leading-6 font-semibold text-[#303030]">
                  {busy === "read"
                    ? t("Đang đọc file…")
                    : t("Kéo thả file Excel danh sách tiêu đề vào đây")}
                </span>
                <span className="max-w-[520px] font-roboto text-sm leading-5 text-[#616161]">
                  {pickHint[0]}
                  <span className="text-[#005bd3] underline">
                    {t("chọn file .xlsx")}
                  </span>
                  {pickHint[1]}
                  <strong>{t("Tiêu đề")}</strong>
                  {pickHint[2]}
                </span>
                <input
                  ref={input}
                  type="file"
                  accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  className="sr-only"
                  onChange={(e) => openFile(e.target.files?.[0])}
                />
              </label>
            ) : (
              <div className="overflow-hidden rounded-xl bg-white shadow-card max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3e3e3] px-4 py-3">
                  <p className="font-roboto text-sm leading-5 text-[#616161]">
                    {t("File")} <strong className="text-[#303030]">{fileName}</strong> ·{" "}
                    {t("{n} dòng · đã chọn {picked}", {
                      n: drafts.length,
                      picked: pickedCount,
                    })}
                  </p>
                  <button
                    type="button"
                    onClick={clearFile}
                    disabled={!!busy}
                    className="font-roboto text-sm text-[#005bd3] hover:underline disabled:opacity-50"
                  >
                    {t("Chọn file khác")}
                  </button>
                </div>
                <div className="relative overflow-x-auto">
                  <table className="w-full min-w-[760px] table-fixed font-roboto text-sm text-[#303030]">
                    <thead className="bg-[#f7f7f7] leading-[22px]">
                      <tr className="h-12 border-b border-[#ebebeb]">
                        <th className={`${th} w-[96px]`}>
                          <div className="flex items-center gap-3">
                            <Checkbox
                              checked={allPicked}
                              indeterminate={!allPicked && pickedCount > 0}
                              onChange={() =>
                                setPicked(
                                  allPicked ? [] : valid.map((d) => d.line),
                                )
                              }
                              label={t("Chọn tất cả")}
                            />
                            {t("Dòng")}
                          </div>
                        </th>
                        <th className={th}>{t("Tiêu đề")}</th>
                        <th className={`${th} w-[160px]`}>{t("Chuyên mục của bài")}</th>
                        <th className={`${th} w-[240px]`}>{t("Kiểm tra")}</th>
                      </tr>
                    </thead>
                    <tbody className="leading-5">
                      {drafts.map((d) => {
                        const ok = d.errors.length === 0;
                        const on = picked.includes(d.line);
                        const category = categoryName(
                          d.categoryId ?? defaultCategory,
                        );
                        return (
                          <tr
                            key={d.line}
                            className={`border-b border-[#e3e3e3] last:border-b-0 ${ok ? "" : "bg-[#fee9e8]/60"}`}
                          >
                            <td className={td}>
                              <div className="flex items-center gap-3">
                                {ok ? (
                                  <Checkbox
                                    checked={on}
                                    onChange={() =>
                                      setPicked(
                                        on
                                          ? picked.filter((l) => l !== d.line)
                                          : [...picked, d.line],
                                      )
                                    }
                                    label={t("Chọn dòng {line}", { line: d.line })}
                                  />
                                ) : (
                                  <span
                                    aria-hidden
                                    className="size-6 shrink-0 rounded border-2 border-black/20 bg-[#f1f1f1]"
                                  />
                                )}
                                <span className="text-[#616161]">{d.line}</span>
                              </div>
                            </td>
                            <td className={td}>
                              <p
                                className={`font-medium ${d.title ? "" : "text-[#8a8a8a] italic"}`}
                              >
                                {d.title || t("(không có tiêu đề)")}
                              </p>
                              {(d.keyword || d.note) && (
                                <p className="mt-0.5 text-xs leading-[17px] text-black/50">
                                  {d.keyword && t("Từ khoá: {keyword}", { keyword: d.keyword })}
                                  {d.keyword && d.note && " · "}
                                  {d.note && t("Ghi chú: {note}", { note: d.note })}
                                </p>
                              )}
                            </td>
                            <td className={td}>
                              {category ?? (
                                <span className="text-[#8a8a8a]">{t("Chưa có")}</span>
                              )}
                            </td>
                            <td className={td}>
                              {ok && d.warnings.length === 0 && (
                                <span className="text-[#29845a]">{t("Hợp lệ")}</span>
                              )}
                              <ul className="flex flex-col gap-1 text-xs leading-[17px]">
                                {d.errors.map((m) => (
                                  <li key={m} className="text-[#8e0b21]">
                                    ● {m}
                                  </li>
                                ))}
                                {d.warnings.map((m) => (
                                  <li key={m} className="text-[#8a6116]">
                                    ▲ {m}
                                  </li>
                                ))}
                              </ul>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <section className="flex flex-col gap-4 rounded-xl bg-white shadow-card p-4">
            <h2 className="text-base leading-6 font-semibold text-[#303030]">
              {t("Tuỳ chọn viết bài")}
            </h2>
            <OptionRow label={t("Độ dài bài")}>
              <Segmented<AiPostLength>
                label={t("Độ dài bài")}
                value={options.length}
                onChange={(v) => set("length", v)}
                options={(Object.keys(AI_LENGTH_LABEL) as AiPostLength[]).map(
                  (value) => ({
                    value,
                    label: lengthWord(value, t),
                  }),
                )}
              />
            </OptionRow>
            <OptionRow
              label={t("Ảnh minh hoạ trong bài")}
              hint={t("AI vẽ và chèn vào các mục chính, kèm alt và chú thích")}
            >
              <Segmented<number>
                label={t("Số ảnh minh hoạ")}
                value={options.images}
                onChange={(v) => set("images", v)}
                options={Array.from(
                  { length: MAX_ILLUSTRATIONS + 1 },
                  (_, n) => ({ value: n, label: n ? String(n) : t("Không vẽ ảnh") }),
                )}
              />
            </OptionRow>
            <div className="flex items-center justify-between gap-4">
              <OptionRow label={t("Ảnh bìa")} hint={t("Vẽ ảnh bìa theo tiêu đề")}>
                {null}
              </OptionRow>
              <Switch
                checked={options.cover}
                onChange={(v) => set("cover", v)}
                label={t("Vẽ ảnh bìa")}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <OptionRow
                label={t("Bản tiếng Anh")}
                hint={t("Dịch thêm sang tiếng Anh cho trang /en")}
              >
                {null}
              </OptionRow>
              <Switch
                checked={options.translate}
                onChange={(v) => set("translate", v)}
                label={t("Dịch tiếng Anh")}
              />
            </div>
            <OptionRow
              label={t("Sau khi viết xong")}
              hint={
                canPublish ? undefined : t("Bạn không có quyền xuất bản trực tiếp")
              }
            >
              <Segmented<AiJobOptions["status"]>
                label={t("Trạng thái bài sau khi viết")}
                value={options.status}
                onChange={(v) => set("status", v)}
                options={[
                  { value: "draft", label: t("Bản nháp") },
                  { value: "pending", label: t("Chờ duyệt") },
                  {
                    value: "published",
                    label: t("Xuất bản"),
                    disabled: !canPublish,
                  },
                ]}
              />
            </OptionRow>
            <OptionRow
              label={t("Chuyên mục mặc định")}
              hint={t("Cho dòng để trống hoặc không khớp chuyên mục")}
            >
              <Select
                name="defaultCategory"
                size="field"
                options={categoryOptions}
                defaultValue=""
                onChange={setDefaultCategory}
              />
            </OptionRow>
            <p className="rounded-lg bg-[#f5f5f5] px-3 py-2 font-roboto text-xs leading-[17px] text-[#616161]">
              {t(
                "Mỗi bài mất khoảng {minutes} phút. AI viết 2 bài cùng lúc, chạy trên máy chủ nên đóng trang vẫn tiếp tục.",
                { minutes: options.length === "long" ? "2–3" : "1–2" },
              )}
            </p>
          </section>
        </div>

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl leading-[30px] font-medium text-[#303030]">
              {t("Hàng đợi")}
            </h2>
            {totalTokens > 0 && (
              <p className="font-roboto text-xs leading-[17px] text-[#616161]">
                {t("Tổng chi phí AI:")}{" "}
                {formatCost({ usd: totalUsd, tokens: totalTokens })}
              </p>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 max-sm:-mx-4 max-sm:px-4">
            {FILTERS.map((f) => {
              const n = f.value ? count(f.value) : jobs.length;
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFilter(f.value)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm leading-5 font-medium transition-colors ${
                    filter === f.value
                      ? "border-[#303030] bg-[#303030] text-white"
                      : "border-[#e3e3e3] bg-white text-[#4a4a4a] hover:border-black/30"
                  }`}
                >
                  {t(f.label)}
                  <span
                    className={
                      filter === f.value ? "text-white/80" : "text-black/40"
                    }
                  >
                    {n}
                  </span>
                </button>
              );
            })}
          </div>

          {chosen.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#8a8a8a] bg-[#f1f1f1] px-4 py-2 font-roboto text-sm">
              <span className="mr-auto text-[#4a4a4a]">
                {t("Đã chọn {n}", { n: chosen.length })} ·{" "}
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="text-[#005bd3] hover:underline"
                >
                  {t("Bỏ chọn")}
                </button>
              </span>
              {chosenJobs.some((j) => j.status === "done" && j.postId) && (
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={() => exportDone(chosen)}
                  className="font-medium text-[#005bd3] hover:underline disabled:opacity-50"
                >
                  {busy === "export" ? t("Đang xuất…") : t("Xuất Excel")}
                </button>
              )}
              {chosenJobs.some((j) => j.status === "done" && j.postId) && (
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={() => internalLink(chosen)}
                  className="font-medium text-[#005bd3] hover:underline disabled:opacity-50"
                >
                  {busy === "internal-link" ? t("Đang gắn link…") : t("Internal link")}
                </button>
              )}
              {chosenJobs.some(
                (j) => j.status === "failed" || j.status === "cancelled",
              ) && (
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={() => act("retry", chosen)}
                  className="font-medium text-[#005bd3] hover:underline disabled:opacity-50"
                >
                  {t("Viết lại")}
                </button>
              )}
              {chosenJobs.some(
                (j) => j.status === "queued" || j.status === "running",
              ) && (
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={() => act("cancel", chosen)}
                  className="font-medium text-[#8a6116] hover:underline disabled:opacity-50"
                >
                  {t("Huỷ")}
                </button>
              )}
              {chosenJobs.some((j) => j.status !== "running") && (
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={() => act("remove", chosen)}
                  className="font-medium text-[#8e0b21] hover:underline disabled:opacity-50"
                >
                  {t("Xoá khỏi danh sách")}
                </button>
              )}
            </div>
          )}

          {visible.length === 0 ? (
            <p className="rounded-xl bg-white shadow-card px-4 py-10 text-center font-roboto text-sm text-[#616161]">
              {jobs.length === 0
                ? t("Chưa có bài nào trong hàng đợi. Nhập file Excel ở trên để bắt đầu.")
                : t("Không có bài nào ở mục này.")}
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl bg-white shadow-card max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0">
              <div className="relative overflow-x-auto">
                <table className="w-full min-w-[900px] table-fixed font-roboto text-sm text-[#303030]">
                  <thead className="bg-[#f7f7f7] leading-[22px]">
                    <tr className="h-12 border-b border-[#ebebeb]">
                      <th className={`${th} w-[56px]`}>
                        <Checkbox
                          checked={allSelected}
                          indeterminate={
                            !allSelected &&
                            visible.some((j) => chosen.includes(j.id))
                          }
                          onChange={() =>
                            setSelected(
                              allSelected
                                ? chosen.filter(
                                    (id) => !visible.some((j) => j.id === id),
                                  )
                                : [
                                    ...new Set([
                                      ...chosen,
                                      ...visible.map((j) => j.id),
                                    ]),
                                  ],
                            )
                          }
                          label={t("Chọn tất cả")}
                        />
                      </th>
                      <th className={th}>{t("Bài viết")}</th>
                      <th className={`${th} w-[150px]`}>{t("Chuyên mục của bài")}</th>
                      <th className={`${th} w-[230px]`}>{t("Trạng thái")}</th>
                      <th className={`${th} w-[130px]`}>{t("Chi phí")}</th>
                      <th className={`${th} w-[120px]`}>
                        <span className="sr-only">{t("Thao tác")}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="leading-5">
                    {visible.map((job) => {
                      const on = chosen.includes(job.id);
                      const started = job.startedAt
                        ? Date.parse(job.startedAt)
                        : 0;
                      const took =
                        job.finishedAt && started
                          ? Date.parse(job.finishedAt) - started
                          : 0;
                      return (
                        <tr
                          key={job.id}
                          className="border-b border-[#e3e3e3] last:border-b-0 hover:bg-black/2"
                        >
                          <td className={td}>
                            <Checkbox
                              checked={on}
                              onChange={() =>
                                setSelected(
                                  on
                                    ? chosen.filter((id) => id !== job.id)
                                    : [...chosen, job.id],
                                )
                              }
                              label={t("Chọn {title}", { title: job.title })}
                            />
                          </td>
                          <td className={td}>
                            {job.postId ? (
                              <Link
                                href={`/admin/posts/${job.postId}`}
                                className="font-medium hover:text-[#005bd3] hover:underline"
                              >
                                {job.title}
                              </Link>
                            ) : (
                              <p className="font-medium">{job.title}</p>
                            )}
                            <p className="mt-0.5 text-xs leading-[17px] text-black/50">
                              {optionSummary(job.options, t)}
                              {job.keyword &&
                                ` · ${t("Từ khoá: {keyword}", { keyword: job.keyword })}`}
                              {` · ${timeFormat.format(new Date(job.createdAt))}`}
                              {job.createdBy && ` · ${job.createdBy}`}
                            </p>
                            {job.error && (
                              <p className="mt-1 text-xs leading-[17px] text-[#8e0b21]">
                                ● {adminMessage(t, job.error)}
                              </p>
                            )}
                            {job.warning && (
                              <p className="mt-1 text-xs leading-[17px] whitespace-pre-line text-[#8a6116]">
                                ▲ {adminMessage(t, job.warning)}
                              </p>
                            )}
                            {job.status === "done" && !job.postId && (
                              <p className="mt-1 text-xs leading-[17px] text-black/50">
                                {t("Bài đã bị xoá.")}
                              </p>
                            )}
                          </td>
                          <td className={td}>
                            {job.category || (
                              <span className="text-[#8a8a8a]">{t("Chưa có")}</span>
                            )}
                          </td>
                          <td className={td}>
                            <div className="flex flex-col items-start gap-1">
                              <JobBadge status={job.status} />
                              {job.status === "running" && (
                                <span className="text-xs leading-[17px] text-[#616161]">
                                  {adminMessage(t, job.step || "Bắt đầu")}…{" "}
                                  {started > 0 && clock(now - started)}
                                </span>
                              )}
                              {took > 0 && job.status === "done" && (
                                <span className="text-xs leading-[17px] text-black/50">
                                  {t("Viết trong {time}", { time: clock(took) })}
                                </span>
                              )}
                            </div>
                          </td>
                          <td
                            className={`${td} text-xs leading-[17px] text-[#616161]`}
                          >
                            {job.tokens > 0
                              ? formatCost({ usd: job.usd, tokens: job.tokens })
                              : "—"}
                          </td>
                          <td className={td}>
                            <div className="flex flex-col items-start gap-1 text-sm">
                              {job.postId && (
                                <Link
                                  href={`/admin/posts/${job.postId}`}
                                  className="text-[#005bd3] hover:underline"
                                >
                                  {t("Xem bài")}
                                </Link>
                              )}
                              {(job.status === "failed" ||
                                job.status === "cancelled") && (
                                <button
                                  type="button"
                                  disabled={!!busy}
                                  onClick={() => act("retry", [job.id])}
                                  className="text-[#005bd3] hover:underline disabled:opacity-50"
                                >
                                  {t("Viết lại")}
                                </button>
                              )}
                              {(job.status === "queued" ||
                                job.status === "running") && (
                                <button
                                  type="button"
                                  disabled={!!busy}
                                  onClick={() => act("cancel", [job.id])}
                                  className="text-[#8a6116] hover:underline disabled:opacity-50"
                                >
                                  {t("Huỷ")}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        <Link
          href="/admin/posts/import"
          className="self-start font-roboto text-sm text-[#005bd3] hover:underline"
        >
          {t("Đã có nội dung viết sẵn? Nhập bài viết hoàn chỉnh từ Excel")}
        </Link>
      </div>
    </>
  );
}
