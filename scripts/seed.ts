/**
 * Khởi tạo lần đầu, chạy lại nhiều lần không sao:
 *
 * 1. Tạo các vai trò có sẵn (Admin, Biên tập viên, Tác giả…) theo
 *    `BUILT_IN_ROLES`; vai trò đã có thì giữ nguyên quyền đang đặt.
 * 2. Tạo tài khoản quản trị đầu tiên từ ADMIN_EMAIL / ADMIN_PASSWORD
 *    (bỏ qua khi email đó đã có tài khoản).
 * 3. Tạo các chuyên mục điểm đến mặc định, không ghi đè chuyên mục đã có.
 *
 *   npm run db:seed
 */
import "./env";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { BUILT_IN_ROLES } from "@/lib/auth/permissions";
import { db, pool, schema } from "@/lib/db";
import { DEMO_CATEGORIES } from "./demo-posts";

async function seedRoles() {
  const now = Date.now();
  const rows = await db
    .insert(schema.role)
    .values(
      BUILT_IN_ROLES.map((role, i) => ({
        id: role.key,
        name: role.name,
        description: role.description,
        permissions: role.permissions,
        // created_at tăng dần để danh sách vai trò giữ đúng thứ tự này
        createdAt: new Date(now + i * 1000),
      })),
    )
    .onConflictDoNothing()
    .returning({ id: schema.role.id });
  console.log(`✓ Thêm ${rows.length} vai trò.`);
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.log("· Chưa đặt ADMIN_EMAIL / ADMIN_PASSWORD — bỏ qua tài khoản quản trị.");
    return;
  }
  if (password.length < 8) throw new Error("ADMIN_PASSWORD cần ít nhất 8 ký tự.");

  const [existing] = await db.select().from(schema.user).where(eq(schema.user.email, email));
  if (existing) {
    console.log(`· ${email} đã tồn tại (${existing.role}) — giữ nguyên.`);
    return;
  }

  const userId = randomUUID();
  await db.transaction(async (tx) => {
    await tx.insert(schema.user).values({
      id: userId,
      name: process.env.ADMIN_NAME?.trim() || "Siberia Guide team",
      email,
      emailVerified: true,
      role: "admin",
    });
    // Dạng bản ghi mà đăng nhập email/mật khẩu của Better Auth tìm tới
    await tx.insert(schema.account).values({
      id: randomUUID(),
      accountId: userId,
      providerId: "credential",
      userId,
      password: await hashPassword(password),
    });
  });
  console.log(`✓ Đã tạo tài khoản quản trị ${email}.`);
}

/**
 * Chuyên mục = trang đích "điểm đến" (/category/<slug>), tiếng Anh kèm bản tiếng
 * Serbia (danh sách ở scripts/demo-posts). Sửa trong trang quản trị "Quản lý chuyên mục".
 */
async function seedCategories() {
  const rows = await db
    .insert(schema.postCategory)
    .values(
      DEMO_CATEGORIES.map((c, position) => ({
        id: c.slug,
        slug: c.slug,
        name: c.name,
        description: c.description,
        sr: c.sr,
        position,
      })),
    )
    .onConflictDoNothing()
    .returning({ id: schema.postCategory.id });
  console.log(`✓ Thêm ${rows.length} chuyên mục.`);
}

async function main() {
  await seedRoles();
  await seedAdmin();
  await seedCategories();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
