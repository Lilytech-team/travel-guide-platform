"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { Select } from "@/components/ui/select";
import { addCost, formatCost, NO_COST, type Cost } from "@/lib/ai/pricing";
import { PAGE_SIZES } from "@/lib/admin/table";
import {
  MAX_BATCH,
  SETTING_LIMITS,
  type InternalLinkSettings,
  type LinkRow,
  type RunResult,
} from "@/lib/internal-links/types";
import { AdminButton } from "./admin-header";
import { useAdminIntlLocale, useAdminT } from "./admin-locale";
import { useAdminSite } from "./admin-site";
import { Card, Checkbox, Field, fieldClass, SearchInput, Switch } from "./admin-ui";
import { askConfirm } from "./confirm-dialog";
import { InternalLinkModal } from "./internal-link-modal";
import { PostStatusBadge } from "./post-table";
import { PageNav, PageSizeSelect } from "./table-pagination";

const th = "px-4 text-left text-xs font-medium text-[#616161]";
const td = "px-4";

type View = "" | "orphan" | "no-out" | "never";

const VIEW_OPTIONS: { value: View; label: string }[] = [
  { value: "", label: "Tất cả bài" },
  { value: "orphan", label: "Chưa có link vào" },
  { value: "no-out", label: "Chưa có link ra" },
  { value: "never", label: "Chưa gắn link lần nào" },
];

const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
};

const QUEUE_STATUS_LABEL: Record<QueueItem["status"], string> = {
  waiting: "Chờ",
  running: "Đang chạy",
  done: "Xong",
  failed: "Lỗi",
  skipped: "Đã bỏ qua",
};

type QueueItem = {
  id: string;
  title: string;
  status: "waiting" | "running" | "done" | "failed" | "skipped";
  message?: string;
};

