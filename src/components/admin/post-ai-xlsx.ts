/*
 * File Excel của hàng đợi viết bài AI: mỗi dòng một tiêu đề, kèm chuyên mục và
 * (tuỳ chọn) từ khoá, ghi chú cho AI. Thư viện chỉ tải khi dùng tới.
 * Tiêu đề cột của file mẫu theo ngôn ngữ quản trị; khi đọc nhận cả khoá tiếng Việt gốc lẫn tên tiếng Anh, tiếng Serbia.
 */
import type { AdminT } from "@/lib/admin/i18n";
import { ADMIN_EN } from "@/lib/admin/i18n/en";
import { ADMIN_SR } from "@/lib/admin/i18n/sr";
import type { AiSheetRow } from "@/lib/posts/ai-queue-types";

type Key = "title" | "category" | "keyword" | "note";

const COLUMNS: { key: Key; header: string; aliases: string[]; width: number; example: [string, string] }[] = [
  {
    key: "title",
    header: "Tiêu đề *",
    aliases: ["tieu de", "title", "ten bai viet", "naslov"],
    width: 60,
    example: [
      "Lake Baikal in winter: a practical travel guide",
      "5-day Irkutsk and Olkhon Island itinerary",
    ],
  },
  {
    key: "category",
    header: "Chuyên mục của bài",
    aliases: ["chuyen muc", "category", "danh muc", "categories", "kategorija", "kategorije"],
    width: 24,
    example: ["Siberia travel tips", "Sample itineraries"],
  },
  {
    key: "keyword",
    header: "Từ khoá",
    aliases: ["tu khoa", "keyword", "tu khoa chinh", "tu khoa seo", "kljucna rec"],
    width: 30,
    example: ["lake baikal in winter", ""],
  },
  {
    key: "note",
    header: "Ghi chú cho AI",
    aliases: ["ghi chu", "note", "notes", "note for ai", "notes for ai", "huong noi dung", "yeu cau", "napomena", "napomene za ai"],
    width: 60,
    example: ["When the ice is safe, cold-weather clothing, include a packing checklist", ""],
  },
];

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .toLowerCase();

const LOOKUP = new Map<string, Key>(
  COLUMNS.flatMap((column) => [column.header, ADMIN_EN[column.header], ADMIN_SR[column.header], ...column.aliases].map((name) => [normalize(name), column.key] as const)),
);

const text = (value: unknown) => (value === null || value === undefined ? "" : String(value).trim());

/** Các dòng của sheet đầu tiên. Dòng tiêu đề cột là dòng đầu tiên có cột "Tiêu đề". */
export async function readAiSheet(file: File, t: AdminT): Promise<AiSheetRow[]> {
  const { readSheet } = await import("read-excel-file/browser");
  let data: unknown[][];
  try {
    data = (await readSheet(file)) as unknown[][];
  } catch {
    throw new Error(t("Không đọc được file. Hãy chọn file Excel .xlsx (không hỗ trợ .xls cũ)."));
  }
  const headerIndex = data.findIndex((row) => row.some((cell) => LOOKUP.get(normalize(text(cell))) === "title"));
  if (headerIndex < 0) throw new Error(t('Không thấy cột "Tiêu đề". Hãy dùng file mẫu.'));

  const keys = data[headerIndex].map((cell) => LOOKUP.get(normalize(text(cell))));
  const rows: AiSheetRow[] = [];
  data.slice(headerIndex + 1).forEach((cells, index) => {
    const row: AiSheetRow = { line: headerIndex + index + 2, title: "", category: "", keyword: "", note: "" };
    keys.forEach((key, column) => {
      if (key && !row[key]) row[key] = text(cells[column]).slice(0, 1000);
    });
    if (row.title || row.category || row.keyword || row.note) rows.push(row);
  });
  return rows;
}

/** File mẫu với hai dòng ví dụ (dữ liệu ví dụ bằng tiếng Anh, ngôn ngữ gốc của bài). */
export async function downloadAiTemplate(t: AdminT) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const blob = await writeXlsxFile(
    [
      COLUMNS.map((column) => ({ value: t(column.header), fontWeight: "bold" as const })),
      ...[0, 1].map((i) => COLUMNS.map((column) => ({ value: column.example[i], wrap: true }))),
    ],
    { sheet: t("Bài viết"), stickyRowsCount: 1, columns: COLUMNS.map(({ width }) => ({ width })) },
  ).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "ai-posts-template.xlsx";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
