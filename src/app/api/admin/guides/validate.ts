import { NextResponse } from "next/server";
import type { AdminT } from "@/lib/admin/i18n";
import type { GuideEn } from "@/lib/i18n/content";
import { guideSlugTaken } from "@/lib/guides/store";
import { MAX_GUIDE_BIO, MAX_GUIDE_SUMMARY, type GuideInput } from "@/lib/guides/types";
import { toSlug } from "@/lib/slug";

/** Ảnh phải là file đã tải lên hoặc ảnh có sẵn của site, không nhận link ngoài lạ. */
const isImagePath = (value: string) => value === "" || /^\/(uploads|images)\/[\w./-]+$/.test(value) || /^https:\/\//.test(value);

/** Đổi dữ liệu modal gửi lên thành hồ sơ hướng dẫn viên, hoặc thành lỗi để modal hiển thị. */
export async function readGuide(
  request: Request,
  t: AdminT,
  currentId?: string,
): Promise<{ guide: GuideInput } | { error: NextResponse }> {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const fail = (message: string, status = 400) =>
    ({ error: NextResponse.json({ error: message }, { status }) }) as const;
  if (!body) return fail(t("Dữ liệu không hợp lệ."));

  const text = (key: string, max: number) => (typeof body[key] === "string" ? body[key].trim().slice(0, max) : "");
  const name = text("name", 100);
  if (!name) return fail(t("Hướng dẫn viên cần có tên."));

  const slug = toSlug(text("slug", 120) || name);
  if (!slug) return fail(t("Đường dẫn không hợp lệ."));
  if (await guideSlugTaken(slug, currentId)) {
    return fail(t("Đường dẫn /huong-dan-vien/{slug} đã được dùng cho hướng dẫn viên khác.", { slug }), 409);
  }

  const photo = text("photo", 500);
  if (!isImagePath(photo)) return fail(t("Ảnh không hợp lệ."));

  const years = body.experienceYears;
  const experienceYears =
    years === null || years === "" || years === undefined ? null : Math.round(Number(years));
  if (experienceYears !== null && (!Number.isFinite(experienceYears) || experienceYears < 0 || experienceYears > 60)) {
    return fail(t("Số năm kinh nghiệm phải từ 0 đến 60."));
  }

  const en: GuideEn = {};
  const enFields: [keyof GuideEn, string, number][] = [
    ["title", "titleEn", 120],
    ["languages", "languagesEn", 200],
    ["regions", "regionsEn", 200],
    ["summary", "summaryEn", MAX_GUIDE_SUMMARY],
    ["bio", "bioEn", MAX_GUIDE_BIO],
  ];
  for (const [field, key, max] of enFields) {
    const value = text(key, max);
    if (value) en[field] = value;
  }

  return {
    guide: {
      slug,
      name,
      photo,
      title: text("title", 120),
      languages: text("languages", 200),
      regions: text("regions", 200),
      experienceYears,
      summary: text("summary", MAX_GUIDE_SUMMARY),
      bio: text("bio", MAX_GUIDE_BIO),
      en: Object.keys(en).length ? en : null,
      visible: body.visible !== false,
    },
  };
}
