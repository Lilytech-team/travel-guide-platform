# Deploy lên server trắng (Ubuntu) và gắn domain

Hướng dẫn cho một VPS mới cài Ubuntu 24.04: Postgres, Node, pm2 và nginx chạy chung một máy, HTTPS miễn phí
bằng Let's Encrypt. Trong các lệnh bên dưới, thay `tenmien.com` bằng domain thật và `MAT_KHAU_DB` bằng
mật khẩu database tự đặt.

> Lúc build, Next.js prerender trang chủ, chuyên mục, bài viết… nên **build cần kết nối được database đã có
> bảng**. Vì vậy build ngay trên server, sau khi đã tạo database và chạy migrate.

## Cài bằng một lệnh (khuyên dùng)

`deploy/install.sh` làm thay toàn bộ phần *Làm một lần khi cài server mới* bên dưới: cài phần mềm, thêm swap
khi RAM ít, bật tường lửa, tạo database với mật khẩu ngẫu nhiên, tạo `.env.production` (hỏi email và mật khẩu
admin đầu tiên), cấu hình nginx, xin HTTPS, build, chạy app và bật pm2 cùng server. Chạy lại nhiều lần được:
script giữ nguyên `.env.production`, database và cấu hình nginx đã có.

Trước khi cài, trỏ bản ghi `A` của `@` (và `www` nếu muốn) về IP server ([mục 1](#1-trỏ-domain-về-server)).

**1. Token chỉ đọc cho repo private.** GitHub → *Settings* → *Developer settings* → *Fine-grained tokens* →
*Generate new token*:

- *Resource owner*: `Lilytech-team`.
- *Repository access*: *Only select repositories* → `travel-guide-platform`.
- *Permissions* → *Add permissions* → tích **Contents** → chọn **Read-only**.

Thay cho token, có thể dùng deploy key ([mục 0](#0-chuẩn-bị)).

**2. Trên server**, đăng nhập bằng root (SSH hoặc Web Console của nhà cung cấp), thay `<TOKEN>`, tên miền và
email rồi chạy:

```bash
apt-get update && apt-get install -y git
git config --global credential.helper store
printf 'https://x-access-token:%s@github.com\n' '<TOKEN>' > ~/.git-credentials && chmod 600 ~/.git-credentials
git clone https://github.com/Lilytech-team/travel-guide-platform.git /var/www/siberia-guide
cd /var/www/siberia-guide && bash deploy/install.sh --domain tenmien.com --email ban@example.com
```

Mất khoảng 5–15 phút. Script hỏi email và mật khẩu cho tài khoản admin đầu tiên. Nếu cửa sổ bị ngắt hoặc có
lỗi, sửa lỗi được báo rồi chạy lại đúng lệnh cuối.

**3. Cập nhật code về sau:** `cd /var/www/siberia-guide && bash deploy/deploy.sh`. Token đã lưu trong
`~/.git-credentials` nên `git pull` không hỏi gì. Token hết hạn thì tạo token mới và ghi đè vào file đó.

Muốn chuyển dữ liệu từ server cũ thì làm theo [mục này](#chuyển-dữ-liệu-từ-server-cũ) trước khi mở site.

### Thư mục `deploy/` (bộ khung dùng chung của team)

| File | Vai trò |
| --- | --- |
| `deploy/install.sh` | Cài server lần đầu. **Dùng chung, không sửa theo project** |
| `deploy/deploy.sh` | Cập nhật code: pull, cài thư viện, migrate, build, restart pm2. **Dùng chung** |
| `deploy/app.conf` | Riêng project: tên app, cổng, database, lệnh migrate / seed |
| `deploy/env.template` | Riêng project: khung `.env.production`; `install.sh` điền `{{DATABASE_URL}}`, `{{SECRET}}`, `{{SITE_URL}}`, `{{DOMAIN}}`, `{{ADMIN_EMAIL}}`, `{{ADMIN_PASSWORD}}`, `{{DATA_DIR}}`, `{{APP_NAME}}`, `{{PORT}}` |

Nhiều project chạy chung một server được, miễn mỗi project có `APP_NAME`, `PORT`, `DB_NAME` và tên miền riêng.
Sửa `install.sh` hoặc `deploy.sh` thì chép bản mới sang các project khác để giữ đồng bộ.

## Tóm tắt nhanh (cài tay)

Chi tiết từng bước ở các mục bên dưới.

### Làm một lần khi cài server mới

1. **Trỏ domain về server:** thêm bản ghi `A` cho `@` và `www`, cả hai trỏ về IP server. Làm trước vì DNS cần
   thời gian để có hiệu lực ([mục 1](#1-trỏ-domain-về-server)).
2. **Cài phần mềm:**

   ```bash
   apt update && apt upgrade -y && apt install -y nginx postgresql git curl ufw certbot python3-certbot-nginx
   curl -fsSL https://deb.nodesource.com/setup_24.x | bash - && apt install -y nodejs && npm install -g pm2
   ufw allow OpenSSH && ufw allow 'Nginx Full' && ufw enable
   ```

   Server chỉ có 2 GB RAM thì thêm swap ([mục 2](#2-cài-phần-mềm)).
3. **Tạo database:**

   ```bash
   sudo -u postgres psql -c "CREATE USER siberia WITH PASSWORD 'MAT_KHAU_DB';" -c "CREATE DATABASE siberia_guide OWNER siberia;"
   ```

4. **Clone code và tạo thư mục ảnh.** Repo private nên server cần deploy key hoặc token chỉ đọc.

   ```bash
   git clone git@github.com:Lilytech-team/travel-guide-platform.git /var/www/siberia-guide
   mkdir -p /var/lib/siberia-guide
   ```

5. **Tạo `/var/www/siberia-guide/.env.production`:**
   - Điền `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=https://tenmien.com`, `ADMIN_EMAIL`,
     `ADMIN_PASSWORD` và `TOPLIST_DATA_DIR=/var/lib/siberia-guide`.
   - `OPENAI_API_KEY` thì có key mới điền.
   - Rồi chạy `chmod 600` cho file ([mục 5](#5-tạo-varwwwsiberia-guideenvproduction)).
6. **Deploy lần đầu:**

   ```bash
   cd /var/www/siberia-guide && bash deploy/deploy.sh --seed
   pm2 startup            # chạy đúng lệnh nó in ra để app tự bật khi server khởi động lại
   ```

7. **nginx và HTTPS:** tạo `/etc/nginx/sites-available/siberia-guide` theo mẫu ở [mục 8](#8-nginx-và-https), rồi:

   ```bash
   ln -s /etc/nginx/sites-available/siberia-guide /etc/nginx/sites-enabled/ && nginx -t && systemctl reload nginx
   certbot --nginx -d tenmien.com -d www.tenmien.com
   ```

8. **Kiểm tra:** mở `https://tenmien.com`, vào `/admin` đăng nhập rồi đổi mật khẩu admin ngay.

### Các lần cập nhật code sau

```bash
cd /var/www/siberia-guide && bash deploy/deploy.sh
```

Script tự `git pull`, `npm install`, migrate, build, restart pm2 và kiểm tra app trả về 200. Không cần chạy
`git pull` hay `npm install` trước.

### Nếu chuyển dữ liệu từ server cũ

Muốn giữ bài viết, tài khoản và ảnh đang có thì chuyển database và ảnh sang **trước bước 6**. Khi đó ở bước 6
chạy `bash deploy/deploy.sh` **không có** `--seed` ([chi tiết](#chuyển-dữ-liệu-từ-server-cũ)).

## 0. Chuẩn bị

- **VPS** Ubuntu 24.04, RAM **tối thiểu 2 GB** (khuyên 4 GB): `npm run build` dùng tới khoảng 2 GB RAM.
  Máy 2 GB thì thêm swap ở bước 2.
- **Domain** và quyền sửa DNS của nó.
- **Quyền đọc repo** trên server: repo private nên cần deploy key (GitHub → repo → Settings → Deploy keys)
  hoặc token chỉ đọc.

## 1. Trỏ domain về server

Làm trước tiên vì DNS cần thời gian để có hiệu lực. Ở trang quản lý DNS, thêm:

| Loại | Tên   | Giá trị        |
| ---- | ----- | -------------- |
| A    | `@`   | IP của server  |
| A    | `www` | IP của server  |

Dùng Cloudflare thì để đám mây **màu xám** (DNS only) cho tới khi lấy xong chứng chỉ ở bước 8.
Kiểm tra: `dig +short tenmien.com` phải ra đúng IP server.

## 2. Cài phần mềm

```bash
apt update && apt upgrade -y
apt install -y nginx postgresql git curl ufw certbot python3-certbot-nginx
curl -fsSL https://deb.nodesource.com/setup_24.x | bash - && apt install -y nodejs
npm install -g pm2

# Tường lửa: chỉ mở SSH và web
ufw allow OpenSSH && ufw allow 'Nginx Full' && ufw enable
```

Server chỉ có 2 GB RAM thì thêm 2 GB swap để build không bị thiếu bộ nhớ:

```bash
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

## 3. Tạo database

```bash
sudo -u postgres psql -c "CREATE USER siberia WITH PASSWORD 'MAT_KHAU_DB';" \
  -c "CREATE DATABASE siberia_guide OWNER siberia;"
```

Không cần cài thêm extension nào.

## 4. Lấy code

```bash
git clone git@github.com:Lilytech-team/travel-guide-platform.git /var/www/siberia-guide

# Ảnh tải lên từ admin (khi chưa cấu hình R2). Nằm ngoài thư mục code để deploy lại không mất ảnh.
mkdir -p /var/lib/siberia-guide
```

## 5. Tạo `/var/www/siberia-guide/.env.production`

```dotenv
DATABASE_URL=postgres://siberia:MAT_KHAU_DB@127.0.0.1:5432/siberia_guide

# Khoá ký phiên đăng nhập: openssl rand -base64 32
BETTER_AUTH_SECRET=
# Domain thật, có https://, không có "/" ở cuối
BETTER_AUTH_URL=https://tenmien.com

# Tài khoản admin đầu tiên, tạo bởi `npm run db:seed`. Mật khẩu ít nhất 8 ký tự.
ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_NAME="Siberia Guide team"

TOPLIST_DATA_DIR=/var/lib/siberia-guide

# Tuỳ chọn. Để trống thì viết bài bằng AI, nút dịch và Chat AI báo lỗi; phần còn lại chạy bình thường.
OPENAI_API_KEY=
```

```bash
chmod 600 /var/www/siberia-guide/.env.production
```

**`BETTER_AUTH_URL` phải đúng domain thật ngay từ đầu.** Đăng nhập, canonical, sitemap và JSON-LD đều lấy
domain từ đây. Đổi domain thì phải **build lại**, restart không đủ. Nếu đã điền **Admin → Quản lý SEO → Địa chỉ
website** thì ô đó được ưu tiên hơn biến này, nên sửa cả ô đó.

Các script (`db:migrate`, `db:seed`…) tự đọc `.env.production` khi trên máy không có `.env.local` hay
`.env.development`.

## 6. Deploy lần đầu (một lệnh)

```bash
cd /var/www/siberia-guide
bash deploy/deploy.sh --seed
pm2 startup            # in ra một lệnh: chạy đúng lệnh đó để pm2 tự bật app khi server khởi động lại
```

`deploy/deploy.sh` làm lần lượt:

1. `git pull` lấy code mới.
2. `npm install`. Script không dùng `npm ci` vì lockfile đang lệch; build và seed cần cả devDependencies.
3. `npm run db:migrate`.
4. `npm run db:seed`, chỉ khi có `--seed`: tạo vai trò có sẵn, admin đầu tiên và chuyên mục mặc định.
   Chạy lại cũng không sao.
5. `npm run build`.
6. Khởi động lại app bằng pm2. Lần đầu thì tạo tiến trình `siberia-guide` ở `127.0.0.1:3400`.
7. Gọi thử app, báo ✓ khi trả về 200.

Có bước nào lỗi thì script dừng ngay và không restart app.

Nếu có migration mới, sau khi deploy nên kiểm tra cột hoặc bảng mới đã có thật trong database. drizzle bỏ qua
im lặng một migration có `when` trong `drizzle/meta/_journal.json` không lớn hơn migration trước đó.

Dữ liệu mẫu (`npm run db:seed-demo`, `npm run db:seed-guides`) chỉ dùng để demo, site thật thì bỏ qua.

## 7. Cập nhật code về sau

Code mới đã merge vào `main` thì trên server chỉ cần:

```bash
cd /var/www/siberia-guide && bash deploy/deploy.sh
```

Chỉ sửa `.env.production` (vd. thêm `OPENAI_API_KEY`) mà không có code mới thì chạy
`bash deploy/deploy.sh --no-pull`. Riêng thêm hoặc đổi key, `pm2 restart siberia-guide --update-env` là đủ,
nhưng đổi `BETTER_AUTH_URL` thì phải build lại.

Trong lúc build (vài phút), site có thể chập chờn vì thư mục `.next` đang được thay. Nên deploy lúc ít khách.

## 8. nginx và HTTPS

Tạo `/etc/nginx/sites-available/siberia-guide`:

```nginx
server {
    listen 80;
    server_name tenmien.com www.tenmien.com;
    client_max_body_size 20m;   # upload ảnh trong admin

    location / {
        proxy_pass http://127.0.0.1:3400;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
ln -s /etc/nginx/sites-available/siberia-guide /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
certbot --nginx -d tenmien.com -d www.tenmien.com   # chứng chỉ HTTPS, certbot tự gia hạn
```

Bắt buộc có `X-Real-IP`. Thiếu nó, app thấy mọi request đến từ nginx, nên giới hạn đăng nhập sai và giới hạn
tin nhắn Chat AI bị tính chung cho tất cả mọi người.

Dùng Cloudflare: sau khi certbot chạy xong có thể bật lại đám mây màu cam, và đặt SSL/TLS là **Full (strict)**.

## 9. Kiểm tra

- `https://tenmien.com` và `https://tenmien.com/ru` mở được.
- `https://tenmien.com/admin`: đăng nhập bằng `ADMIN_EMAIL` / `ADMIN_PASSWORD`, rồi đổi mật khẩu.
- Upload thử một ảnh trong admin.
- Lỗi thì xem `pm2 logs siberia-guide`.

## Chuyển dữ liệu từ server cũ

Muốn giữ bài viết, tài khoản và ảnh đang có thì làm phần này **trước** bước 6, và ở bước 6 chạy
`bash deploy/deploy.sh` **không có** `--seed`:

```bash
# Trên server cũ
pg_dump -Fc -U <user> -d <database> > siberia.dump
# Chép siberia.dump và thư mục ảnh upload (TOPLIST_DATA_DIR/uploads, mặc định .data/uploads) sang server mới

# Trên server mới, sau bước 3
pg_restore --no-owner --role=siberia -h 127.0.0.1 -U siberia -d siberia_guide siberia.dump
# Đặt ảnh vào /var/lib/siberia-guide/uploads
```

Sau khi deploy, kiểm tra lại **Admin → Quản lý SEO → Địa chỉ website**:
nếu ô này còn domain cũ thì sửa thành domain mới.

## Sao lưu

Ảnh nằm trên ổ đĩa server khi chưa cấu hình R2. Nên backup hằng ngày cả database và thư mục ảnh, ví dụ bằng cron:

```bash
pg_dump -Fc -h 127.0.0.1 -U siberia siberia_guide > /root/backup/siberia-$(date +%F).dump
tar czf /root/backup/uploads-$(date +%F).tgz -C /var/lib/siberia-guide uploads
```

Mật khẩu database cho cron đặt trong `~/.pgpass` (quyền 600). Nên chép bản backup ra một nơi khác ngoài server.

## Bảo mật

- Không commit `.env.production`.
- Đổi mật khẩu admin ngay sau lần đăng nhập đầu.
- Chỉ mở cổng 22, 80, 443. Postgres chỉ nghe `127.0.0.1` (mặc định của Ubuntu).
