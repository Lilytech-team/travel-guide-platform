"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { ChatSession } from "@/lib/chat/types";
import { toSlug } from "@/lib/slug";
import { AdminHeader } from "./admin-header";
import { useAdminIntlLocale, useAdminT } from "./admin-locale";
import { SearchInput } from "./admin-ui";
import { useCan } from "./admin-user";
import { askConfirm } from "./confirm-dialog";

type Tab = "all" | "pending" | "handled";

const TABS: { value: Tab; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "pending", label: "Chưa xử lý" },
  { value: "handled", label: "Đã xử lý" },
];

const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  hour: "2-digit",
  minute: "2-digit",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
};

/** "08:31 19/10/2026" như Figma; bỏ dấu phẩy Intl có thể chèn giữa giờ và ngày. */
function useWhen() {
  const intlLocale = useAdminIntlLocale();
  return useMemo(() => {
    const format = new Intl.DateTimeFormat(intlLocale, DATE_OPTIONS);
    return (iso: string) => format.format(new Date(iso)).replace(",", "");
  }, [intlLocale]);
}

const errorOf = async (response: Response | null, fallback: string) => {
  const result = await response?.json().catch(() => null);
  return typeof result?.error === "string" ? result.error : fallback;
};

/** AI có thể in đậm bằng **…**; ở trang quản trị chỉ cần chữ. */
const plain = (text: string) => text.replace(/\*\*(.+?)\*\*/g, "$1");

/**
 * Trang "Hội thoại" (Figma 9194:11803): khách để lại họ tên, số điện thoại rồi
 * chat với AI. Bấm vào khách để xem cả hội thoại; nhân viên gọi lại rồi đánh
 * dấu đã xử lý. Khách hỏi thêm thì hội thoại quay về chưa xử lý.
 */
