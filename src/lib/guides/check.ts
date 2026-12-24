import type { AdminT } from "@/lib/admin/i18n";
import { TELEGRAM_ERROR, telegramHref, WHATSAPP_ERROR, whatsappHref } from "@/lib/contact-links";
import type { GuideRu } from "@/lib/i18n/content";
import { toSlug } from "@/lib/slug";
import { MAX_GUIDE_BIO, MAX_GUIDE_GALLERY, MAX_GUIDE_SUMMARY, type GuideInput } from "./types";

/** Ảnh phải là file đã tải lên hoặc ảnh có sẵn của site, không nhận link ngoài lạ. */
export const isImagePath = (value: string) =>
  value === "" || /^\/(uploads|images)\/[\w./-]+$/.test(value) || /^https:\/\//.test(value);

/**
 * Kiểm tra dữ liệu một hồ sơ (từ modal hoặc từ một dòng Excel) và chuẩn hoá thành
 * `GuideInput`. Chưa kiểm tra trùng đường dẫn: việc đó cần đọc database.
 */
export function checkGuide(body: Record<string, unknown>, t: AdminT): { guide: GuideInput } | { error: string } {
  const text = (key: string, max: number) => (typeof body[key] === "string" ? body[key].trim().slice(0, max) : "");
  const name = text("name", 100);
  if (!name) return { error: t("Hướng dẫn viên cần có tên.") };

  const slug = toSlug(text("slug", 120) || name);
  if (!slug) return { error: t("Đường dẫn không hợp lệ.") };

  const photo = text("photo", 500);
  if (!isImagePath(photo)) return { error: t("Ảnh không hợp lệ.") };

  const rawGallery = Array.isArray(body.gallery) ? body.gallery : [];
  const gallery = [
    ...new Set(rawGallery.filter((item): item is string => typeof item === "string").map((item) => item.trim().slice(0, 500))),
  ].filter(Boolean);
  if (gallery.length > MAX_GUIDE_GALLERY) {
    return { error: t("Album chỉ được tối đa {count} ảnh.", { count: MAX_GUIDE_GALLERY }) };
  }
  if (!gallery.every(isImagePath)) return { error: t("Ảnh không hợp lệ.") };

  const years = body.experienceYears;
  const experienceYears =
    years === null || years === "" || years === undefined ? null : Math.round(Number(years));
  if (experienceYears !== null && (!Number.isFinite(experienceYears) || experienceYears < 0 || experienceYears > 60)) {
    return { error: t("Số năm kinh nghiệm phải từ 0 đến 60.") };
  }

  const whatsapp = text("whatsapp", 200);
  if (whatsapp && !whatsappHref(whatsapp)) return { error: t(WHATSAPP_ERROR) };
  const telegram = text("telegram", 200);
  if (telegram && !telegramHref(telegram)) return { error: t(TELEGRAM_ERROR) };

  const ru: GuideRu = {};
  const ruFields: [keyof GuideRu, string, number][] = [
    ["title", "titleRu", 120],
    ["languages", "languagesRu", 200],
    ["regions", "regionsRu", 200],
    ["summary", "summaryRu", MAX_GUIDE_SUMMARY],
    ["bio", "bioRu", MAX_GUIDE_BIO],
  ];
  for (const [field, key, max] of ruFields) {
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
      whatsapp,
      telegram,
      summary: text("summary", MAX_GUIDE_SUMMARY),
      bio: text("bio", MAX_GUIDE_BIO),
      ru: Object.keys(ru).length ? ru : null,
      visible: body.visible !== false,
    },
  };
}
