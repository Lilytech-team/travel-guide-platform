#!/usr/bin/env bash
#
# Cài app lên một VPS Ubuntu / Debian bằng một lệnh (chạy bằng root, trong thư mục code):
#
#   bash deploy/install.sh --domain tenmien.com --email ban@example.com
#
# Script DÙNG CHUNG cho các project Next.js + PostgreSQL + pm2 của team: không sửa file này theo project.
# Phần riêng của project nằm ở deploy/app.conf (tên app, cổng, database…) và deploy/env.template.
#
# Làm lần lượt: cài Node 24, pm2, PostgreSQL, nginx, certbot, tường lửa, swap (máy ít RAM);
# tạo database với mật khẩu ngẫu nhiên; tạo file env từ env.template (hỏi tài khoản admin nếu template cần);
# cấu hình nginx, xin HTTPS; rồi chạy deploy/deploy.sh --seed và bật pm2 cùng server.
#
# Chạy lại nhiều lần được: giữ nguyên file env, database và cấu hình nginx đã có.
# Nhiều app trên cùng một server được, miễn mỗi app một PORT, DB_NAME và tên miền riêng.
# Các lần cập nhật code sau chỉ cần: bash deploy/deploy.sh

set -Eeuo pipefail

step() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m[cảnh báo]\033[0m %s\n' "$*" >&2; }
fail() { printf '\n\033[1;31m✗ %s\033[0m\n' "$*" >&2; exit 1; }
trap 'fail "Lỗi ở dòng $LINENO. Sửa lỗi phía trên rồi chạy lại đúng lệnh cũ."' ERR

usage() {
  cat <<'USAGE'
Dùng: bash deploy/install.sh --domain <tên-miền> --email <email> [tùy chọn]

  --domain <tên-miền>   Tên miền chính, vd. tenmien.com (www.tenmien.com tự thêm nếu đã trỏ DNS)
  --email <email>       Email nhận thông báo của Let's Encrypt (bắt buộc khi xin HTTPS)
  --no-ssl              Không xin chứng chỉ HTTPS
  --no-firewall         Không đụng tới tường lửa ufw
  -h, --help            In hướng dẫn này
USAGE
}

DOMAIN="" EMAIL="" USE_SSL=1 USE_FIREWALL=1
while [ $# -gt 0 ]; do
  case "$1" in
    --domain) DOMAIN="${2:-}"; shift 2 ;;
    --email) EMAIL="${2:-}"; shift 2 ;;
    --no-ssl) USE_SSL=0; shift ;;
    --no-firewall) USE_FIREWALL=0; shift ;;
    -h | --help) usage; exit 0 ;;
    *) usage >&2; fail "Không hiểu tham số: $1" ;;
  esac
done

cd "$(dirname "$0")/.."
APP_DIR="$(pwd)"
[ -f deploy/app.conf ] || fail "Thiếu deploy/app.conf"
[ -f deploy/env.template ] || fail "Thiếu deploy/env.template"
# shellcheck source=/dev/null
. deploy/app.conf
for v in APP_NAME PORT DB_NAME DB_USER DATA_DIR ENV_FILE SITE_URL_VAR MIGRATE_CMD; do
  [ -n "${!v:-}" ] || fail "deploy/app.conf thiếu $v"
done
ENV_PATH="$APP_DIR/$ENV_FILE"
NGINX_SITE="/etc/nginx/sites-available/$APP_NAME"

[ "$(id -u)" = 0 ] || fail "Cần chạy bằng root"
command -v apt-get >/dev/null || fail "Server phải chạy Ubuntu hoặc Debian"

norm_domain() {
  local d
  d="$(printf '%s' "$1" | tr '[:upper:]' '[:lower:]' | tr -d '[:space:]')"
  d="${d#http://}"; d="${d#https://}"; d="${d%%/*}"; printf '%s' "${d#www.}"
}
DOMAIN="$(norm_domain "$DOMAIN")"

# Lần chạy lại: lấy tên miền từ file env đã có.
if [ -f "$ENV_PATH" ]; then
  old="$(sed -n "s|^$SITE_URL_VAR=[\"']\{0,1\}https\{0,1\}://\([^/\"']*\).*|\1|p" "$ENV_PATH" | tail -1)"
  if [ -n "$old" ]; then
    [ -z "$DOMAIN" ] || [ "$DOMAIN" = "$old" ] || fail "App đã cài với tên miền $old. Đổi tên miền: sửa $SITE_URL_VAR trong $ENV_PATH và $NGINX_SITE"
    DOMAIN="$old"
  fi
