"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { isPhone, MAX_CHAT_MESSAGE, MAX_CHAT_NAME, normalizePhone } from "@/lib/chat/types";
import { format } from "@/lib/i18n/config";
import { useI18n } from "./i18n-provider";
import { useSiteBrand } from "./site-brand";

type Turn = { role: "user" | "assistant"; content: string };

/** Nhớ thông tin liên hệ để lần chat sau chỉ cần bấm gửi. */
const CONTACT_KEY = "tb_chat_contact";

/**
 * Hội thoại đang mở, để tải lại trang hay quay lại sau vẫn nối tiếp cùng một
 * hội thoại thay vì mở hội thoại mới cho cùng một khách. Bỏ sau 30 ngày.
 */
const CHAT_KEY = "tb_chat";
const CHAT_TTL = 30 * 24 * 60 * 60 * 1000;

type SavedChat = { sessionId: string; turns: Turn[]; savedAt: number };

function loadChat(): SavedChat | null {
  try {
    const saved = JSON.parse(localStorage.getItem(CHAT_KEY) ?? "null") as SavedChat | null;
    if (!saved?.sessionId || !Array.isArray(saved.turns)) return null;
    if (Date.now() - saved.savedAt > CHAT_TTL) {
      localStorage.removeItem(CHAT_KEY);
      return null;
    }
    return saved;
  } catch {
    return null;
  }
}

function forgetChat() {
  try {
    localStorage.removeItem(CHAT_KEY);
  } catch {
    // Chưa lưu gì, hoặc trình duyệt chặn storage
  }
}

