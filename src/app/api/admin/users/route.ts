import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/auth";
import { getAdminT } from "@/lib/admin/i18n/server";
import { auth } from "@/lib/auth";
import { ADMIN_ROLE, USER_ROLE } from "@/lib/auth/permissions";
import { emailTaken, setUserRole, updateProfile } from "@/lib/users/store";
import { authErrorOf, readAccount } from "./validate";

export async function POST(request: Request) {
  const guard = await authorize("admin");
  if ("error" in guard) return guard.error;
  const t = await getAdminT();

  const result = await readAccount(request, t, true);
  if ("error" in result) return result.error;
  const { name, email, password, role, country, image } = result.account;
  if (await emailTaken(email)) {
    return NextResponse.json({ error: t("Email này đã có tài khoản.") }, { status: 400 });
  }

  try {
    const { user } = await auth.api.createUser({
      body: { name, email, role: role === ADMIN_ROLE ? ADMIN_ROLE : USER_ROLE, ...(password && { password }) },
      headers: await headers(),
    });
    if (role !== ADMIN_ROLE && role !== USER_ROLE) await setUserRole(user.id, role);
    if (country || image) await updateProfile(user.id, { name, email, country, image });
    revalidatePath("/admin/users", "layout");
    return NextResponse.json({ id: user.id }, { status: 201 });
  } catch (error) {
    return authErrorOf(error, t("Không tạo được tài khoản. Vui lòng thử lại."));
  }
}
