# Siberia Guide — website hướng dẫn viên du lịch Siberia (Việt / Anh)

Next.js 16 (App Router, Cache Components) + PostgreSQL (Drizzle) + Better Auth. Khung lấy từ
[Lilytech-team/toplist01](https://github.com/Lilytech-team/toplist01): giữ phần CMS viết bài, AI viết bài,
internal link, song ngữ; bỏ toàn bộ phần ngân hàng / xếp hạng / đánh giá.

## Có gì

**Site công khai** (tiếng Việt không tiền tố, tiếng Anh dưới `/en`)

| Đường dẫn | Nội dung |
| --- | --- |
| `/` | Trang chủ: hero, điểm đến (chuyên mục), bài mới, lý do chọn, kêu gọi đặt HDV |
| `/blog` | Cẩm nang: toàn bộ bài, lọc theo chuyên mục |
| `/category/<slug>` | Trang đích điểm đến (Hồ Baikal, Irkutsk, Altai…): giới thiệu + danh sách bài |
| `/blog/<slug>` | Bài viết: mục lục, bài liên quan, CTA đặt HDV, bình luận |
| `/contact` | Form đặt hướng dẫn viên → lưu vào **Yêu cầu tư vấn** trong admin |
| `/about`, `/privacy`, `/terms` | Trang thông tin, sửa trong admin |

**SEO đã làm sẵn**

- Title/description/OG theo từng trang, canonical + `hreflang` vi/en/x-default.
- JSON-LD: `WebSite` + `TravelAgency` (trang chủ), `BreadcrumbList` + `CollectionPage` (chuyên mục),
  `BreadcrumbList` + `BlogPosting` (bài viết).
- `sitemap.xml` có `lastModified` thật; bài **chưa dịch tiếng Anh** chỉ có URL tiếng Việt trong sitemap,
  còn trang `/en/...` của bài đó gắn `noindex` + canonical về bản tiếng Việt (tránh nội dung trùng).
- `robots.txt`, mã Google Analytics / GTM / xác minh Search Console: nhập ở **Admin → Quản lý SEO**.
- Trang render sẵn ở máy chủ, link thật tới mọi chuyên mục và bài (cho bot đi theo).

**Admin** (`/admin`)

- Bài viết: soạn thảo, duyệt bài theo vai trò (Tác giả / Biên tập / Admin), bản tiếng Anh, xem trước.
- **AI viết bài** (một bài hoặc hàng đợi từ Excel) và **AI dịch sang tiếng Anh** — cần `OPENAI_API_KEY`.
- **Internal link**: AI gợi ý và gắn link nội bộ giữa các bài, xem số link ra/vào từng bài.
- Chuyên mục = điểm đến: tên, đường dẫn, **đoạn giới thiệu (cũng là meta description)**, bản tiếng Anh.
- Yêu cầu tư vấn (form liên hệ), hội thoại Chat AI (thu tên + SĐT khách), bình luận, email nhận tin.
- Cấu hình trang chủ, thương hiệu, màu, logo, footer, SEO — không cần sửa code.

## Chạy trên máy

```bash
cp .env.example .env.local   # điền DATABASE_URL, BETTER_AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run db:migrate           # tạo bảng
npm run db:seed              # vai trò, tài khoản admin, 6 chuyên mục điểm đến mặc định
npm run db:seed-demo         # (tuỳ chọn) 36 bài demo song ngữ, bình luận, yêu cầu tư vấn… — `-- --reset` để xoá
npm run dev
```

Mở http://localhost:3000, admin ở http://localhost:3000/admin.

Trang quản trị có nút **VI / EN** ở cuối menu (và trang đăng nhập) để đổi ngôn ngữ giao diện. Bản dịch nằm trong
`src/lib/admin/i18n/en/*.ts`, khoá là chuỗi tiếng Việt gốc trong code: thêm chữ mới thì bọc `t("...")` và thêm
bản dịch vào file của nhóm màn hình tương ứng.

## Deploy lên server riêng (VPS)

Xem [DEPLOY.md](DEPLOY.md): cài cả server Ubuntu bằng một lệnh `bash scripts/install.sh --domain tenmien.com --email ban@example.com`, gắn domain, HTTPS. Sau đó mỗi lần cập nhật chỉ cần
`bash scripts/deploy.sh` trên server.

## Deploy lên Railway

Lúc build, Next.js prerender trang chủ, chuyên mục, bài viết… nên **build cần kết nối được database
đã có bảng**. `railway.json` đã đặt lệnh build là `npm run db:migrate && npm run build`.

1. Trong project Railway, thêm service **PostgreSQL**.
2. Ở service web → **Variables**, đặt:
   - `DATABASE_URL` = `${{Postgres.DATABASE_PUBLIC_URL}}` — dùng URL **public**, vì mạng nội bộ
     (`*.railway.internal`) của Railway không dùng được trong bước build.
   - `BETTER_AUTH_SECRET` = chuỗi ngẫu nhiên (`openssl rand -base64 32`) — thiếu biến này build cũng lỗi.
   - `BETTER_AUTH_URL` = domain của web (vd. `https://<tên>.up.railway.app`).
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, và tuỳ chọn `OPENAI_API_KEY`, `R2_*`.
3. **Settings → Networking → Generate Domain** để có địa chỉ xem web.
4. Sau lần deploy đầu, tạo admin và chuyên mục mặc định một lần (máy đã `railway login` và `railway link`):
   `railway run npm run db:seed`.

Không cấu hình R2 thì ảnh tải lên nằm trong `.data/` của container và **mất sau mỗi lần deploy**.

## Đưa lên mạng để SEO nhanh

1. Đặt domain thật vào `BETTER_AUTH_URL` (hoặc **Admin → Quản lý SEO → Địa chỉ website**) — sitemap,
   canonical và JSON-LD lấy domain từ đây.
2. Search Console: dán mã xác minh vào Admin → Quản lý SEO, rồi gửi `https://<domain>/sitemap.xml`.
3. Sửa giới thiệu từng chuyên mục (Admin → Quản lý chuyên mục) — đây là trang đích cho từ khoá
   "du lịch hồ Baikal", "tour Altai"…
4. Viết / cho AI viết bài theo cụm từ khoá của từng điểm đến, dịch tiếng Anh, chạy Internal link.
5. Tải ảnh thật (hero trang chủ, ảnh bìa bài) — ảnh hiện tại chỉ là minh hoạ SVG mặc định.
