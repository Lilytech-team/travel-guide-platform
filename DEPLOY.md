# Đưa web lên server

Một lệnh chạy ở máy của bạn (Mac, Linux) cài trọn web lên server Ubuntu / Debian: PostgreSQL, nginx, HTTPS,
app chạy nền và backup mỗi đêm. Cập nhật về sau cũng dùng đúng lệnh đó.

## Chuẩn bị

| Cần có | Ghi chú |
| --- | --- |
| Server Ubuntu 24.04, quyền root | Nên từ 2 GB RAM (thiếu thì script tự thêm 2 GB swap), trống ít nhất 4 GB ổ đĩa. Đang chạy web khác bằng nginx cũng được. Không hỗ trợ aaPanel |
| Tên miền | Bản ghi `A` trỏ về IP server **trước khi cài**. Kiểm tra: `dig +short tenmien.com` phải ra IP server |
| Cổng 80, 443 mở | Nhà cung cấp có tường lửa riêng (DigitalOcean Cloud Firewall…) thì mở cả ở đó |

Chưa có tên miền thì dùng tạm `<tên>.<IP viết bằng dấu gạch ngang>.sslip.io`, ví dụ `siberia.1-2-3-4.sslip.io`.
Dùng Cloudflare thì để đám mây **màu xám** cho tới khi có HTTPS, sau đó bật lại với chế độ **Full (strict)**.

**Server chỉ nhận SSH key** (báo `Permission denied (publickey)`): lấy key của máy bạn bằng
`cat ~/.ssh/id_ed25519.pub`, mở Web Console của nhà cung cấp rồi thêm dòng đó vào `/root/.ssh/authorized_keys`.

## Cài và cập nhật

Trong thư mục code ở máy của bạn:

```bash
./install.sh root@1.2.3.4
```

Script hỏi tên miền, email xin HTTPS, và ở lần đầu là email với mật khẩu của tài khoản admin. Mất khoảng 5–15 phút.

- **Cập nhật bản mới, hoặc bị dừng giữa chừng:** chạy lại đúng lệnh đó. Database, ảnh và cấu hình được giữ nguyên.
- **Code được đẩy lên là code đang có trên máy**, kể cả phần chưa commit. Muốn đúng bản trên GitHub thì
  `git switch main && git pull` trước. File `.env*` và `.data` không bị gửi đi.
- Tuỳ chọn `--domain`, `--email`, `--port`, `--no-ssl`, `--no-firewall`: xem `./install.sh --help`.

Mỗi lần cập nhật: backup database → build ở thư mục riêng (web cũ vẫn chạy) → chuyển sang bản mới → gọi thử trang
chủ. Bản mới không trả về 200 thì tự quay về bản trước. Migration database chỉ chạy tiến, không tự hoàn tác.

### Cài thẳng trên server bằng git

```bash
git clone https://github.com/Lilytech-team/travel-guide-platform.git /opt/siberia-guide
cd /opt/siberia-guide && bash deploy/install.sh --domain tenmien.com --email ban@example.com
```

Cập nhật: `bash /opt/siberia-guide/deploy/update.sh` (thêm `--force` để build lại khi không có code mới).

## Có gì trên server

| Thành phần | Ở đâu |
| --- | --- |
| App | Service `siberia-guide`, user riêng `siberia-guide`, chỉ nghe `127.0.0.1:3400`, giới hạn 1 GB RAM |
| Các bản đã cài | `/var/www/siberia-guide/releases/` (giữ 5 bản), đang chạy: `/var/www/siberia-guide/current` |
| Node 24 | `/var/www/siberia-guide/.node`, tách khỏi Node của hệ thống |
| Cấu hình, mật khẩu | `/etc/siberia-guide.env` (chỉ root đọc được). Cất một bản ở nơi an toàn |
| Ảnh tải lên | `/var/lib/siberia-guide/` |
| Database | `siberia_guide`, user `siberia` |
| nginx | `/etc/nginx/sites-available/siberia-guide` |
| Backup database | `/var/backups/siberia-guide/`, 19:30 mỗi ngày theo giờ server, giữ 7 bản |

