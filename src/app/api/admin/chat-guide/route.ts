import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { saveChatGuide } from "@/lib/chat/guide";
import { MAX_CHAT_FALLBACK, MAX_CHAT_GUIDE } from "@/lib/chat/guide-types";

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

/** Lưu hướng dẫn của Chat AI: `{ guide, fallback }`. */
export async function PUT(request: Request) {
  const guard = await authorize("chat.guide");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = (await request.json().catch(() => null)) as { guide?: unknown; fallback?: unknown } | null;
  if (typeof body?.guide !== "string" || typeof body.fallback !== "string") return fail(t("Dữ liệu không hợp lệ."));
  const guide = body.guide.trim();
  const fallback = body.fallback.trim();
  if (!guide) return fail(t("Hãy nhập nội dung hướng dẫn."));
  if (guide.length > MAX_CHAT_GUIDE) return fail(t("Nội dung hướng dẫn tối đa {n} ký tự.", { n: MAX_CHAT_GUIDE }));
  if (!fallback) return fail(t("Hãy nhập câu trả lời khi ngoài phạm vi."));
  if (fallback.length > MAX_CHAT_FALLBACK)
    return fail(t("Câu trả lời khi ngoài phạm vi tối đa {n} ký tự.", { n: MAX_CHAT_FALLBACK }));

  await saveChatGuide({ guide, fallback }, guard.session.user.id);
  revalidatePath("/admin/chat-ai/instructions");
  return NextResponse.json({ ok: true });
}
