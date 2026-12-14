import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isLocale } from "@/lib/i18n/config";
import { addSubscriber, EMAIL_RE, MAX_EMAIL } from "@/lib/newsletter/store";
import { clientIp, rateLimiter } from "@/lib/rate-limit";

/** Route công khai nên giới hạn theo IP để không bị dùng để đổ email rác. */
const tooMany = rateLimiter(10 * 60_000, 5);

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

/** Đăng ký nhận tin ở footer: `{ email, consent: true, locale }`. */
export async function POST(request: Request) {
  if (tooMany(clientIp(request))) return fail("Too many requests.", 429);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (!email || email.length > MAX_EMAIL || !EMAIL_RE.test(email)) return fail("Invalid email.");
  if (body?.consent !== true) return fail("Consent required.");

  await addSubscriber(email, isLocale(body.locale) ? body.locale : "vi");
  revalidatePath("/admin/newsletter");
  return NextResponse.json({ ok: true });
}
