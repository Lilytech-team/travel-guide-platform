import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { normalizeSettings, saveInternalLinkSettings } from "@/lib/internal-links/settings";

export async function PUT(request: Request) {
  const guard = await authorize("link.settings");
  if ("error" in guard) return guard.error;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  const settings = normalizeSettings(body);
  await saveInternalLinkSettings(settings, guard.session.user.id);
  return NextResponse.json({ settings });
}