fi
if [ -z "$DOMAIN" ]; then
  [ -t 0 ] || fail "Thiếu --domain"
  read -r -p "Tên miền của web (vd. tenmien.com): " DOMAIN
  DOMAIN="$(norm_domain "$DOMAIN")"
fi
[[ "$DOMAIN" =~ ^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]([a-z0-9-]*[a-z0-9])$ ]] || fail "Tên miền không hợp lệ: $DOMAIN"

if [ "$USE_SSL" = 1 ] && [ ! -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ] && [ -z "$EMAIL" ]; then
  if [ -t 0 ]; then read -r -p "Email để xin HTTPS (Enter để bỏ qua HTTPS): " EMAIL; fi
  [ -n "$EMAIL" ] || { USE_SSL=0; warn "Không có email: bỏ qua HTTPS."; }
fi
[ -z "$EMAIL" ] || [[ "$EMAIL" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]+$ ]] || fail "Email không hợp lệ: $EMAIL"

# Một cổng chỉ cho một app: báo lỗi nếu nginx của app khác đã dùng cổng này.
other="$(grep -l "proxy_pass http://127.0.0.1:$PORT;" /etc/nginx/sites-available/* 2>/dev/null | grep -vx "$NGINX_SITE" || true)"
[ -z "$other" ] || fail "Cổng $PORT đã được app khác dùng ($other). Đổi PORT trong deploy/app.conf"

step "Cài phần mềm (Node 24, pm2, PostgreSQL, nginx, certbot)"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -y -q nginx postgresql git curl ufw certbot python3-certbot-nginx openssl ca-certificates
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 24 ]; then
  curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
  apt-get install -y -q nodejs
fi
command -v pm2 >/dev/null || npm install -g pm2
echo "Node $(node -v), pm2 $(pm2 -v)"

# Build Next.js cần khoảng 2 GB RAM: máy dưới 3 GB mà chưa có swap thì thêm 2 GB.
mem_mb=$(( $(awk '/MemTotal/ {print $2}' /proc/meminfo) / 1024 ))
if [ "$mem_mb" -lt 3000 ] && [ "$(swapon --noheadings | wc -l)" = 0 ]; then
  step "Thêm 2 GB swap (RAM chỉ có ${mem_mb} MB)"
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

if [ "$USE_FIREWALL" = 1 ]; then
  step "Tường lửa: chỉ mở SSH, 80, 443"
  ufw allow OpenSSH >/dev/null && ufw allow 'Nginx Full' >/dev/null && ufw --force enable
fi

step "Database $DB_NAME"
systemctl enable --now postgresql
psql_q() { sudo -u postgres psql -tAc "$1"; }
NEW_DB_URL=""
if [ -f "$ENV_PATH" ] && grep -q '^DATABASE_URL=.' "$ENV_PATH"; then
  echo "Giữ DATABASE_URL trong $ENV_PATH"
else
  db_pass="$(openssl rand -hex 24)"
  if [ "$(psql_q "SELECT 1 FROM pg_roles WHERE rolname='$DB_USER'")" = 1 ]; then
    psql_q "ALTER USER $DB_USER WITH PASSWORD '$db_pass'" >/dev/null
  else
    psql_q "CREATE USER $DB_USER WITH PASSWORD '$db_pass'" >/dev/null
  fi
  NEW_DB_URL="postgres://$DB_USER:$db_pass@127.0.0.1:5432/$DB_NAME"
