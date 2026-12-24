import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { checkGuide } from "@/lib/guides/check";
import { GUIDES_TAG } from "@/lib/guides/public";
import { createGuide, guidesBySlug, updateGuide } from "@/lib/guides/store";
import type { GuideInput } from "@/lib/guides/types";
import {
  GUIDE_SHEET_COLUMNS,
  MAX_CELL,
  MAX_GUIDE_IMPORT_ROWS,
  readVisible,
  splitPaths,
  type GuideImportPreview,
  type GuideImportResult,
  type GuideSheetRow,
} from "@/lib/guides/xlsx";
import { toSlug } from "@/lib/slug";

const KEYS = new Set<string>(GUIDE_SHEET_COLUMNS.map((column) => column.key));

/** Các dòng trình duyệt gửi lên, chỉ giữ cột đã biết; sai định dạng thì null. */
function readRows(value: unknown): GuideSheetRow[] | null {
  if (!Array.isArray(value)) return null;
  const rows: GuideSheetRow[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const source = item as Record<string, unknown>;
    if (typeof source.line !== "number") return null;
    const row: GuideSheetRow = { line: source.line };
    for (const [key, cell] of Object.entries(source)) {
      if (KEYS.has(key) && typeof cell === "string") row[key as keyof Omit<GuideSheetRow, "line">] = cell.slice(0, MAX_CELL);
    }
    rows.push(row);
  }
  return rows;
}

/**
 * Nhập hướng dẫn viên từ file Excel (trình duyệt đã đọc file thành các dòng).
 * Dòng có Đường dẫn trùng hồ sơ đã có thì cập nhật hồ sơ đó, còn lại tạo mới ở cuối danh sách.
 * `mode: "check"` chỉ kiểm tra; `mode: "create"` ghi các dòng hợp lệ.
 */
export async function POST(request: Request) {
  const guard = await authorize("site.pages");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const rows = readRows(body?.rows);
  if (!rows) return NextResponse.json({ error: t("Dữ liệu không hợp lệ.") }, { status: 400 });
  if (rows.length === 0) return NextResponse.json({ error: t("File không có dòng hướng dẫn viên nào.") }, { status: 400 });
  if (rows.length > MAX_GUIDE_IMPORT_ROWS) {
    return NextResponse.json(
      { error: t("Mỗi lần nhập tối đa {n} hướng dẫn viên.", { n: MAX_GUIDE_IMPORT_ROWS }) },
      { status: 400 },
    );
  }

  const existing = await guidesBySlug();
  /** Đường dẫn đã dùng bởi dòng trước trong file → số dòng. */
  const usedInFile = new Map<string, number>();
  const previews: GuideImportPreview[] = [];
  const work: { line: number; id?: string; guide: GuideInput }[] = [];

  for (const row of rows) {
    const preview: GuideImportPreview = {
      line: row.line,
      name: row.name?.trim() ?? "",
      slug: "",
      action: "create",
      errors: [],
      warnings: [],
    };
    previews.push(preview);

    const visible = readVisible(row.visible);
    if (visible === null) preview.errors.push(t('Cột "Hiện trên website" chỉ nhận Có hoặc Không.'));

    const ownSlug = toSlug(row.slug ?? "");
    const match = ownSlug ? existing.get(ownSlug) : undefined;
    const gallery = splitPaths(row.gallery);
    const checked = checkGuide(
      {
        ...row,
        // Cập nhật mà để trống ảnh, link chat thì giữ cái đang có (file cũ chưa có các cột này)
        photo: row.photo?.trim() || match?.photo || "",
        gallery: gallery.length ? gallery : (match?.gallery ?? []),
        whatsapp: row.whatsapp?.trim() || match?.whatsapp || "",
        telegram: row.telegram?.trim() || match?.telegram || "",
        experienceYears: row.experienceYears?.trim() ?? "",
        visible: visible ?? true,
      },
      t,
    );
    if ("error" in checked) {
      preview.errors.push(checked.error);
      continue;
    }
    const guide = checked.guide;

    if (match) {
      preview.action = "update";
    } else if (!ownSlug) {
      // Không ghi đường dẫn: luôn tạo mới, trùng thì thêm số
      const base = guide.slug;
      let n = 2;
      while (existing.has(guide.slug) || usedInFile.has(guide.slug)) guide.slug = `${base}-${n++}`;
      if (guide.slug !== base) {
        preview.warnings.push(t("Đường dẫn {from} đã có, đổi thành {to}.", { from: base, to: guide.slug }));
      }
    }
    preview.slug = guide.slug;

    const earlier = usedInFile.get(guide.slug);
    if (earlier !== undefined) {
      preview.errors.push(t("Đường dẫn trùng với dòng {line}.", { line: earlier }));
      continue;
    }
    usedInFile.set(guide.slug, row.line);
    if (preview.errors.length === 0) work.push({ line: row.line, id: match?.id, guide });
  }

  const result: GuideImportResult = { previews, created: 0, updated: 0 };
  if (body?.mode === "create" && work.length) {
    // Lần lượt từng dòng để hồ sơ mới đứng cuối theo đúng thứ tự trong file
    for (const item of work) {
      if (item.id) {
        if (await updateGuide(item.id, item.guide)) result.updated++;
      } else {
        await createGuide(item.guide);
        result.created++;
      }
    }
    revalidatePath("/admin/guides");
    revalidateTag(GUIDES_TAG, { expire: 0 });
  }
  return NextResponse.json(result);
}
