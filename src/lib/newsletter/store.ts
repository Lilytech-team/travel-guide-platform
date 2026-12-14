import { randomUUID } from "node:crypto";
import { desc, inArray } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { Locale } from "@/lib/i18n/config";

const { newsletterSubscriber } = schema;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MAX_EMAIL = 254;

/** Một dòng trong bảng "Đăng ký nhận tin". */
export type SubscriberRow = { id: string; email: string; locale: string; createdAt: string };

export async function listSubscribers(): Promise<SubscriberRow[]> {
  const rows = await db.select().from(newsletterSubscriber).orderBy(desc(newsletterSubscriber.createdAt));
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

/** Lưu email; đã đăng ký rồi thì giữ nguyên dòng cũ. */
export async function addSubscriber(email: string, locale: Locale) {
  await db
    .insert(newsletterSubscriber)
    .values({ id: randomUUID(), email: email.toLowerCase(), locale })
    .onConflictDoNothing({ target: newsletterSubscriber.email });
}

export async function deleteSubscribers(ids: string[]) {
  const rows = await db
    .delete(newsletterSubscriber)
    .where(inArray(newsletterSubscriber.id, ids))
    .returning({ id: newsletterSubscriber.id });
  return rows.length;
}
