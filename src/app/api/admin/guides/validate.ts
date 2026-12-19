import { NextResponse } from "next/server";
import type { AdminT } from "@/lib/admin/i18n";
import type { GuideRu } from "@/lib/i18n/content";
import { guideSlugTaken } from "@/lib/guides/store";
import { MAX_GUIDE_BIO, MAX_GUIDE_GALLERY, MAX_GUIDE_SUMMARY, type GuideInput } from "@/lib/guides/types";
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
    return fail(t("Đường dẫn /guides/{slug} đã được dùng cho hướng dẫn viên khác.", { slug }), 409);
  }

  const photo = text("photo", 500);
  if (!isImagePath(photo)) return fail(t("Ảnh không hợp lệ."));

  const rawGallery = Array.isArray(body.gallery) ? body.gallery : [];
  const gallery = [
    ...new Set(rawGallery.filter((item): item is string => typeof item === "string").map((item) => item.trim().slice(0, 500))),
  ].filter(Boolean);
  if (gallery.length > MAX_GUIDE_GALLERY) {
    return fail(t("Album chỉ được tối đa {count} ảnh.", { count: MAX_GUIDE_GALLERY }));
  }
  if (!gallery.every(isImagePath)) return fail(t("Ảnh không hợp lệ."));

  const years = body.experienceYears;
  const experienceYears =
    years === null || years === "" || years === undefined ? null : Math.round(Number(years));
  if (experienceYears !== null && (!Number.isFinite(experienceYears) || experienceYears < 0 || experienceYears > 60)) {
    return fail(t("Số năm kinh nghiệm phải từ 0 đến 60."));
  }

  const ru: GuideRu = {};
  const enFields: [keyof GuideRu, string, number][] = [
    ["title", "titleRu", 120],
    ["languages", "languagesRu", 200],
    ["regions", "regionsRu", 200],
    ["summary", "summaryRu", MAX_GUIDE_SUMMARY],
    ["bio", "bioRu", MAX_GUIDE_BIO],
  ];
  for (const [field, key, max] of enFields) {
    const value = text(key, max);
    if (value) ru[field] = value;
  }

  return {
    guide: {
      slug,
      name,
      photo,
      gallery,
      title: text("title", 120),
      languages: text("languages", 200),
      regions: text("regions", 200),
      experienceYears,
      summary: text("summary", MAX_GUIDE_SUMMARY),
      bio: text("bio", MAX_GUIDE_BIO),
      ru: Object.keys(ru).length ? ru : null,
      visible: body.visible !== false,
    },
  };
}