export function ChatManager({ sessions }: { sessions: ChatSession[] }) {
  const t = useAdminT();
  const router = useRouter();
  const canHandle = useCan("chat.handle");
  const canDelete = useCan("chat.delete");
  const [tab, setTab] = useState<Tab>("all");
  const [keyword, setKeyword] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const pendingCount = sessions.filter((s) => !s.handled).length;
  const stats = [
    { label: t("Chưa xử lý"), value: pendingCount, hint: t("Khách đang chờ gọi lại") },
    { label: t("Đã xử lý"), value: sessions.length - pendingCount, hint: t("Đã liên hệ với khách") },
    { label: t("Tổng cộng"), value: sessions.length, hint: t("Tất cả hội thoại") },
  ];

  // So khớp không dấu trên tên, số điện thoại và nội dung
  const query = toSlug(keyword);
  const digits = keyword.replace(/\D/g, "");
  const visible = sessions.filter(
    (s) =>
      (tab === "all" || s.handled === (tab === "handled")) &&
      (!query ||
        toSlug(s.name).includes(query) ||
        (digits && s.phone.includes(digits)) ||
        s.messages.some((m) => toSlug(m.content).includes(query))),
  );

  const send = async (id: string, method: "PATCH" | "DELETE", handled?: boolean) => {
    if (busy) return;
    setBusy(id);
    setError("");
    const response = await fetch(`/api/admin/chat/${id}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: method === "PATCH" ? JSON.stringify({ handled }) : undefined,
    }).catch(() => null);
    setBusy("");
    if (!response?.ok) {
      setError(await errorOf(response, t("Không cập nhật được hội thoại. Vui lòng thử lại.")));
      return;
    }
    router.refresh();
  };

  const remove = async (session: ChatSession) => {
    const ok = await askConfirm({
      title: t("Xóa hội thoại với {name}?", { name: session.name }),
      message: t("Thao tác này không thể hoàn tác."),
      confirmLabel: t("Xóa"),
      danger: true,
    });
    if (ok) {
      send(session.id, "DELETE");
    }
  };

  return (
    <>
      <AdminHeader
        title={t("Hội thoại")}
        subtitle={t(
          "Khách để lại họ tên và số điện thoại trước khi chat với AI ở góc phải website. Bấm vào từng khách để xem toàn bộ hội thoại.",
        )}
      />

      <div className="grid grid-cols-1 gap-3.5 px-4 pt-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col gap-1 rounded-xl border border-black/12 bg-white p-4 font-roboto"
          >
            <span className="text-xs leading-4 text-black/60">{stat.label}</span>
            <span className="text-xl leading-[30px] font-semibold text-black/90">{stat.value}</span>
            <span className="text-xs leading-4 text-black/38">{stat.hint}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4 p-4">
        <SearchInput
          aria-label={t("Tìm hội thoại")}
          placeholder={t("Tìm theo tên, số điện thoại, nội dung")}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          wrapperClassName="w-full sm:w-[360px]"
        />

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[#d32f2f]/30 bg-[#d32f2f]/8 px-4 py-2.5 font-roboto text-sm text-[#d32f2f]"
          >
            {error}
          </p>
        )}

        <div className="overflow-hidden rounded-2xl bg-white font-roboto">
          <div
            role="tablist"
            aria-label={t("Lọc hội thoại theo trạng thái")}
            className="flex gap-2 px-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
          >
            {TABS.map((item) => (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={tab === item.value}
                onClick={() => setTab(item.value)}
                className={`border-b-2 px-2 py-4 text-sm leading-5 font-medium transition-colors ${
                  tab === item.value
                    ? "border-[#3B82F6] text-black/90"
                    : "border-transparent text-black/60 hover:text-black/90"
                }`}
              >
                {t(item.label)}
              </button>
            ))}
          </div>

          {visible.length === 0 && (
            <p className="px-4 py-10 text-center text-sm leading-5 text-black/60">
              {sessions.length ? t("Không có hội thoại phù hợp.") : t("Chưa có khách nào chat với AI.")}
            </p>
          )}

          {visible.map((session) => (
            <ChatCard
              key={session.id}
              session={session}
              busy={busy === session.id}
              canHandle={canHandle}
              canDelete={canDelete}
              onHandle={() => send(session.id, "PATCH", !session.handled)}
              onDelete={() => remove(session)}
            />
          ))}
        </div>
      </div>
    </>
  );
}

type ChatCardProps = {
  session: ChatSession;
  busy: boolean;
  canHandle: boolean;
  canDelete: boolean;
  onHandle: () => void;
  onDelete: () => void;
};

function ChatCard({ session, busy, canHandle, canDelete, onHandle, onDelete }: ChatCardProps) {
  const t = useAdminT();
  const when = useWhen();
  const [open, setOpen] = useState(false);
  const questions = session.messages.filter((m) => m.role === "user");
  const first = questions[0]?.content ?? "";

  return (
    <article className="flex flex-col gap-4 border-b border-black/12 p-4 last:border-b-0 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="truncate text-sm leading-5 font-bold text-black/90">{session.name}</h2>
          <p className="flex flex-wrap items-center gap-1.5 text-xs leading-4 text-black/60">
            <a href={`tel:${session.phone}`} className="text-[#2563EB] hover:underline">
              {session.phone}
            </a>
            <span aria-hidden>•</span>
            <time dateTime={session.updatedAt}>{when(session.updatedAt)}</time>
            {session.locale === "en" && (
              <>
                <span aria-hidden>•</span>
                <span>{t("Tiếng Anh")}</span>
              </>
            )}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full border px-3 py-1 text-xs leading-4 font-medium ${
            session.handled
              ? "border-[#81C784] bg-[#E8F5E9] text-[#2E7D32]"
              : "border-[#FFB74D] bg-[#FFF3E0] text-[#F57C00]"
          }`}
        >
          {session.handled ? t("Đã xử lý") : t("Chưa xử lý")}
        </span>
      </div>

      {first && <p className="line-clamp-3 text-sm leading-5 whitespace-pre-line text-black/90">{first}</p>}

      {open && (
        <div className="flex flex-col gap-2 rounded-2xl border border-black/12 p-4">
          {session.messages.map((turn, i) =>
            turn.role === "user" ? (
              <div key={i} className="flex w-full max-w-[640px] flex-col gap-1 rounded-lg bg-white p-4">
                <span className="text-xs leading-4 text-black/60">
                  {session.name} • {when(turn.at)}
                </span>
                <p className="text-sm leading-5 whitespace-pre-line text-black/90">{turn.content}</p>
              </div>
            ) : (
              <div key={i} className="flex flex-col gap-1 rounded-lg bg-[#EFF6FF] p-4">
                <span className="text-xs leading-4 text-black/60">Chat AI • {when(turn.at)}</span>
                <p className="text-sm leading-5 whitespace-pre-line text-black/90">{plain(turn.content)}</p>
              </div>
            ),
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex items-center gap-1 rounded text-sm leading-5 font-medium text-[#2563EB] transition-colors hover:text-[#1d4ed8]"
        >
          {open ? t("Thu gọn") : t("Xem hội thoại ({count} câu hỏi)", { count: questions.length })}
          <Image
            src="/images/admin/caret-right-blue.svg"
            alt=""
            width={20}
            height={20}
            className={`transition-transform ${open ? "rotate-90" : ""}`}
          />
        </button>
        {(canDelete || canHandle) && (
          <div className="flex items-center gap-3">
            {canDelete && (
              <button
                type="button"
                disabled={busy}
                onClick={onDelete}
                className="rounded-xl border border-black/12 px-4 py-2.5 text-sm leading-5 font-medium text-[#D32F2F] transition-colors hover:bg-[#D32F2F]/4 disabled:opacity-50"
              >
                {t("Xóa")}
              </button>
            )}
            {canHandle && (
              <button
                type="button"
                disabled={busy}
                onClick={onHandle}
                className={`rounded-xl px-4 py-2.5 text-sm leading-5 font-medium transition-colors disabled:opacity-50 ${
                  session.handled
                    ? "border border-black/12 text-black/90 hover:bg-black/4"
                    : "bg-[#2563EB] text-white hover:bg-[#1d4ed8]"
                }`}
              >
                {session.handled ? t("Bỏ đánh dấu") : t("Xử lý")}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
