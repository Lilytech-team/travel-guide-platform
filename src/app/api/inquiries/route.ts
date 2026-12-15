import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isLocale } from "@/lib/i18n/config";
import { addInquiry, INQUIRY_LIMITS, type InquiryInput } from "@/lib/inquiries/store";
import { EMAIL_RE } from "@/lib/newsletter/store";
import { clientIp, rateLimiter } from "@/lib/rate-limit";

/** Route công khai nên giới hạn theo IP để không bị dùng để gửi rác. */
const tooMany = rateLimiter(10 * 60_000, 5);

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

/**
 * Form liên hệ / đặt hướng dẫn viên:
 * `{ name, email, phone?, travelDate?, groupSize?, message, locale, website? }`.
 * `website` là ô bẫy ẩn: bot điền vào thì trả OK nhưng không lưu.
 */
export async function POST(request: Request) {
  if (tooMany(clientIp(request))) return fail("Too many requests.", 429);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return fail("Invalid request.");
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });

  const text = (key: keyof InquiryInput) =>
    typeof body[key] === "string" ? body[key].trim().slice(0, INQUIRY_LIMITS[key]) : "";
  const input: InquiryInput = {
    name: text("name"),
    email: text("email"),
    phone: text("phone"),
    travelDate: text("travelDate"),
    groupSize: text("groupSize"),
    message: text("message"),
  };
  if (!input.name) return fail("Name required.");
  if (!EMAIL_RE.test(input.email)) return fail("Invalid email.");
  if (!input.message) return fail("Message required.");

  await addInquiry(input, isLocale(body.locale) ? body.locale : "en");
  revalidatePath("/admin/inquiries");
  return NextResponse.json({ ok: true });
}