Với web khác trên cùng server, script chỉ cài gói còn thiếu và dừng lại nếu trùng cổng, tên miền hay database.
Tường lửa `ufw` đang tắt mà server có web khác thì script không tự bật.

Tên app, cổng, database nằm ở `deploy/app.conf`; mẫu file env, service, nginx ở `deploy/env.template` và
`deploy/templates/`.

## Vận hành

| Việc | Lệnh trên server |
| --- | --- |
| Xem log | `journalctl -u siberia-guide -f` |
| Khởi động lại (sau khi sửa file env, vd. thêm `OPENAI_API_KEY`) | `systemctl restart siberia-guide` |
| Quay về bản cũ | `ln -sfn /var/www/siberia-guide/releases/<bản> /var/www/siberia-guide/current && systemctl restart siberia-guide` |
| Backup ngay | `siberia-guide-backup` |

### Đổi tên miền

Trỏ DNS của tên miền mới về server, rồi chạy trên server:

```bash
sed -i 's#^BETTER_AUTH_URL=.*#BETTER_AUTH_URL=https://tenmienmoi.com#' /etc/siberia-guide.env
rm /etc/nginx/sites-enabled/siberia-guide /etc/nginx/sites-available/siberia-guide
```

Sau đó chạy lại `./install.sh root@<IP>` ở máy của bạn để xin HTTPS mới và build lại. Nếu đã điền
**Admin → Quản lý SEO → Địa chỉ website** thì sửa cả ô đó, vì ô này được ưu tiên hơn.

### Sao lưu và khôi phục

Backup nằm **cùng server** và **không gồm ảnh**. Nên định kỳ chép `/var/backups/siberia-guide/` và
`/var/lib/siberia-guide/` sang nơi khác.

Khôi phục **ghi đè dữ liệu hiện tại**, nên chạy `siberia-guide-backup` trước:

```bash
systemctl stop siberia-guide
sudo -u postgres pg_restore --clean --if-exists -d siberia_guide < /var/backups/siberia-guide/<file>.dump
systemctl start siberia-guide
```

### Chuyển từ bản cài pm2

Dành cho server đã cài kiểu cũ, code nằm ở `/var/www/siberia-guide` và chạy bằng pm2. Web sẽ ngừng tới khi cài
xong. Nên backup database trước.

```bash
install -m 600 /var/www/siberia-guide/.env.production /etc/siberia-guide.env
pm2 delete siberia-guide && pm2 save
mv /var/www/siberia-guide /var/www/siberia-guide-cu
```

Sau đó chạy `./install.sh root@<IP>` ở máy của bạn. Database, ảnh và cấu hình nginx cũ được dùng tiếp. Ổn rồi thì
xoá `/var/www/siberia-guide-cu`. Chưa chuyển thì vẫn cập nhật bằng `bash deploy/deploy.sh` như trước.

## Lỗi thường gặp

| Hiện tượng | Cách xử lý |
| --- | --- |
| Chưa xin được HTTPS | Kiểm tra DNS và cổng 80 rồi chạy lại lệnh cũ. Let's Encrypt giới hạn số lần thử sai. Địa chỉ `sslip.io` dùng chung hạn mức với nhiều người nên đôi khi hết lượt |
| Build dừng với `Killed` hoặc `heap out of memory` | Server thiếu RAM: nâng RAM rồi chạy lại |
| `502 Bad Gateway` | App không chạy: `systemctl status siberia-guide`, `journalctl -u siberia-guide -n 100` |
| Bảng hoặc cột mới không có sau khi cập nhật | drizzle bỏ qua migration có `when` trong `drizzle/meta/_journal.json` không lớn hơn migration trước đó |
