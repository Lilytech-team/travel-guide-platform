import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { generateReply } from "@/lib/ai/openai";
import { getChatGuide } from "@/lib/chat/guide";
import type { ChatGuide } from "@/lib/chat/guide-types";
import { getPostKnowledge } from "@/lib/chat/knowledge";
import { createChatSession, readChatSession, saveChatTurns } from "@/lib/chat/sessions";
import { isPhone, MAX_CHAT_MESSAGE, MAX_CHAT_NAME, normalizePhone, type ChatTurn } from "@/lib/chat/types";
import { DEFAULT_LOCALE, format, isLocale } from "@/lib/i18n/config";
import { getTexts } from "@/lib/i18n/server";
import { clientIp, rateLimiter } from "@/lib/rate-limit";
import { getSiteContent } from "@/lib/site/store";

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

/** Số lượt gần nhất gửi lại cho AI. */
const MAX_TURNS = 12;

/** Giới hạn theo IP: route công khai và mỗi lần gọi AI đều tốn tiền. */
const tooMany = rateLimiter(10 * 60_000, 20);

/** Chat luôn dùng model này, không theo OPENAI_MODEL của phần viết bài. */
const CHAT_MODEL = "gpt-6-luna";

/** Cookie nhận diện trình duyệt, để chỉ trình duyệt đã mở hội thoại mới nối tiếp được. */
const VISITOR_COOKIE = "chat_visitor";

async function visitorId() {
  const jar = await cookies();
  const saved = jar.get(VISITOR_COOKIE)?.value;
  if (saved) return saved;
  const id = randomUUID();
  jar.set(VISITOR_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return id;
}

/**
 * Vai trò và quy tắc lấy từ "Vai trò của AI"; thông tin về website và dịch vụ chỉ
 * lấy từ hướng dẫn của quản trị và danh sách bài viết đã xuất bản.
 */
function instructions(
  { guide, fallback }: ChatGuide,
  articles: string,
  ai: { chatRole: string; chatRules: string },
  vars: { name: string; brand: string; language: string },
) {
  return `${format(ai.chatRole, { ...vars, fallback })}

HOW TO ADVISE:
${format(ai.chatRules, { ...vars, fallback })}

<guide>
${guide}
</guide>

<articles>
${articles || "No articles yet."}
</articles>`;
}

/**
 * Chat ngoài website. Lần gọi đầu kèm họ tên và số điện thoại để mở hội thoại;
 * các lần sau gửi `sessionId`. Lịch sử gửi cho AI là bản lưu trên máy chủ,
 * không phải bản của trình duyệt.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const locale = isLocale(body?.locale) ? body.locale : DEFAULT_LOCALE;
  const { chat: t } = await getTexts(locale);

  const message = str(body?.message);
  if (!message) return fail(t.emptyMessage);
  if (message.length > MAX_CHAT_MESSAGE) return fail(format(t.longMessage, { max: MAX_CHAT_MESSAGE }));

  if (tooMany(clientIp(request))) return fail(t.tooMany, 429);

  const visitor = await visitorId();
  let sessionId = str(body?.sessionId);
  const stored = sessionId ? await readChatSession(sessionId, visitor) : null;
  let history = stored?.messages ?? null;
  let name = stored?.name ?? "";

  if (!history) {
    // Chưa có hội thoại (hoặc không thuộc trình duyệt này): mở mới, cần thông tin liên hệ
    name = str(body?.name);
    const phone = normalizePhone(str(body?.phone));
    if (!name) return fail(t.nameRequired, 422);
    if (name.length > MAX_CHAT_NAME) return fail(format(t.nameTooLong, { max: MAX_CHAT_NAME }), 422);
    if (!phone) return fail(t.phoneRequired, 422);
    if (!isPhone(phone)) return fail(t.phoneInvalid, 422);
    sessionId = await createChatSession({ name, phone, visitorId: visitor, locale });
    history = [];
  }

  const turns: ChatTurn[] = [...history, { role: "user", content: message, at: new Date().toISOString() }];

  try {
    const [guide, articles, { brandName }, ai] = await Promise.all([
      getChatGuide(),
      getPostKnowledge(locale),
      getSiteContent("footer"),
      getSiteContent("ai"),
    ]);
    const reply = await generateReply({
      model: CHAT_MODEL,
      instructions: instructions(guide, articles, ai, {
        name,
        brand: brandName,
        language: locale === "sr" ? "Serbian (Latin script)" : "English",
      }),
      input: turns.slice(-MAX_TURNS).map(({ role, content }) => ({ role, content })),
    });
    turns.push({ role: "assistant", content: reply, at: new Date().toISOString() });
    await saveChatTurns(sessionId, turns);
    return NextResponse.json({ reply, sessionId });
  } catch (error) {
    // Vẫn lưu câu hỏi khi AI lỗi: thông tin khách mới là điều quan trọng
    console.error("[chat]", error);
    await saveChatTurns(sessionId, turns);
    return NextResponse.json({ error: t.busy, sessionId }, { status: 503 });
  }
}
