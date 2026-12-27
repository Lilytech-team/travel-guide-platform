"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { formatCost, type Cost } from "@/lib/ai/pricing";
import { LINK_KIND_LABEL, type LinkDetail, type LinkProposal, type LinkRow } from "@/lib/internal-links/types";
import { AdminButton } from "./admin-header";
import { useAdminT } from "./admin-locale";
import { Checkbox } from "./admin-ui";
import { askConfirm, type ConfirmOptions } from "./confirm-dialog";
import { useModalExit } from "./use-modal-exit";

const KIND_CLASS: Record<LinkProposal["kind"], string> = {
  homepage: "border-[#8a8a8a] bg-[#f1f1f1] text-[#005bd3]",
  self: "border-[#e3e3e3] bg-[#f5f5f4] text-black/70",
  related: "border-[#81c784] bg-[#ebfaf1] text-[#29845a]",
  reverse: "border-[#ffb74d] bg-[#fff8ec] text-[#8a6116]",
};

async function request<T>(url: string, init: RequestInit, fallback: string): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json" },
  }).catch(() => null);
  const data = await response?.json().catch(() => null);
  if (!response?.ok) throw new Error(typeof data?.error === "string" ? data.error : fallback);
  return data as T;
}

/** Tô đậm anchor trong đoạn ngữ cảnh. */
function Highlight({ text, anchor }: { text: string; anchor: string }) {
  const t = useAdminT();
  const idx = text.toLowerCase().indexOf(anchor.toLowerCase());
  if (!text) return <span className="text-[#8a8a8a]">{t("Không đọc được đoạn văn.")}</span>;
  if (idx < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-[#f1f1f1] px-0.5 font-medium text-[#005bd3]">{text.slice(idx, idx + anchor.length)}</mark>
      {text.slice(idx + anchor.length)}
    </>
  );
}

type Props = {
  row: LinkRow;
  canRun: boolean;
  onClose: () => void;
  /** Bài đã đổi (áp dụng hoặc gỡ link): trang cha tải lại số liệu. */
  onChanged: () => void;
};

/** Xem link hiện có của một bài, gỡ link, và tạo gợi ý mới để duyệt trước khi lưu. */
export function InternalLinkModal({ row, canRun, onClose, onChanged }: Props) {
  const t = useAdminT();
  const [tab, setTab] = useState<"suggest" | "current">(canRun ? "suggest" : "current");
  const [detail, setDetail] = useState<LinkDetail | null>(null);
  const [proposals, setProposals] = useState<LinkProposal[] | null>(null);
  const [checked, setChecked] = useState<boolean[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [cost, setCost] = useState<Cost | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const loadDetail = async () => {
    try {
      setDetail(await request<LinkDetail>(`/api/admin/internal-links/${row.id}`, { method: "GET" }, t("Không tải được danh sách link.")));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Không tải được danh sách link."));
    }
  };

  useEffect(() => {
    let alive = true;
    const fallback = t("Không tải được danh sách link.");
    request<LinkDetail>(`/api/admin/internal-links/${row.id}`, { method: "GET" }, fallback)
      .then((data) => alive && setDetail(data))
      .catch((e) => alive && setError(e instanceof Error ? e.message : fallback));
    return () => {
      alive = false;
    };
  }, [row.id, t]);

  const suggest = async () => {
    if (busy) return;
    setBusy("suggest");
    setError("");
    setNotice("");
    try {
      const data = await request<{ proposals: LinkProposal[]; warnings: string[]; cost: Cost }>(
        "/api/admin/internal-links/plan",
        { method: "POST", body: JSON.stringify({ postId: row.id }) },
        t("Không tạo được gợi ý."),
      );
      setProposals(data.proposals);
      setChecked(data.proposals.map(() => true));
      setWarnings(data.warnings);
      setCost(data.cost);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Không tạo được gợi ý."));
    }
    setBusy("");
  };

  const apply = async () => {
    const chosen = (proposals ?? []).filter((_, i) => checked[i]);
    if (busy || !chosen.length) return;
    setBusy("apply");
    setError("");
    try {
      const data = await request<{ applied: number; changedPosts: number }>(
        "/api/admin/internal-links/apply",
        { method: "POST", body: JSON.stringify({ postId: row.id, proposals: chosen }) },
        t("Không lưu được link."),
      );
      setNotice(
        data.applied
          ? t("Đã chèn {applied} link vào {posts} bài.", { applied: data.applied, posts: data.changedPosts })
          : t("Không chèn được link nào (anchor không còn trong bài hoặc link đã có)."),
      );
      setProposals(null);
      setWarnings([]);
      onChanged();
      await loadDetail();
      setTab("current");
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Không lưu được link."));
    }
    setBusy("");
  };

  /** Gỡ link trong bài `postId`: tới `href`, hoặc mọi link nội bộ khi `href` rỗng. */
  const remove = async (postId: string, href: string | null, ask: ConfirmOptions) => {
    if (busy || !(await askConfirm({ confirmLabel: t("Gỡ link"), danger: true, ...ask }))) return;
    setBusy("remove");
    setError("");
    setNotice("");
    try {
      const data = await request<{ removed: number }>(
        `/api/admin/internal-links/${postId}`,
        { method: "DELETE", body: JSON.stringify(href ? { href } : { all: true }) },
        t("Không gỡ được link."),
      );
      setNotice(t("Đã gỡ {count} link.", { count: data.removed }));
      onChanged();
      await loadDetail();
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Không gỡ được link."));
    }
    setBusy("");
  };

  const selectedCount = checked.filter(Boolean).length;
  const exitRef = useModalExit<HTMLDivElement>();

  const tabClass = (active: boolean) =>
    `h-10 border-b-2 px-1 font-roboto text-sm transition-colors ${
      active ? "border-[#303030] font-medium text-[#005bd3]" : "border-transparent text-[#616161] hover:text-[#303030]"
    }`;

  return createPortal(
    <div
      ref={exitRef}
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto animate-fade-in bg-black/20 backdrop-blur-[5px] sm:bg-white/50 sm:px-4 sm:py-10"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="link-modal-title"
        className="flex w-full max-w-[860px] flex-col rounded-t-2xl bg-white max-sm:mt-auto max-sm:max-h-[92dvh] max-sm:animate-sheet-up sm:animate-pop-in sm:rounded-xl shadow-[0_7px_8px_-4px_rgba(0,0,0,0.2),0_12px_17px_2px_rgba(0,0,0,0.14),0_5px_22px_4px_rgba(0,0,0,0.12)]"
      >
        <div className="flex items-start justify-between gap-4 px-4 pt-4 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            <h2 id="link-modal-title" className="text-xl leading-8 font-semibold text-[#303030]">
              {t("Internal link")}
            </h2>
            <p className="font-roboto text-sm text-[#616161] sm:truncate">
              <Link href={`/admin/posts/${row.id}`} className="line-clamp-2 hover:text-[#005bd3] hover:underline sm:inline">
                {row.title}
              </Link>
              <span className="max-sm:hidden">{" · "}</span>
              <span className="whitespace-nowrap max-sm:block max-sm:pt-0.5 max-sm:text-xs">
                {t("{outgoing} link ra · {incoming} link vào", { outgoing: row.outgoing, incoming: row.incoming })}
              </span>
            </p>
          </div>
          <button type="button" aria-label={t("Đóng")} onClick={onClose} className="shrink-0 rounded-lg transition-opacity hover:opacity-70">
            <Image src="/images/admin/close.svg" alt="" width={24} height={24} />
          </button>
        </div>

        <div role="tablist" className="mt-2 flex gap-6 border-b border-[#e3e3e3] px-4 sm:px-6">
          {canRun && (
            <button type="button" role="tab" aria-selected={tab === "suggest"} onClick={() => setTab("suggest")} className={tabClass(tab === "suggest")}>
              {t("Gợi ý mới")}
            </button>
          )}
          <button type="button" role="tab" aria-selected={tab === "current"} onClick={() => setTab("current")} className={tabClass(tab === "current")}>
            {t("Link hiện có")}
            {detail ? ` (${detail.outgoing.length + detail.incoming.length})` : ""}
          </button>
        </div>

        <div className="flex min-h-[240px] flex-col gap-4 overflow-y-auto px-4 py-5 sm:px-6">
          {error && (
            <p role="alert" className="rounded-lg border border-[#c70a24]/30 bg-[#c70a24]/8 px-4 py-2.5 text-sm text-[#c70a24]">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="rounded-lg border border-[#81c784] bg-[#ebfaf1] px-4 py-2.5 text-sm text-[#29845a]">
              {notice}
            </p>
          )}

          {tab === "suggest" && (
            <>
              {proposals === null ? (
                <div className="flex flex-col items-center gap-3 py-8 text-center font-roboto text-sm text-[#616161]">
                  <p className="max-w-[520px]">
                    {t(
                      "AI tìm bài liên quan để gắn link ra, và tìm bài khác có thể chèn link trỏ về bài này. Bạn xem và bỏ chọn link không hợp trước khi lưu.",
                    )}
                  </p>
                  <AdminButton icon="/images/admin/link-white.svg" onClick={suggest} disabled={busy !== ""}>
                    {busy === "suggest" ? t("Đang tìm gợi ý… (có thể mất 1 phút)") : t("Tạo gợi ý")}
                  </AdminButton>
                </div>
              ) : proposals.length === 0 ? (
                <p className="py-8 text-center font-roboto text-sm text-[#616161]">
                  {t("Không tìm thấy link phù hợp. Bài có thể chưa có bài liên quan đủ gần, hoặc đã được link đủ.")}
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {proposals.map((p, i) => (
                    <li key={`${p.sourceId}-${p.href}-${i}`} className="flex gap-3 rounded-lg border border-[#e3e3e3] p-3">
                      <Checkbox
                        checked={checked[i]}
                        onChange={(value) => setChecked(checked.map((c, j) => (j === i ? value : c)))}
                        label={t("Chọn link \"{anchor}\"", { anchor: p.anchor })}
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5 font-roboto text-sm">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full border px-2 py-0.5 text-xs ${KIND_CLASS[p.kind]}`}>{t(LINK_KIND_LABEL[p.kind])}</span>
                          <span className="min-w-0 text-[#303030]">
                            {p.kind === "reverse" ? (
                              <>
                                {t("Trong bài")} <b className="font-medium">{p.sourceTitle}</b>
                              </>
                            ) : (
                              <>
                                {t("Tới")} <b className="font-medium">{p.targetTitle}</b>
                              </>
                            )}
                          </span>
                          {p.score !== undefined && <span className="text-xs text-[#8a8a8a]">
                              {t("giống {percent}%", { percent: Math.round(p.score * 100) })}
                            </span>}
                        </div>
                        <p className="leading-5 text-black/70">
                          <Highlight text={p.context} anchor={p.anchor} />
                        </p>
                        {p.reason && <p className="text-xs leading-[17px] text-black/50">{p.reason}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {warnings.length > 0 && (
                <ul className="list-disc pl-5 font-roboto text-xs leading-5 text-[#8a6116]">
                  {warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              )}
              {cost && proposals && <p className="font-roboto text-xs text-[#8a8a8a]">{t("Chi phí AI: {cost}", { cost: formatCost(cost) })}</p>}
            </>
          )}

          {tab === "current" && (
            <>
              {!detail ? (
                <p className="py-8 text-center font-roboto text-sm text-[#616161]">{t("Đang tải…")}</p>
              ) : (
                <>
                  <LinkList
                    title={t("Link ra ({count})", { count: detail.outgoing.length })}
                    empty={t("Bài chưa link tới trang nào.")}
                    items={detail.outgoing.map((ref) => ({
                      key: `o-${ref.href}-${ref.anchor}`,
                      anchor: ref.anchor,
                      label: `→ ${ref.title}`,
                      onRemove: canRun
                        ? () =>
                            remove(row.id, ref.href, {
                              title: t("Gỡ link này?"),
                              message: (
                                <>
                                  {t("Gỡ link")} <b className="text-[#303030]">“{ref.anchor}”</b>{" "}
                                  {t("tới bài {title}. Chữ trong bài vẫn được giữ.", { title: ref.title })}
                                </>
                              ),
                            })
                        : undefined,
                    }))}
                    action={
                      canRun && detail.outgoing.length > 0 ? (
                        <button
                          type="button"
                          disabled={busy !== ""}
                          onClick={() =>
                            remove(row.id, null, {
                              title: t("Gỡ tất cả link?"),
                              message: t("Gỡ toàn bộ {count} link nội bộ trong bài này. Chữ trong bài vẫn được giữ.", {
                                count: detail.outgoing.length,
                              }),
                              confirmLabel: t("Gỡ tất cả"),
                            })}
                          className="font-roboto text-sm text-[#c70a24] hover:underline disabled:opacity-50"
                        >
                          {t("Gỡ tất cả")}
                        </button>
                      ) : null
                    }
                  />
                  <LinkList
                    title={t("Link vào ({count})", { count: detail.incoming.length })}
                    empty={t("Chưa bài nào link tới bài này.")}
                    items={detail.incoming.map((ref) => ({
                      key: `i-${ref.postId}-${ref.anchor}`,
                      anchor: ref.anchor,
                      label: `← ${ref.title}`,
                      onRemove:
                        canRun && ref.postId
                          ? () =>
                              remove(ref.postId!, ref.href, {
                                title: t("Gỡ link này?"),
                                message: (
                                  <>
                                    {t("Gỡ link")} <b className="text-[#303030]">“{ref.anchor}”</b>{" "}
                                    {t("trong bài {title}. Chữ trong bài vẫn được giữ.", { title: ref.title })}
                                  </>
                                ),
                              })
                          : undefined,
                    }))}
                  />
                </>
              )}
            </>
          )}
        </div>

        {tab === "suggest" && proposals && proposals.length > 0 && (
          <div className="flex items-center justify-between gap-3 border-t border-[#e3e3e3] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] max-sm:[&>button]:h-11 max-sm:[&>button]:flex-1 sm:px-6">
            <button
              type="button"
              onClick={suggest}
              disabled={busy !== ""}
              className="h-10 rounded-lg px-3 font-roboto text-sm text-[#303030] transition-colors hover:bg-[#f1f1f1] disabled:opacity-50"
            >
              {busy === "suggest" ? t("Đang tìm…") : t("Gợi ý lại")}
            </button>
            <AdminButton icon="/images/admin/floppy.svg" onClick={apply} disabled={busy !== "" || selectedCount === 0}>
              {busy === "apply" ? t("Đang lưu…") : t("Áp dụng {count} link", { count: selectedCount })}
            </AdminButton>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

type ListItem = { key: string; anchor: string; label: string; onRemove?: () => void };

function LinkList({ title, empty, items, action }: { title: string; empty: string; items: ListItem[]; action?: React.ReactNode }) {
  const t = useAdminT();
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-roboto text-sm font-semibold text-[#303030]">{title}</h3>
        {action}
      </div>
      {items.length === 0 ? (
        <p className="font-roboto text-sm text-black/50">{empty}</p>
      ) : (
        <ul className="divide-y divide-black/8 rounded-lg border border-[#e3e3e3]">
          {items.map((item) => (
            <li key={item.key} className="flex items-center gap-3 px-3 py-2 font-roboto text-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-[#005bd3]">“{item.anchor}”</p>
                <p className="truncate text-xs text-[#616161]">{item.label}</p>
              </div>
              {item.onRemove && (
                <button type="button" onClick={item.onRemove} className="-my-1 h-8 shrink-0 rounded-lg px-2 text-xs text-[#c70a24] hover:underline active:bg-[#fee9e8]">
                  {t("Gỡ")}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