function Stat({ label, value, note, onClick, active }: { label: string; value: number; note: string; onClick?: () => void; active?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-w-0 flex-col gap-0.5 rounded-lg border bg-white p-3 text-left sm:gap-1 sm:p-4 transition-colors hover:border-[#616161] ${
        active ? "border-[#303030]" : "border-[#e3e3e3]"
      }`}
    >
      <span className="text-xs leading-[17px] text-[#616161]">{label}</span>
      <span className="text-lg leading-[1.5] font-semibold text-[#303030] sm:text-xl sm:leading-[1.6]">{value}</span>
      <span className="truncate text-xs leading-[17px] text-[#8a8a8a]">{note}</span>
    </button>
  );
}

type Props = {
  rows: LinkRow[];
  settings: InternalLinkSettings;
  canRun: boolean;
  canSettings: boolean;
};

export function InternalLinkManager({ rows, settings, canRun, canSettings }: Props) {
  const t = useAdminT();
  const intlLocale = useAdminIntlLocale();
  const { timeZone } = useAdminSite();
  const dateFormat = useMemo(() => new Intl.DateTimeFormat(intlLocale, { ...DATE_OPTIONS, timeZone }), [intlLocale, timeZone]);
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [view, setView] = useState<View>("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState<number>(PAGE_SIZES[1]);
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState<LinkRow | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [running, setRunning] = useState(false);
  const [queueCost, setQueueCost] = useState<Cost>(NO_COST);
  const [error, setError] = useState("");
  const cancelled = useRef(false);

  const query = keyword.trim().toLowerCase();
  const matchesView = (row: LinkRow) =>
    view === "orphan" ? row.incoming === 0 : view === "no-out" ? row.outgoing === 0 : view === "never" ? !row.linkedAt : true;
  const filtered = rows.filter((row) => matchesView(row) && (!query || row.title.toLowerCase().includes(query)));
  const pageCount = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * size, current * size);
  const from = filtered.length === 0 ? 0 : (current - 1) * size + 1;
  const to = Math.min(current * size, filtered.length);

  const orphans = rows.filter((row) => row.incoming === 0).length;
  const noOut = rows.filter((row) => row.outgoing === 0).length;
  const never = rows.filter((row) => !row.linkedAt).length;
  const totalLinks = rows.reduce((sum, row) => sum + row.outgoing, 0);

  const chosen = selected.filter((id) => rows.some((row) => row.id === id));
  const allSelected = visible.length > 0 && visible.every((row) => chosen.includes(row.id));
  const someSelected = !allSelected && visible.some((row) => chosen.includes(row.id));
  const toggleAll = () => {
    const ids = visible.map((row) => row.id);
    setSelected(allSelected ? chosen.filter((id) => !ids.includes(id)) : [...new Set([...chosen, ...ids])]);
  };
  const toggleOne = (id: string) => setSelected(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id]);

  const pickView = (next: View) => {
    setView(next);
    setPage(1);
  };

  /** Chạy lần lượt từng bài; mỗi bài một request để xem được tiến độ và dừng giữa chừng. */
  const runQueue = async () => {
    if (running || chosen.length === 0) return;
    if (chosen.length > MAX_BATCH) {
      setError(t("Mỗi lần chỉ gắn tối đa {max} bài. Đang chọn {count} bài.", { max: MAX_BATCH, count: chosen.length }));
      return;
    }
    const items: QueueItem[] = chosen.map((id) => ({
      id,
      title: rows.find((row) => row.id === id)?.title ?? id,
      status: "waiting",
    }));
    const ok = await askConfirm({
      title: t("Gắn internal link cho {count} bài?", { count: items.length }),
      message: t(
        "AI sẽ chọn anchor và lưu link thẳng vào bài, không qua bước duyệt. Giữ tab này mở cho tới khi chạy xong.",
      ),
      confirmLabel: t("Bắt đầu gắn link"),
    });
    if (!ok) return;

    setError("");
    setQueue(items);
    setQueueCost(NO_COST);
    setRunning(true);
    cancelled.current = false;
    const update = (id: string, patch: Partial<QueueItem>) =>
      setQueue((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)));

    for (const [i, item] of items.entries()) {
      if (cancelled.current) {
        for (const rest of items.slice(i)) update(rest.id, { status: "skipped", message: t("Đã dừng") });
        break;
      }
      update(item.id, { status: "running" });
      const response = await fetch("/api/admin/internal-links/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: item.id }),
      }).catch(() => null);
      const data = (await response?.json().catch(() => null)) as (RunResult & { cost?: Cost; error?: string }) | null;
      if (!response?.ok || !data) {
        update(item.id, { status: "failed", message: data?.error ?? t("Lỗi kết nối.") });
        continue;
      }
      if (data.cost) setQueueCost((c) => addCost(c, data.cost!));
      const { byKind } = data;
      const parts = [
        byKind.related && t("{count} link ra", { count: byKind.related }),
        byKind.reverse && t("{count} link vào", { count: byKind.reverse }),
        byKind.homepage && t("trang chủ"),
        byKind.self && "self-link",
      ].filter(Boolean);
      update(item.id, {
        status: "done",
        message: [data.applied ? `+${data.applied}: ${parts.join(", ")}` : t("Không có link phù hợp"), ...data.warnings].join(" · "),
      });
      // Cập nhật số liệu trong bảng vài bài một lần
      if (i % 5 === 4) router.refresh();
    }
    setRunning(false);
    setSelected([]);
    router.refresh();
  };

  const doneCount = queue.filter((item) => item.status === "done" || item.status === "failed" || item.status === "skipped").length;

  return (
    <>
      <div className="grid grid-cols-2 gap-2.5 px-4 pt-4 sm:gap-[14px] lg:grid-cols-4">
        <Stat
          label={t("Tổng bài viết")}
          value={rows.length}
          note={t("{count} link giữa các bài", { count: totalLinks })}
          onClick={() => pickView("")}
          active={view === ""}
        />
        <Stat
          label={t("Chưa có link vào")}
          value={orphans}
          note={t("Chưa bài nào link tới")}
          onClick={() => pickView("orphan")}
          active={view === "orphan"}
        />
        <Stat
          label={t("Chưa có link ra")}
          value={noOut}
          note={t("Không link tới bài nào")}
          onClick={() => pickView("no-out")}
          active={view === "no-out"}
        />
        <Stat
          label={t("Chưa gắn lần nào")}
          value={never}
          note={t("Chưa chạy gắn link")}
          onClick={() => pickView("never")}
          active={view === "never"}
        />
      </div>

      <div className="flex flex-col gap-4 p-4">
        {showSettings && canSettings && <SettingsCard initial={settings} onClose={() => setShowSettings(false)} />}

        {queue.length > 0 && (
          <Card
            title={
              running
                ? t("Đang gắn link… {done}/{total}", { done: doneCount, total: queue.length })
                : t("Đã xong {count} bài", { count: queue.length })
            }
            subtitle={
              t("Chi phí AI: {cost}", { cost: formatCost(queueCost) }) +
              (running ? ` · ${t("Giữ trang này mở cho tới khi xong.")}` : "")
            }
            dense
            action={
              running ? (
                <AdminButton variant="neutral" onClick={() => (cancelled.current = true)}>
                  {t("Dừng")}
                </AdminButton>
              ) : (
                <AdminButton variant="neutral" onClick={() => setQueue([])}>
                  {t("Đóng")}
                </AdminButton>
              )
            }
          >
            <div className="h-1.5 overflow-hidden rounded-full bg-black/8">
              <div className="h-full bg-[#303030] transition-[width]" style={{ width: `${(doneCount / queue.length) * 100}%` }} />
            </div>
            <ul className="flex max-h-[260px] flex-col divide-y divide-black/8 overflow-y-auto font-roboto text-sm">
              {queue.map((item) => (
                <li key={item.id} className="flex items-start gap-3 py-2">
                  <span
                    className={`mt-0.5 shrink-0 rounded-full border px-2 py-0.5 text-xs ${
                      item.status === "done"
                        ? "border-[#81c784] bg-[#ebfaf1] text-[#29845a]"
                        : item.status === "failed"
                          ? "border-[#e57373] bg-[#fee9e8] text-[#8e0b21]"
                          : item.status === "running"
                            ? "border-[#8a8a8a] bg-[#f1f1f1] text-[#005bd3]"
                            : "border-[#e3e3e3] bg-[#f5f5f4] text-[#616161]"
                    }`}
                  >
                    {t(QUEUE_STATUS_LABEL[item.status])}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[#303030]">{item.title}</p>
                    {item.message && <p className="text-xs leading-[17px] text-[#616161]">{item.message}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-4 sm:flex-none">
            <SearchInput
              aria-label={t("Tìm bài viết")}
              placeholder={t("Tìm kiếm")}
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1);
              }}
              wrapperClassName="min-w-0 flex-1 sm:w-[320px] sm:flex-none"
            />
            <div className="w-[170px] shrink-0 sm:w-[220px]">
              {/* Select không điều khiển: dựng lại khi bấm thẻ thống kê để hiện đúng lựa chọn */}
              <Select
                key={view}
                name="view"
                options={VIEW_OPTIONS.map((option) => ({ ...option, label: t(option.label) }))}
                defaultValue={view}
                size="filter"
                onChange={(value) => pickView(value as View)}
              />
            </div>
          </div>
          <div className="flex items-center gap-3 max-sm:w-full max-sm:flex-wrap max-sm:[&>button]:flex-1 sm:ml-auto">
            {chosen.length > 0 && (
              <p className="font-roboto text-sm leading-5 text-[#616161] max-sm:w-full">
                {t("Đã chọn {count}", { count: chosen.length })} ·{" "}
                <button type="button" onClick={() => setSelected([])} className="text-[#005bd3] hover:underline">
                  {t("Bỏ chọn")}
                </button>
              </p>
            )}
            {canSettings && (
              <AdminButton variant="neutral" icon="/images/admin/gear.svg" onClick={() => setShowSettings((v) => !v)}>
                {t("Cài đặt")}
              </AdminButton>
            )}
            {canRun && (
              <AdminButton icon="/images/admin/link-white.svg" onClick={runQueue} disabled={running || chosen.length === 0}>
                {chosen.length ? t("Gắn link ({count})", { count: chosen.length }) : t("Gắn link")}
              </AdminButton>
            )}
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-[#c70a24]/30 bg-[#c70a24]/8 px-4 py-2.5 text-sm text-[#c70a24]">
            {error}
          </p>
        )}

        <div className="overflow-hidden rounded-xl bg-white shadow-card max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0">
          {/* Mobile: mỗi bài một thẻ, khỏi cuộn ngang */}
          <div className="sm:hidden">
            {canRun && visible.length > 0 && (
              <div className="flex h-12 items-center border-b border-[#e3e3e3] bg-[#f7f7f7] px-4 font-roboto text-sm text-black/70">
                <Checkbox checked={allSelected} indeterminate={someSelected} onChange={toggleAll} label={t("Chọn tất cả")} />
                <span className="ml-3">{t("Chọn tất cả trang này")}</span>
              </div>
            )}
            <ul className="divide-y divide-black/12 font-roboto text-sm text-[#303030]">
              {visible.map((row) => (
                <li key={row.id} className="flex gap-3 px-4 py-3">
                  {canRun && (
                    <div className="pt-0.5">
                      <Checkbox checked={chosen.includes(row.id)} onChange={() => toggleOne(row.id)} label={t("Chọn {title}", { title: row.title })} />
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <Link href={`/admin/posts/${row.id}`} className="line-clamp-2 leading-5 font-medium hover:text-[#005bd3]">
                      {row.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs leading-[17px] text-[#616161]">
                      <PostStatusBadge status={row.status} />
                      <span>
                        {t("Ra")} <b className="font-semibold text-[#303030]">{row.outgoing}</b>
                        {row.homepage && ` + ${t("trang chủ")}`}
                      </span>
                      <span className={row.incoming === 0 ? "rounded-full border border-[#ffb74d] bg-[#fff8ec] px-2 py-0.5 text-[#8a6116]" : ""}>
                        {t("Vào")} <b className="font-semibold">{row.incoming}</b>
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-xs leading-[17px]">
                      <span className="text-black/50">{row.linkedAt
                          ? t("Gắn lúc {time}", { time: dateFormat.format(new Date(row.linkedAt)) })
                          : t("Chưa gắn link")}</span>
                      <button
                        type="button"
                        onClick={() => setOpen(row)}
                        className="-my-2 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm whitespace-nowrap text-[#005bd3] active:bg-[#f1f1f1]"
                      >
                        <Image src="/images/admin/link-blue.svg" alt="" width={16} height={16} />
                        {canRun ? t("Xem & gắn") : t("Xem link")}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
              {visible.length === 0 && (
                <li className="py-10 text-center text-[#616161]">{rows.length === 0 ? t("Chưa có bài viết nào") : t("Không có bài phù hợp")}</li>
              )}
            </ul>
          </div>

          <div className="relative overflow-x-auto max-sm:hidden">
            <table className="w-full min-w-[960px] table-fixed font-roboto text-sm text-[#303030]">
              <thead className="bg-[#f7f7f7] leading-4">
                <tr className="h-10 border-b border-[#ebebeb]">
                  {canRun && (
                    <th className={`${th} w-[64px]`}>
                      <Checkbox checked={allSelected} indeterminate={someSelected} onChange={toggleAll} label={t("Chọn tất cả")} />
                    </th>
                  )}
                  <th className={th}>{t("Tên bài viết")}</th>
                  <th className={`${th} w-[150px]`}>{t("Trạng thái")}</th>
                  <th className={`${th} w-[100px]`}>{t("Link ra")}</th>
                  <th className={`${th} w-[100px]`}>{t("Link vào")}</th>
                  <th className={`${th} w-[170px]`}>{t("Gắn link lần cuối")}</th>
                  <th className={`${th} w-[120px]`}>
                    <span className="sr-only">{t("Thao tác")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="leading-5">
                {visible.map((row) => (
                  <tr key={row.id} className="h-14 border-b border-[#e3e3e3] last:border-b-0 hover:bg-black/2">
                    {canRun && (
                      <td className={td}>
                        <Checkbox checked={chosen.includes(row.id)} onChange={() => toggleOne(row.id)} label={t("Chọn {title}", { title: row.title })} />
                      </td>
                    )}
                    <td className={`${td} truncate`}>
                      <Link href={`/admin/posts/${row.id}`} className="hover:text-[#005bd3] hover:underline">
                        {row.title}
                      </Link>
                    </td>
                    <td className={td}>
                      <PostStatusBadge status={row.status} />
                    </td>
                    <td className={td}>
                      {row.outgoing}
                      {row.homepage && <span className="ml-1 text-xs text-[#8a8a8a]" title={t("Có link về trang chủ")}>
                          + {t("trang chủ")}
                        </span>}
                    </td>
                    <td className={td}>
                      {row.incoming === 0 ? (
                        <span className="rounded-full border border-[#ffb74d] bg-[#fff8ec] px-2 py-0.5 text-xs whitespace-nowrap text-[#8a6116]">0</span>
                      ) : (
                        row.incoming
                      )}
                    </td>
                    <td className={`${td} text-black/70`}>
                      {row.linkedAt ? dateFormat.format(new Date(row.linkedAt)) : <span className="text-[#8a8a8a]">{t("Chưa gắn")}</span>}
                    </td>
                    <td className={td}>
                      <button type="button" onClick={() => setOpen(row)} className="inline-flex items-center gap-1.5 whitespace-nowrap text-[#005bd3] hover:underline">
                        <Image src="/images/admin/link-blue.svg" alt="" width={16} height={16} />
                        {canRun ? t("Xem & gắn") : t("Xem link")}
                      </button>
                    </td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={canRun ? 7 : 6} className="py-10 text-center text-[#616161]">
                      {rows.length === 0 ? t("Chưa có bài viết nào") : t("Không có bài phù hợp")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e3e3e3] px-4 py-3">
            <PageSizeSelect
              value={size}
              onChange={(next) => {
                setSize(next);
                setPage(1);
              }}
            />
            <p className="font-roboto text-sm leading-5 text-[#616161]">
              {t("Hiển thị từ {from} đến {to} trong {total} kết quả", { from, to, total: filtered.length })}
            </p>
            <PageNav label={t("Phân trang bài viết")} page={current} pageCount={pageCount} onChange={setPage} />
          </div>
        </div>
      </div>

      {open && (
        <InternalLinkModal
          key={open.id}
          row={rows.find((row) => row.id === open.id) ?? open}
          canRun={canRun}
          onClose={() => setOpen(null)}
          onChanged={() => router.refresh()}
        />
      )}
    </>
  );
}

function SettingsCard({ initial, onClose }: { initial: InternalLinkSettings; onClose: () => void }) {
  const t = useAdminT();
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const set = <K extends keyof InternalLinkSettings>(key: K, next: InternalLinkSettings[K]) => setValue((v) => ({ ...v, [key]: next }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage(null);
    const response = await fetch("/api/admin/internal-links/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(value),
    }).catch(() => null);
    const data = await response?.json().catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      setMessage({ ok: false, text: typeof data?.error === "string" ? data.error : t("Không lưu được cài đặt.") });
      return;
    }
    setValue(data.settings);
    setMessage({ ok: true, text: t("Đã lưu cài đặt.") });
    router.refresh();
  };

  const number = (key: keyof typeof SETTING_LIMITS, label: string, hint: string, step = 1) => (
    <Field label={label} htmlFor={`link-${key}`} hint={hint}>
      <input
        id={`link-${key}`}
        type="number"
        inputMode="decimal"
        min={SETTING_LIMITS[key][0]}
        max={SETTING_LIMITS[key][1]}
        step={step}
        value={value[key]}
        onChange={(e) => set(key, Number(e.target.value))}
        className={fieldClass}
      />
    </Field>
  );

  const toggle = (key: "autoAfterAi" | "homepage" | "self", label: string, hint: string) => (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-[#e3e3e3] p-3">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium text-[#303030]">{label}</span>
        <span className="text-xs leading-[17px] text-[#616161]">{hint}</span>
      </div>
      <Switch checked={value[key]} onChange={(next) => set(key, next)} label={label} />
    </div>
  );

  return (
    <form onSubmit={save}>
      <Card
        title={t("Cài đặt internal link")}
        subtitle={t("Áp dụng cho nút Gắn link, gợi ý ở đây và hàng đợi viết bài AI.")}
        action={
          <button type="button" aria-label={t("Đóng cài đặt")} onClick={onClose} className="shrink-0 rounded-lg transition-opacity hover:opacity-70">
            <Image src="/images/admin/close.svg" alt="" width={24} height={24} />
          </button>
        }
      >
        <div className="grid gap-3 font-roboto lg:grid-cols-3">
          {toggle(
            "autoAfterAi",
            t("Tự gắn khi AI viết xong"),
            t("Hàng đợi AI gắn link ra và link vào ngay sau khi lưu bài."),
          )}
          {toggle("homepage", t("Link về trang chủ"), t("Tên thương hiệu trong bài thành link về trang chủ."))}
          {toggle("self", t("Self-link"), t("Từ khoá trỏ về chính bài. Ít giá trị SEO, nên để tắt."))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {number("related", t("Số link ra mỗi lần"), t("Tới bài liên quan, 0–5."))}
          {number("reverse", t("Số link vào mỗi lần"), t("Bài khác chèn link về bài này, 0–5."))}
          {number("maxIncoming", t("Tối đa link vào mỗi bài"), t("Đủ số này thì bài không nhận thêm."))}
          {number("minScore", t("Độ giống tối thiểu"), t("0.1–0.9. Cao hơn: ít link nhưng sát chủ đề hơn."), 0.05)}
        </div>
        <div className="flex items-center justify-end gap-3">
          {message && (
            <p role={message.ok ? "status" : "alert"} className={`font-roboto text-sm ${message.ok ? "text-[#29845a]" : "text-[#c70a24]"}`}>
              {message.text}
            </p>
          )}
          <AdminButton type="submit" icon="/images/admin/floppy.svg" disabled={busy}>
            {busy ? t("Đang lưu…") : t("Lưu cài đặt")}
          </AdminButton>
        </div>
      </Card>
    </form>
  );
}
