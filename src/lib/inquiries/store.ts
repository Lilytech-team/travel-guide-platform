import { randomUUID } from "node:crypto";
import { desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { Locale } from "@/lib/i18n/config";

const { inquiry } = schema;

export const INQUIRY_LIMITS = { name: 100, email: 254, phone: 30, travelDate: 60, groupSize: 30, message: 3000 };

export type InquiryInput = {
  name: string;
  email: string;
  phone: string;
  travelDate: string;
  groupSize: string;
  message: string;
};

/** Một dòng trong bảng "Yêu cầu tư vấn". */
export type InquiryRow = InquiryInput & { id: string; locale: string; handled: boolean; createdAt: string };

export async function listInquiries(): Promise<InquiryRow[]> {
  const rows = await db.select().from(inquiry).orderBy(desc(inquiry.createdAt));
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

export async function addInquiry(input: InquiryInput, locale: Locale) {
  await db.insert(inquiry).values({ id: randomUUID(), ...input, locale });
}

/** False khi yêu cầu không còn. */
export async function setInquiryHandled(id: string, handled: boolean) {
  const rows = await db.update(inquiry).set({ handled }).where(eq(inquiry.id, id)).returning({ id: inquiry.id });
  return rows.length > 0;
}

export async function deleteInquiries(ids: string[]) {
  const rows = await db.delete(inquiry).where(inArray(inquiry.id, ids)).returning({ id: inquiry.id });
  return rows.length;
}
