
/** Một tài khoản trên trang người dùng và nhân sự. */
export type AccountRow = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  country: string | null;
  /** Bài viết đứng tên tác giả, biên tập hoặc kiểm duyệt */
  postCount: number;
  commentCount: number;
  /** ISO, để sắp xếp mới nhất / cũ nhất */
  createdAt: string;
};

/** Hai tab của trang: người dùng trang công khai và nhân sự quản trị. */
export type AccountKind = "user" | "staff";

/** Những gì modal tạo/sửa gửi lên. */
export type AccountInput = {
  name: string;
  email: string;
  /** Bỏ trống khi sửa để giữ mật khẩu cũ */
  password: string;
  /** Khóa vai trò (bảng `role`); người dùng là "user" */
  role: string;
  /** Chỉ người dùng; một giá trị trong COUNTRIES */
  country: string | null;
  /** Ảnh đại diện đã tải lên */
  image: string | null;
};

export const ACCOUNT_SORTS = {
  newest: "Mới nhất",
  oldest: "Cũ nhất",
  name: "Tên A–Z",
} as const;

export type AccountSort = keyof typeof ACCOUNT_SORTS;

export function sortAccounts(rows: AccountRow[], sort: AccountSort | "") {
  if (!sort) return rows;
  return [...rows].sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name, "en");
    return sort === "newest" ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt);
  });
}
