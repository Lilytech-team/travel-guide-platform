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
      name: process.env.ADMIN_NAME?.trim() || "Quản trị viên",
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
 * Chuyên mục = trang đích "điểm đến" (/danh-muc/<slug>). Slug tiếng Việt không
 * dấu, ngắn, chứa từ khoá chính. Sửa tên, giới thiệu, bản tiếng Anh trong
 * trang quản trị "Quản lý chuyên mục".
 */
const CATEGORIES: { slug: string; name: string; nameEn: string; description: string; descriptionEn: string }[] = [
  {
    slug: "ho-baikal",
    name: "Hồ Baikal",
    nameEn: "Lake Baikal",
    description:
      "Kinh nghiệm du lịch hồ Baikal theo mùa: mùa băng xanh tháng 2–3, mùa hè trên đảo Olkhon, cách đi từ Irkutsk, nơi ở, chi phí và những điểm không nên bỏ lỡ.",
    descriptionEn:
      "Seasonal Lake Baikal travel tips: blue ice in February–March, summer on Olkhon Island, getting there from Irkutsk, where to stay, costs and must-see spots.",
  },
  {
    slug: "irkutsk",
    name: "Irkutsk",
    nameEn: "Irkutsk",
    description:
      "Irkutsk – cửa ngõ vào hồ Baikal: đi lại từ sân bay, khu phố cổ, ăn gì, ở đâu và lịch trình 1–2 ngày trước khi ra hồ.",
    descriptionEn:
      "Irkutsk, the gateway to Lake Baikal: airport transfers, the old town, where to eat and stay, and a 1–2 day itinerary before heading to the lake.",
  },
  {
    slug: "altai",
    name: "Altai",
    nameEn: "Altai",
    description:
      "Dãy núi Altai với thung lũng, hồ núi và đường Chuysky: thời điểm đẹp nhất, cung đường gợi ý và lưu ý khi đi xe đường dài.",
    descriptionEn:
      "The Altai Mountains, valleys, alpine lakes and the Chuysky Trakt: best time to go, suggested routes and tips for long road trips.",
  },
  {
    slug: "tau-xuyen-siberia",
    name: "Tàu xuyên Siberia",
    nameEn: "Trans-Siberian Railway",
    description:
      "Hành trình tàu xuyên Siberia: chọn chặng, hạng ghế, đặt vé, sinh hoạt trên tàu và các ga nên dừng lại.",
    descriptionEn:
      "Riding the Trans-Siberian: choosing a route and class, booking tickets, life on board and the stops worth getting off for.",
  },
  {
    slug: "kinh-nghiem",
    name: "Kinh nghiệm du lịch Siberia",
    nameEn: "Siberia travel tips",
    description:
      "Thông tin cần biết trước chuyến đi: thời tiết từng tháng, trang phục mùa đông, visa, tiền tệ và thanh toán, sim điện thoại, an toàn.",
    descriptionEn:
      "What to know before you go: monthly weather, winter clothing, visas, money and payments, SIM cards and safety.",
  },
  {
    slug: "lich-trinh",
    name: "Lịch trình gợi ý",
    nameEn: "Sample itineraries",
    description:
      "Lịch trình du lịch Siberia 4–10 ngày đã chạy thực tế, kèm chi phí tham khảo và phương án khi thời tiết xấu.",
    descriptionEn:
      "Tested 4–10 day Siberia itineraries with reference costs and backup plans for bad weather.",
  },
];

async function seedCategories() {
  const rows = await db
    .insert(schema.postCategory)
    .values(
      CATEGORIES.map((c, position) => ({
        id: c.slug,
        slug: c.slug,
        name: c.name,
        description: c.description,
        en: { name: c.nameEn, description: c.descriptionEn },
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