fi
[ "$(psql_q "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'")" = 1 ] ||
  psql_q "CREATE DATABASE $DB_NAME OWNER $DB_USER" >/dev/null

mkdir -p "$DATA_DIR"

if [ ! -f "$ENV_PATH" ]; then
  step "Tạo $ENV_PATH từ deploy/env.template"
  tpl="$(cat deploy/env.template)"
  admin_email="" admin_pass=""
  if [[ "$tpl" == *"{{ADMIN_EMAIL}}"* ]]; then
    [ -t 0 ] || fail "Lần cài đầu cần nhập tài khoản admin: chạy lệnh trong cửa sổ terminal"
    while :; do
      read -r -p "Email admin đầu tiên: " admin_email
      [[ "$admin_email" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]+$ ]] && break
      echo "Email không hợp lệ."
    done
    while :; do
      read -r -s -p "Mật khẩu admin (ít nhất 8 ký tự, không có dấu \$ \" ' \\): " admin_pass; echo
      if [ "${#admin_pass}" -lt 8 ]; then echo "Cần ít nhất 8 ký tự."; continue; fi
      if [[ "$admin_pass" == *[\$\"\'\\]* ]]; then echo "Không dùng các dấu \$ \" ' \\."; continue; fi
      read -r -s -p "Nhập lại mật khẩu: " admin_pass2; echo
      [ "$admin_pass" = "$admin_pass2" ] && break
      echo "Hai lần nhập không khớp."
    done
  fi
  scheme=https; [ "$USE_SSL" = 1 ] || scheme=http
  shopt -u patsub_replacement 2>/dev/null || true # bash 5.2: không coi "&" trong giá trị là ký tự đặc biệt
  tpl="${tpl//\{\{DATABASE_URL\}\}/$NEW_DB_URL}"
  tpl="${tpl//\{\{SECRET\}\}/$(openssl rand -base64 32)}"
  tpl="${tpl//\{\{SITE_URL\}\}/$scheme://$DOMAIN}"
  tpl="${tpl//\{\{DOMAIN\}\}/$DOMAIN}"
  tpl="${tpl//\{\{ADMIN_EMAIL\}\}/$admin_email}"
  tpl="${tpl//\{\{ADMIN_PASSWORD\}\}/$admin_pass}"
  tpl="${tpl//\{\{DATA_DIR\}\}/$DATA_DIR}"
  tpl="${tpl//\{\{APP_NAME\}\}/$APP_NAME}"
  tpl="${tpl//\{\{PORT\}\}/$PORT}"
  [[ "$tpl" != *"{{"* ]] || fail "deploy/env.template còn chỗ {{...}} không hiểu: $(grep -o '{{[A-Z_]*}}' deploy/env.template | sort -u | tr '\n' ' ')"
  (umask 077 && printf '%s\n' "$tpl" > "$ENV_PATH")
  echo "Đã tạo $ENV_PATH"
elif [ -n "$NEW_DB_URL" ]; then
  # Có file env nhưng thiếu DATABASE_URL: thêm vào.
  sed -i '/^DATABASE_URL=$/d' "$ENV_PATH"
  printf '\nDATABASE_URL=%s\n' "$NEW_DB_URL" >> "$ENV_PATH"
fi
chmod 600 "$ENV_PATH"

step "nginx"
# Có www.<domain> trỏ DNS về server này thì phục vụ cả www.
server_ip="$(curl -fsS4 --max-time 5 https://api.ipify.org || true)"
www_ip="$(getent ahostsv4 "www.$DOMAIN" | awk 'NR==1 {print $1}' || true)"
names="$DOMAIN"
if [ -n "$server_ip" ] && [ "$www_ip" = "$server_ip" ]; then names="$DOMAIN www.$DOMAIN"; fi
if [ ! -f "$NGINX_SITE" ]; then
  cat > "$NGINX_SITE" <<NGINX
server {
    listen 80;
    server_name $names;
    client_max_body_size 20m;   # upload ảnh trong admin

    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
NGINX
  echo "Đã tạo $NGINX_SITE ($names)"
else
  echo "Giữ cấu hình đã có: $NGINX_SITE"
fi
ln -sf "$NGINX_SITE" "/etc/nginx/sites-enabled/$APP_NAME"
nginx -t && systemctl reload nginx

if [ "$USE_SSL" = 1 ] && [ ! -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ]; then
  step "Xin chứng chỉ HTTPS"
  dns_ip="$(getent ahostsv4 "$DOMAIN" | awk 'NR==1 {print $1}' || true)"
  if [ -n "$server_ip" ] && [ "$dns_ip" != "$server_ip" ]; then
    warn "$DOMAIN đang trỏ về '${dns_ip:-chưa có}', không phải IP server $server_ip (Cloudflare đám mây cam cũng gây ra điều này)."
  fi
  cert_args=()
  for n in $names; do cert_args+=(-d "$n"); done
  certbot --nginx --non-interactive --agree-tos --redirect -m "$EMAIL" "${cert_args[@]}" ||
    warn "Chưa xin được HTTPS. Site vẫn chạy ở http. Trỏ DNS đúng rồi chạy lại lệnh cài là được."
fi

# Lần trước chưa có HTTPS, nay đã có: chuyển địa chỉ web sang https (deploy.sh build lại ngay sau đây).
if [ -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ] && grep -q "^$SITE_URL_VAR=http://" "$ENV_PATH"; then
  sed -i "s|^$SITE_URL_VAR=http://|$SITE_URL_VAR=https://|" "$ENV_PATH"
  echo "$SITE_URL_VAR chuyển sang https"
fi

step "Build và chạy app"
bash deploy/deploy.sh --no-pull --seed

# pm2 tự bật app khi server khởi động lại.
pm2 startup systemd -u root --hp /root >/dev/null
pm2 save >/dev/null

scheme=http; [ -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ] && scheme=https
printf '\n\033[1;32m✓ Cài xong: %s://%s\033[0m\n' "$scheme" "$DOMAIN"
echo "Cập nhật code về sau: cd $APP_DIR && bash deploy/deploy.sh"
