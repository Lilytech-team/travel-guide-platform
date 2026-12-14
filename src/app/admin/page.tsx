import { redirect } from "next/navigation";

// Trang chỉ chuyển hướng, không có giao diện để kiểm tra điều hướng tức thì
export const instant = false;

export default function AdminPage() {
  redirect("/admin/posts");
}
