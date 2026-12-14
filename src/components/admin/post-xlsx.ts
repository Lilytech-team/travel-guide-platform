/*
 * Đọc và ghi file Excel bài viết ngay trên trình duyệt. Thư viện chỉ được tải
 * khi dùng tới, không làm nặng trang danh sách.
 */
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

/** Giá trị một ô thành chữ. Ô ngày của Excel thành yyyy-mm-dd. */
function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : value.toISOString().slice(0, 10);
  return String(value).trim();
}

/**
 * Các dòng bài viết trong sheet đầu tiên. Dòng tiêu đề cột là dòng đầu tiên có cột
 * "Tiêu đề"; các cột không nhận ra bị bỏ qua. Lỗi đọc file thì ném Error có lời nhắn.
 */
export async function readPostSheet(file: File): Promise<PostSheetRow[]> {
  const { readSheet } = await import("read-excel-file/browser");
  let data: unknown[][];
  try {
    data = (await readSheet(file)) as unknown[][];
  } catch {
    throw new Error("Không đọc được file. Hãy chọn file Excel .xlsx (không hỗ trợ .xls cũ).");
  }

  const headerIndex = data.findIndex((row) => row.some((cell) => matchPostSheetHeader(cellText(cell)) === "title"));
  if (headerIndex < 0) throw new Error('Không thấy cột "Tiêu đề". Hãy dùng file mẫu để nhập.');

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

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const stamp = () => new Date().toLocaleDateString("sv-SE").replaceAll("-", "");

const EXAMPLES: Partial<Record<PostSheetKey, string>>[] = [
  {
    title: "Kinh nghiệm du lịch hồ Baikal mùa đông",
    slug: "",
    status: "Bản nháp",
    publishedAt: new Date().toLocaleDateString("sv-SE"),
    excerpt: "Thời điểm có băng đẹp, trang phục chống rét và những trải nghiệm nên thử trên hồ Baikal mùa đông.",
    content:
      "Đoạn mở đầu của bài viết.\n\n## Khi nào mặt hồ đóng băng\n\nMỗi dòng trống tách thành một đoạn mới.\n\n- Ý thứ nhất\n- Ý thứ hai",
  },
  {
    title: "Lịch trình 5 ngày Irkutsk – Olkhon",
    status: "Chờ duyệt",
    excerpt: "Gợi ý lịch trình 5 ngày từ Irkutsk ra đảo Olkhon cho chuyến đi đầu tiên tới Baikal.",
    content: "<p>Nội dung viết bằng <strong>HTML</strong> cũng được.</p><h2>Ngày 1</h2><p>Khám phá trung tâm Irkutsk.</p>",
    titleEn: "5-day Irkutsk – Olkhon itinerary",
  },
];

/** File mẫu: sheet nhập liệu với hai dòng ví dụ, và sheet giải thích từng cột. */
export async function downloadPostTemplate() {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const blob = await writeXlsxFile([
    {
      sheet: "Bài viết",
      stickyRowsCount: 1,
      columns: POST_SHEET_COLUMNS.map(({ width }) => ({ width })),
      data: [
        POST_SHEET_COLUMNS.map((column) => header(column.key === "title" ? `${column.header} *` : column.header)),
        ...EXAMPLES.map((example) => POST_SHEET_COLUMNS.map(({ key }) => ({ value: example[key] ?? "", wrap: true }))),
      ],
    },
    {
      sheet: "Hướng dẫn",
      columns: [{ width: 20 }, { width: 90 }],
      data: [
        [header("Cột"), header("Cách điền")],
        ...POST_SHEET_COLUMNS.map((column) => [{ value: column.header }, { value: column.note, wrap: true }]),
        [{ value: "" }, { value: "" }],
        [{ value: "Lưu ý" }, { value: "Xóa hai dòng ví dụ trước khi nhập. Mỗi lần nhập tối đa 200 bài.", wrap: true }],
      ],
    },
  ]).toBlob();
  download(blob, "mau-nhap-bai-viet.xlsx");
}

/** Xuất các bài theo `ids` ra file .xlsx. Trả về lỗi để hiện cho người dùng, null khi xong. */
export async function exportPostsXlsx(ids: string[]): Promise<string | null> {
  const response = await fetch("/api/admin/posts/export", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
  }).catch(() => null);
  const result = (await response?.json().catch(() => null)) as { rows?: PostExportRow[]; error?: string } | null;
  if (!response?.ok || !result?.rows) return result?.error ?? "Không xuất được file. Vui lòng thử lại.";

  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const blob = await writeXlsxFile(
    [
      [...POST_SHEET_COLUMNS.map((column) => header(column.header)), ...POST_EXPORT_EXTRA.map((extra) => header(extra.header))],
      ...result.rows.map((row) => [
        ...POST_SHEET_COLUMNS.map(({ key }) => ({ value: row[key] })),
        { value: row.link },
        { value: row.updatedAt },
        { value: row.id },
      ]),
    ],
    {
      sheet: "Bài viết",
      stickyRowsCount: 1,
      columns: [...POST_SHEET_COLUMNS, ...POST_EXPORT_EXTRA].map(({ width }) => ({ width })),
    },
  ).toBlob();
  download(blob, `bai-viet-${stamp()}.xlsx`);
  return null;
}
