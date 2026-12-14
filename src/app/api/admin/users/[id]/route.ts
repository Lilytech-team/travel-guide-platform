import { revalidatePath, revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { auth } from "@/lib/auth";
import { COMMENTS_TAG } from "@/lib/comments/public";
import { emailTaken, roleOf, setUserRole, updateProfile } from "@/lib/users/store";
import { authErrorOf, readAccount } from "../validate";

const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

export async function PUT(request: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  const guard = await authorize("admin");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const { id } = await ctx.params;
  const current = await roleOf(id);
  if (!current) return fail(t("Tài khoản không còn tồn tại."), 404);

  const result = await readAccount(request, t, false);
  if ("error" in result) return result.error;
  const { name, email, password, role, country, image } = result.account;
  // Tự hạ quyền mình thì có thể không còn ai quản lý được tài khoản
  if (id === guard.session.user.id && role !== current) return fail(t("Bạn không thể tự đổi vai trò của mình."));
  if (await emailTaken(email, id)) return fail(t("Email này đã có tài khoản khác."));

  try {
    await updateProfile(id, { name, email, country, image });
    const requestHeaders = await headers();
    if (role !== current) {
      await setUserRole(id, role);
      // Phiên cũ còn giữ vai trò cũ; đăng xuất để quyền mới có hiệu lực ngay
      await auth.api.revokeUserSessions({ body: { userId: id }, headers: requestHeaders });
    }
    if (password) {
      await auth.api.setUserPassword({ body: { userId: id, newPassword: password }, headers: requestHeaders });
    }
  } catch (error) {
    return authErrorOf(error, t("Không lưu được tài khoản. Vui lòng thử lại."));
  }
  revalidatePath("/admin/users", "layout");
  // Tên người viết hiện kèm bình luận ngoài site
  revalidateTag(COMMENTS_TAG, { expire: 0 });
  return NextResponse.json({ id });
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  const guard = await authorize("admin");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const { id } = await ctx.params;
  if (id === guard.session.user.id) return fail(t("Bạn không thể tự xóa tài khoản của mình."));
  if (!(await roleOf(id))) return fail(t("Tài khoản không còn tồn tại."), 404);

  try {
    // Bài viết đứng tên tài khoản này được giữ lại, chỉ bỏ trống người phụ trách
    await auth.api.removeUser({ body: { userId: id }, headers: await headers() });
  } catch (error) {
    return authErrorOf(error, t("Không xóa được tài khoản. Vui lòng thử lại."));
  }
  revalidatePath("/admin/users", "layout");
  // Tên người viết hiện kèm bình luận ngoài site
  revalidateTag(COMMENTS_TAG, { expire: 0 });
  return NextResponse.json({ ok: true });
}
