/*
 * Đọc và ghi file Excel bài viết ngay trên trình duyệt. Thư viện chỉ được tải
 * khi dùng tới, không làm nặng trang danh sách.
 * Tên cột, tên sheet, sheet hướng dẫn và lời báo lỗi theo ngôn ngữ quản trị; khi nhập
 * nhận tên cột ở mọi ngôn ngữ, nên file tải về khi đang ở tiếng Anh vẫn nhập được ở tiếng Serbia.
 */
import { adminTranslator, type AdminT } from "@/lib/admin/i18n";
import {
  MAX_CELL,
  POST_EXPORT_EXTRA,
  POST_SHEET_COLUMNS,
  matchPostSheetHeader,
  type PostExportRow,
  type PostSheetKey,
  type PostSheetRow,
} from "@/lib/posts/xlsx";

const header = (value: string) => ({ value, fontWeight: "bold" as const });

/** Người gọi chưa truyền `t` thì dùng tiếng Anh, ngôn ngữ quản trị mặc định. */
const EN = adminTranslator("en");

/** Giá trị một ô thành chữ. Ô ngày của Excel thành yyyy-mm-dd. */
export function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : value.toISOString().slice(0, 10);
  return String(value).trim();
}

/**
 * Các dòng bài viết trong sheet đầu tiên. Dòng tiêu đề cột là dòng đầu tiên có cột
 * "Tiêu đề"; các cột không nhận ra bị bỏ qua. Lỗi đọc file thì ném Error có lời nhắn.
 */
export async function readPostSheet(file: File, t: AdminT): Promise<PostSheetRow[]> {
  const { readSheet } = await import("read-excel-file/browser");
  let data: unknown[][];
  try {
    data = (await readSheet(file)) as unknown[][];
  } catch {
    throw new Error(t("Không đọc được file. Hãy chọn file Excel .xlsx (không hỗ trợ .xls cũ)."));
  }

  const headerIndex = data.findIndex((row) => row.some((cell) => matchPostSheetHeader(cellText(cell)) === "title"));
  if (headerIndex < 0) throw new Error(t('Không thấy cột "Tiêu đề". Hãy dùng file mẫu để nhập.'));

  const keys = data[headerIndex].map((cell) => matchPostSheetHeader(cellText(cell)));
  const rows: PostSheetRow[] = [];
  data.slice(headerIndex + 1).forEach((cells, index) => {
    const row: PostSheetRow = { line: headerIndex + index + 2 };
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

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const stamp = () => new Date().toLocaleDateString("sv-SE").replaceAll("-", "");

const EXAMPLES: Partial<Record<PostSheetKey, string>>[] = [
  {
    title: "Lake Baikal in winter: what to know before you go",
    slug: "",
    status: "Draft",
    publishedAt: new Date().toLocaleDateString("sv-SE"),
    excerpt: "When the ice is at its best, what to wear in the cold and the experiences worth trying on frozen Lake Baikal.",
    content:
      "Opening paragraph of the post.\n\n## When does the lake freeze?\n\nEach blank line starts a new paragraph.\n\n- First point\n- Second point",
  },
  {
    title: "5-day Irkutsk – Olkhon itinerary",
    status: "Pending",
    excerpt: "A suggested 5-day route from Irkutsk to Olkhon Island for a first trip to Baikal.",
    content: "<p>You can also write the content in <strong>HTML</strong>.</p><h2>Day 1</h2><p>Explore central Irkutsk.</p>",
    titleSr: "Petodnevni plan puta: Irkutsk – Oljhon",
  },
];

/** File mẫu: sheet nhập liệu với hai dòng ví dụ, và sheet giải thích từng cột. */
export async function downloadPostTemplate(t: AdminT) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const blob = await writeXlsxFile([
    {
      sheet: t("Bài viết"),
      stickyRowsCount: 1,
      columns: POST_SHEET_COLUMNS.map(({ width }) => ({ width })),
      data: [
        POST_SHEET_COLUMNS.map((column) => header(column.key === "title" ? `${t(column.header)} *` : t(column.header))),
        ...EXAMPLES.map((example) => POST_SHEET_COLUMNS.map(({ key }) => ({ value: example[key] ?? "", wrap: true }))),
      ],
    },
    {
      sheet: t("Hướng dẫn"),
      columns: [{ width: 20 }, { width: 90 }],
      data: [
        [header(t("Cột")), header(t("Cách điền"))],
        ...POST_SHEET_COLUMNS.map((column) => [{ value: t(column.header) }, { value: t(column.note), wrap: true }]),
        [{ value: "" }, { value: "" }],
        [{ value: t("Lưu ý") }, { value: t("Xóa hai dòng ví dụ trước khi nhập. Mỗi lần nhập tối đa 200 bài."), wrap: true }],
      ],
    },
  ]).toBlob();
  download(blob, "posts-import-template.xlsx");
}

/** Xuất các bài theo `ids` ra file .xlsx. Trả về lỗi để hiện cho người dùng, null khi xong. */
export async function exportPostsXlsx(ids: string[], t: AdminT = EN): Promise<string | null> {
  const response = await fetch("/api/admin/posts/export", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
  }).catch(() => null);
  const result = (await response?.json().catch(() => null)) as { rows?: PostExportRow[]; error?: string } | null;
  if (!response?.ok || !result?.rows) return result?.error ?? t("Không xuất được file. Vui lòng thử lại.");

  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const blob = await writeXlsxFile(
    [
      [...POST_SHEET_COLUMNS.map((column) => header(t(column.header))), ...POST_EXPORT_EXTRA.map((extra) => header(t(extra.header)))],
      ...result.rows.map((row) => [
        ...POST_SHEET_COLUMNS.map(({ key }) => ({ value: row[key] })),
        { value: row.link },
        { value: row.updatedAt },
        { value: row.id },
      ]),
    ],
    {
      sheet: t("Bài viết"),
      stickyRowsCount: 1,
      columns: [...POST_SHEET_COLUMNS, ...POST_EXPORT_EXTRA].map(({ width }) => ({ width })),
    },
  ).toBlob();
  download(blob, `posts-${stamp()}.xlsx`);
  return null;
}
