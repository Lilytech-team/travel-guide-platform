/*
 * Đọc và ghi file Excel hướng dẫn viên ngay trên trình duyệt. Thư viện chỉ được
 * tải khi dùng tới. Tên cột theo ngôn ngữ quản trị; khi nhập, tên cột ở tiếng
 * Việt, tiếng Anh hay tiếng Serbia đều được nhận.
 */
import type { AdminT } from "@/lib/admin/i18n";
import type { Guide } from "@/lib/guides/types";
import {
  GUIDE_EXPORT_EXTRA,
  GUIDE_SHEET_COLUMNS,
  MAX_CELL,
  MAX_GUIDE_IMPORT_ROWS,
  guideColumnHeader,
  matchGuideSheetHeader,
  type GuideSheetKey,
  type GuideSheetRow,
} from "@/lib/guides/xlsx";
import { cellText, download, stamp } from "./post-xlsx";

const header = (value: string) => ({ value, fontWeight: "bold" as const });

/**
 * Các dòng hồ sơ trong sheet đầu tiên. Dòng tiêu đề cột là dòng đầu tiên có cột
 * "Họ và tên"; cột không nhận ra bị bỏ qua. Lỗi đọc file thì ném Error có lời nhắn.
 */
export async function readGuideSheet(file: File, t: AdminT): Promise<GuideSheetRow[]> {
  const { readSheet } = await import("read-excel-file/browser");
  let data: unknown[][];
  try {
    data = (await readSheet(file)) as unknown[][];
  } catch {
    throw new Error(t("Không đọc được file. Hãy chọn file Excel .xlsx (không hỗ trợ .xls cũ)."));
  }

  const headerIndex = data.findIndex((row) => row.some((cell) => matchGuideSheetHeader(cellText(cell)) === "name"));
  if (headerIndex < 0) {
    throw new Error(t('Không thấy cột "{column}". Hãy dùng file mẫu để nhập.', { column: t("Họ và tên") }));
  }

  const keys = data[headerIndex].map((cell) => matchGuideSheetHeader(cellText(cell)));
  const rows: GuideSheetRow[] = [];
  data.slice(headerIndex + 1).forEach((cells, index) => {
    const row: GuideSheetRow = { line: headerIndex + index + 2 };
    let filled = false;
    keys.forEach((key, column) => {
      const text = cellText(cells[column]);
      if (!key || !text || row[key]) return;
      row[key] = text.slice(0, MAX_CELL);
      filled = true;
    });
    if (filled) rows.push(row);
  });
  return rows;
}

const EXAMPLES: Partial<Record<GuideSheetKey, string>>[] = [
  {
    name: "Ivan Petrov",
    title: "Lead guide in Irkutsk",
    languages: "Russian, English",
    regions: "Lake Baikal, Irkutsk, Olkhon",
    experienceYears: "12",
    summary: "Born on the shores of Baikal, Ivan has led winter ice tours for over a decade.",
    bio: "First paragraph about the guide.\n\nSecond paragraph: strengths, favourite routes, stories with guests.",
    titleSr: "Glavni vodič u Irkutsku",
    languagesSr: "Ruski, engleski",
    regionsSr: "Bajkal, Irkutsk, Oljhon",
    summarySr: "Ivan je rođen na obali Bajkala i više od deset godina vodi zimske ture po ledu.",
    whatsapp: "+7 900 000 00 00",
    telegram: "@username",
    visible: "Có",
  },
  {
    name: "Anna Smirnova",
    title: "Altai trekking guide",
    languages: "Russian, English, German",
    regions: "Altai, Chuya Highway",
    experienceYears: "7",
    summary: "Mountain guide for multi-day treks in the Altai.",
    visible: "Không",
  },
];

/** File mẫu: sheet nhập liệu với hai dòng ví dụ, và sheet giải thích từng cột. */
export async function downloadGuideTemplate(t: AdminT) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const cell = (key: GuideSheetKey, value = "") => ({ value: key === "visible" && value ? t(value) : value, wrap: true });
  const blob = await writeXlsxFile([
    {
      sheet: t("Hướng dẫn viên"),
      stickyRowsCount: 1,
      columns: GUIDE_SHEET_COLUMNS.map(({ width }) => ({ width })),
      data: [
        GUIDE_SHEET_COLUMNS.map((column) =>
          header(column.key === "name" ? `${guideColumnHeader(column, t)} *` : guideColumnHeader(column, t)),
        ),
        ...EXAMPLES.map((example) => GUIDE_SHEET_COLUMNS.map(({ key }) => cell(key, example[key]))),
      ],
    },
    {
      sheet: t("Hướng dẫn điền"),
      columns: [{ width: 28 }, { width: 90 }],
      data: [
        [header(t("Cột")), header(t("Cách điền"))],
        ...GUIDE_SHEET_COLUMNS.map((column) => [
          { value: guideColumnHeader(column, t) },
          { value: t(column.note), wrap: true },
        ]),
        [{ value: "" }, { value: "" }],
        [
          { value: t("Lưu ý") },
          {
            value: t(
              "Xóa hai dòng ví dụ trước khi nhập. Mỗi lần nhập tối đa {n} hướng dẫn viên. Ảnh chân dung và album tải lên trong trang quản trị rồi dán đường dẫn vào đây, hoặc để trống và thêm ảnh sau.",
              { n: MAX_GUIDE_IMPORT_ROWS },
            ),
            wrap: true,
          },
        ],
      ],
    },
  ]).toBlob();
  download(blob, "mau-nhap-huong-dan-vien.xlsx");
}

/** Giá trị một cột của hồ sơ, đúng định dạng nhập lại được. */
function guideCell(guide: Guide, key: GuideSheetKey, t: AdminT): string | number | null {
  if (key === "experienceYears") return guide.experienceYears;
  if (key === "gallery") return guide.gallery.join("\n");
  if (key === "visible") return guide.visible ? t("Có") : t("Không");
  return guide[key];
}

/** Xuất toàn bộ hồ sơ (theo thứ tự hiện tại) ra file .xlsx. */
export async function exportGuidesXlsx(guides: Guide[], t: AdminT) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const origin = window.location.origin;
  const blob = await writeXlsxFile(
    [
      [...GUIDE_SHEET_COLUMNS.map((column) => header(guideColumnHeader(column, t))), header(t(GUIDE_EXPORT_EXTRA.label))],
      ...guides.map((guide) => [
        ...GUIDE_SHEET_COLUMNS.map(({ key }) => ({ value: guideCell(guide, key, t) ?? "", wrap: key === "bio" || key === "bioSr" })),
        { value: `${origin}/guides/${guide.slug}` },
      ]),
    ],
    {
      sheet: t("Hướng dẫn viên"),
      stickyRowsCount: 1,
      columns: [...GUIDE_SHEET_COLUMNS, GUIDE_EXPORT_EXTRA].map(({ width }) => ({ width })),
    },
  ).toBlob();
  download(blob, `huong-dan-vien-${stamp()}.xlsx`);
}