/** AI có thể in đậm ý chính bằng **…**; còn lại là chữ thường. */
function withBold(text: string): ReactNode[] {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

/**
 * Khung "AI Agent" (Figma 9090:7303) mở từ nút linh vật. Desktop nằm bên trái
 * nút; điện thoại chiếm cả màn hình. Luôn được mount để giữ hội thoại khi đóng.
 * Câu hỏi đầu tiên chờ khách để lại họ tên và số điện thoại, rồi mới gửi cho AI
 * và hiện ở /admin/chat-ai.
 */
export function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { locale, t: dict } = useI18n();
  const t = dict.chat;
  const { brandName } = useSiteBrand();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sessionId, setSessionId] = useState("");
  /** Câu hỏi đầu tiên, giữ lại tới khi khách để lại họ tên và số điện thoại */
  const [pending, setPending] = useState("");
  const [contact, setContact] = useState({ name: "", phone: "" });
  const [contactError, setContactError] = useState("");
  /** Lỗi số điện thoại chỉ hiện khi rời ô, không hiện lúc đang gõ */
  const [phoneTouched, setPhoneTouched] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Đọc sau khi mount: render ở máy chủ không có storage và hai bên phải khớp
  useEffect(() => {
    const saved = loadChat();
    if (!saved) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- khôi phục một lần từ storage
    setSessionId(saved.sessionId);
    setTurns(saved.turns);
  }, []);

  // Chỉ lưu khi đã có hội thoại: trước đó chưa có gì tới trang quản trị
  useEffect(() => {
    if (!sessionId) return;
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify({ sessionId, turns, savedAt: Date.now() }));
    } catch {
      // Storage bị chặn thì chat vẫn chạy trong lần xem này
    }
  }, [sessionId, turns]);

  useEffect(() => {
    if (!open) return;
    (pending ? nameInput : input).current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, pending]);

  // Điện thoại: khóa trang phía sau và co khung theo phần màn hình bàn phím
  // chừa lại (iOS giữ phần tử fixed cao hết màn hình dưới bàn phím)
  useEffect(() => {
    const el = panel.current;
    const viewport = window.visualViewport;
    if (!open || !el || !viewport) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const root = document.documentElement;
    const body = document.body;
    let scrollY = 0;
    let locked = false;
    const lock = () => {
      if (locked) return;
      locked = true;
      scrollY = window.scrollY;
      // Chỉ position:fixed mới chặn được iOS cuộn trang phía sau
      Object.assign(body.style, { position: "fixed", top: `-${scrollY}px`, left: "0", right: "0" });
      root.style.overflow = "hidden";
    };
    const unlock = () => {
      if (!locked) return;
      locked = false;
      Object.assign(body.style, { position: "", top: "", left: "", right: "" });
      root.style.overflow = "";
      window.scrollTo(0, scrollY);
    };
    const fit = () => {
      if (desktop.matches) {
        unlock();
        el.style.removeProperty("--vv-top");
        el.style.removeProperty("--vv-height");
        delete el.dataset.keyboard;
        return;
      }
      lock();
      el.style.setProperty("--vv-top", `${viewport.offsetTop}px`);
      el.style.setProperty("--vv-height", `${viewport.height}px`);
      // Bàn phím đang mở thì che mất khoảng an toàn phía dưới
      if (window.innerHeight - viewport.height > 120) el.dataset.keyboard = "";
      else delete el.dataset.keyboard;
      end.current?.scrollIntoView({ block: "end" });
    };
    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    desktop.addEventListener("change", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
      desktop.removeEventListener("change", fit);
      unlock();
    };
  }, [open]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [turns, busy, error, open, pending]);

  /** Giữ `question` lại và hỏi thông tin liên hệ, điền sẵn từ lần trước. */
  function askContact(question: string) {
    setPending(question);
    try {
      const saved = JSON.parse(localStorage.getItem(CONTACT_KEY) ?? "null");
      if (typeof saved?.name === "string" && typeof saved?.phone === "string") {
        setContact({ name: saved.name, phone: saved.phone });
      }
    } catch {
      // Storage bị chặn thì khách gõ lại
    }
  }

  /** False khi máy chủ cần thông tin liên hệ (lần đầu hoặc hội thoại đã bị xóa). */
  async function ask(question: string, extra: Record<string, string>) {
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, locale, ...extra }),
      });
      const data = await response.json().catch(() => null);
      if (data?.sessionId) setSessionId(data.sessionId);
      if (response.status === 422) {
        // Thông tin bị từ chối, hoặc hội thoại đã bị xóa ở trang quản trị: hỏi lại, giữ câu hỏi
        setSessionId("");
        forgetChat();
        setPending(question);
        setContactError(extra.name ? (data?.error ?? "") : "");
        return false;
      }
      if (!response.ok || !data?.reply) throw new Error(data?.error || t.busy);
      setTurns((list) => [...list, { role: "assistant", content: data.reply }]);
      return true;
    } catch (e) {
      setError(e instanceof Error && e.message !== "Failed to fetch" ? e.message : t.failed);
      return true;
    } finally {
      setBusy(false);
    }
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || busy || pending) return;
    setTurns((list) => [...list, { role: "user", content: question }]);
    setDraft("");
    if (!sessionId) {
      setTurns((list) => [...list, { role: "assistant", content: t.askContact }]);
      askContact(question);
      return;
    }
    if (!(await ask(question, { sessionId }))) {
      setTurns((list) => [...list, { role: "assistant", content: t.askContact }]);
    }
  }

  async function sendContact(event: FormEvent) {
    event.preventDefault();
    const name = contact.name.trim();
    const phone = normalizePhone(contact.phone);
    if (!name) return setContactError(t.nameRequired);
    if (!phone) return setContactError(t.phoneRequired);
    setPhoneTouched(true);
    if (!isPhone(phone)) return setContactError("");
    setContactError("");
    const question = pending;
    setPending("");
    try {
      localStorage.setItem(CONTACT_KEY, JSON.stringify({ name, phone }));
    } catch {
      // Chỉ để tiện cho lần sau
    }
    setTurns((list) => [...list, { role: "user", content: `${name} · ${phone}` }]);
    await ask(question, { name, phone });
  }

  /** Bắt đầu lại: câu hỏi tiếp theo mở hội thoại mới. */
  function newChat() {
    setTurns([]);
    setSessionId("");
    setPending("");
    setDraft("");
    setError("");
    setContactError("");
    setPhoneTouched(false);
    forgetChat();
    input.current?.focus({ preventScroll: true });
  }

  const badPhone = phoneTouched && contact.phone.trim() && !isPhone(contact.phone) ? t.phoneInvalid : "";
  const iconButton =
    "flex size-10 items-center justify-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 disabled:opacity-30 disabled:hover:bg-transparent md:size-8";
  const newChatButton = (className: string) => (
    <button
      type="button"
      onClick={newChat}
      disabled={busy || (!turns.length && !pending)}
      aria-label={t.newChat}
      title={t.newChat}
      className={`${iconButton} ${className}`}
    >
      <svg viewBox="0 -960 960 960" aria-hidden className="size-6 md:size-5" fill="currentColor">
        <path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h357l-80 80H200v560h560v-278l80-80v358q0 33-23.5 56.5T760-120H200Zm280-360ZM360-360v-170l367-367q12-12 27-18t30-6q16 0 30.5 6t26.5 18l56 57q11 12 17 26.5t6 29.5q0 15-5.5 29.5T897-728L530-360H360Zm481-424-56-56 56 56ZM440-440h56l232-232-28-28-29-28-231 231v57Zm260-260-29-28 29 28 28 28-28-28Z" />
      </svg>
    </button>
  );

  const field =
    "rounded-lg border border-line px-3 py-2.5 text-base leading-6 text-ink/87 outline-none placeholder:text-ink/60 focus:border-primary-500";
  const bubble = "rounded-xl p-4 text-base leading-6 whitespace-pre-line text-ink/87";

  return (
    <div
      ref={panel}
      role="dialog"
      aria-label={t.title}
      inert={!open}
      className={`group fixed inset-x-0 top-(--vv-top,0px) z-[60] flex h-(--vv-height,100dvh) flex-col overflow-hidden bg-surface font-roboto transition-[opacity,transform] duration-200 motion-reduce:transition-none md:inset-auto md:right-24 md:bottom-6 md:h-[min(662px,calc(100dvh-48px))] md:w-[420px] md:origin-bottom-right md:rounded-3xl md:border md:border-line md:shadow-[0_8px_12px_rgba(0,0,0,0.15)] lg:right-28 lg:bottom-10 lg:h-[min(662px,calc(100dvh-80px))] ${
        open ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0 md:translate-y-2 md:scale-95"
      }`}
    >
      {/* Ba cột để tiêu đề luôn ở giữa. Điện thoại: quay lại bên trái, chat mới
          bên phải. Desktop: chat mới bên trái, nút đóng bên phải */}
      <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-line px-2 pt-[env(safe-area-inset-top)] md:h-14 md:px-4 md:pt-0 [&>*]:my-2.5 md:[&>*]:my-0">
        <button
          type="button"
          onClick={onClose}
          aria-label={t.back}
          className={`${iconButton} justify-self-start md:hidden`}
        >
          <svg viewBox="0 -960 960 960" aria-hidden className="size-5" fill="currentColor">
            <path d="M400-80 0-480l400-400 71 71-329 329 329 329-71 71Z" />
          </svg>
        </button>
        {newChatButton("hidden justify-self-start md:flex")}
        <span className="col-start-2 row-start-1 text-base leading-6 font-bold text-ink/87">{t.title}</span>
        {newChatButton("col-start-3 row-start-1 justify-self-end md:hidden")}
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className={`${iconButton} col-start-3 row-start-1 hidden justify-self-end md:flex`}
        >
          <Image src="/images/icon-close-chat.svg" alt="" width={24} height={24} />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-2">
        <div className="mt-auto" />
        <p className={`${bubble} mr-12 self-start bg-[#F8F8F8]`}>{format(t.greeting, { brand: brandName })}</p>
        {turns.map((turn, i) =>
          turn.role === "user" ? (
            <p key={i} className={`${bubble} ml-12 self-end bg-primary-100`}>
              {turn.content}
            </p>
          ) : (
            <p key={i} className={`${bubble} mr-12 self-start bg-[#F8F8F8]`}>
              {withBold(turn.content)}
            </p>
          ),
        )}
        {pending && (
          <form
            onSubmit={sendContact}
            noValidate
            className="mr-12 flex flex-col gap-3 self-stretch rounded-xl border border-line p-4"
          >
            <input
              ref={nameInput}
              value={contact.name}
              onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))}
              maxLength={MAX_CHAT_NAME}
              autoComplete="name"
              placeholder={t.name}
              aria-label={t.name}
              className={field}
            />
            <input
              value={contact.phone}
              // Chỉ nhận ký tự có thể có trong số điện thoại
              onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value.replace(/[^\d+\s.()-]/g, "") }))}
              onBlur={() => contact.phone.trim() && setPhoneTouched(true)}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={20}
              placeholder={t.phone}
              aria-label={t.phone}
              aria-invalid={!!badPhone}
              aria-describedby={badPhone ? "chat-phone-error" : undefined}
              className={`${field} ${badPhone ? "border-red-500 focus:border-red-500" : ""}`}
            />
            {badPhone && (
              <p id="chat-phone-error" role="alert" className="-mt-1 text-sm leading-5 text-red-600">
                {badPhone}
              </p>
            )}
            {contactError && (
              <p role="alert" className="text-sm leading-5 text-red-600">
                {contactError}
              </p>
            )}
            <button
              type="submit"
              className="rounded-lg bg-primary-500 px-4 py-2.5 text-base leading-6 font-medium text-white transition-colors hover:bg-primary"
            >
              {t.submitContact}
            </button>
          </form>
        )}
        {busy && (
          <p className={`${bubble} flex gap-1 self-start bg-[#F8F8F8]`} aria-label={t.typing}>
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                className="size-2 animate-bounce rounded-full bg-black/40"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </p>
        )}
        {error && (
          <p role="alert" className="self-start text-sm leading-5 text-red-600">
            {error}
          </p>
        )}
        <div ref={end} />
      </div>

      <form
        onSubmit={send}
        className="shrink-0 border-t border-black/8 px-3 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] group-data-keyboard:pb-2 md:border-t-0 md:px-4 md:pb-6"
      >
        <div className="flex items-center gap-2 rounded-xl border border-line bg-[#F5F5F5] py-2.5 pr-2.5 pl-4 focus-within:border-primary-500">
          <input
            ref={input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={MAX_CHAT_MESSAGE}
            disabled={!!pending}
            placeholder={pending ? t.fillContact : t.placeholder}
            aria-label={t.placeholder}
            className="min-w-0 flex-1 bg-transparent text-base leading-6 text-ink/87 outline-none placeholder:text-ink/60"
          />
          <button
            type="submit"
            disabled={busy || !!pending || !draft.trim()}
            aria-label={t.send}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-500 transition-opacity disabled:opacity-40"
          >
            <Image src="/images/icon-paper-plane-right.svg" alt="" width={20} height={20} />
          </button>
        </div>
      </form>
    </div>
  );
}
