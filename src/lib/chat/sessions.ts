import { randomUUID } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { ChatSession, ChatTurn } from "./types";

const { chatSession } = schema;

export async function createChatSession(input: { name: string; phone: string; visitorId: string; locale: string }) {
  const id = randomUUID();
  await db.insert(chatSession).values({ id, ...input });
  return id;
}

/** Hội thoại `id` nếu thuộc trình duyệt `visitorId`, để khách khác không đọc hay nối tiếp được. */
export async function readChatSession(id: string, visitorId: string) {
  const [row] = await db
    .select({ name: chatSession.name, messages: chatSession.messages })
    .from(chatSession)
    .where(and(eq(chatSession.id, id), eq(chatSession.visitorId, visitorId)));
  return row ?? null;
}

/** Lưu toàn bộ hội thoại; khách vừa hỏi thêm nên quay về chưa xử lý. */
export async function saveChatTurns(id: string, messages: ChatTurn[]) {
  await db.update(chatSession).set({ messages, handled: false, updatedAt: new Date() }).where(eq(chatSession.id, id));
}

/** Mọi hội thoại, mới hoạt động nhất lên đầu. */
export async function listChatSessions(): Promise<ChatSession[]> {
  const rows = await db
    .select({
      id: chatSession.id,
      name: chatSession.name,
      phone: chatSession.phone,
      messages: chatSession.messages,
      handled: chatSession.handled,
      locale: chatSession.locale,
      createdAt: chatSession.createdAt,
      updatedAt: chatSession.updatedAt,
    })
    .from(chatSession)
    .orderBy(desc(chatSession.updatedAt));
  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

/** False khi không có hội thoại `id`. */
export async function setChatHandled(id: string, handled: boolean) {
  const rows = await db
    .update(chatSession)
    .set({ handled })
    .where(eq(chatSession.id, id))
    .returning({ id: chatSession.id });
  return rows.length > 0;
}

export async function deleteChatSession(id: string) {
  const rows = await db.delete(chatSession).where(eq(chatSession.id, id)).returning({ id: chatSession.id });
  return rows.length > 0;
}
