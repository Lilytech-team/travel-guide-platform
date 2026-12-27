#!/usr/bin/env bash
#
# Cài hoặc cập nhật app trên server Ubuntu / Debian, chạy bằng root trong thư mục code:
#
#   bash deploy/install.sh --domain tenmien.com --email ban@example.com
#
# Thường không cần gọi tay: ./install.sh root@<IP> ở máy cá nhân đẩy code lên rồi gọi file này.
#
# Cài PostgreSQL, nginx, HTTPS, Node riêng cho app, service systemd và backup mỗi đêm; build thành một bản
# release mới, chuyển sang chạy bản đó, lỗi thì tự quay về bản trước.
# Chạy lại nhiều lần được: giữ file env, database, ảnh và cấu hình nginx đã có.
# Chạy chung server với web khác được: không đụng Node hệ thống, nginx hay database của web khác.
# Phần riêng của project nằm ở deploy/app.conf, deploy/env.template và deploy/templates/.

set -Eeuo pipefail
umask 022

step() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m[cảnh báo]\033[0m %s\n' "$*" >&2; }
fail() { trap - ERR; printf '\n\033[1;31m[lỗi] %s\033[0m\n' "$*" >&2; exit 1; }
trap 'fail "Dừng ở dòng $LINENO. Sửa lỗi phía trên rồi chạy lại đúng lệnh cũ."' ERR

usage() {
  cat <<'USAGE'
Dùng: bash deploy/install.sh --domain <tên-miền> --email <email> [tùy chọn]

  --domain <tên-miền>   Tên miền của web (chạy lại thì bỏ qua được)
  --email <email>       Email nhận thông báo của Let's Encrypt (cần khi xin HTTPS lần đầu)
  --no-ssl              Không xin chứng chỉ HTTPS
  --no-firewall         Không đụng tới tường lửa ufw
USAGE
}

DOMAIN="" EMAIL="" USE_SSL=1 USE_FIREWALL=1
while [ $# -gt 0 ]; do
  case "$1" in
    --domain | --email)
      [ -n "${2:-}" ] || fail "Tham số $1 thiếu giá trị"
      if [ "$1" = --domain ]; then DOMAIN="$2"; else EMAIL="$2"; fi
      shift 2 ;;
    --no-ssl) USE_SSL=0; shift ;;
    --no-firewall) USE_FIREWALL=0; shift ;;
    -h | --help) usage; exit 0 ;;
    *) usage >&2; fail "Không hiểu tham số: $1" ;;
  esac
done

# ---------- 1. Kiểm tra, chưa thay đổi gì trên server ----------
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# shellcheck source=/dev/null
. "$SRC/deploy/app.conf"
APP_USER="$APP_NAME"
APP_DIR="/var/www/$APP_NAME"
ENV_PATH="/etc/$APP_NAME.env"
SITE="/etc/nginx/sites-available/$APP_NAME"
NODE_MAJOR=24
KEEP=5

[ "$(id -u)" = 0 ] || fail "Cần chạy bằng root"
command -v apt-get >/dev/null && [ -d /run/systemd/system ] || fail "Chỉ hỗ trợ Ubuntu / Debian chạy systemd"
[ ! -d /www/server/panel ] || fail "Server này dùng aaPanel, script không hỗ trợ"
[ ! -e "$APP_DIR/.git" ] || fail "$APP_DIR đang là bản cài kiểu cũ (pm2).
  - Chỉ cập nhật code: cd $APP_DIR && bash deploy/deploy.sh
  - Chuyển sang kiểu cài mới: xem DEPLOY.md, mục \"Chuyển từ bản cài pm2\""
case "$(uname -m)" in
  x86_64) NODE_ARCH=x64 ;;
  aarch64) NODE_ARCH=arm64 ;;
  *) fail "Không hỗ trợ CPU $(uname -m)" ;;
esac
[ "$(df -Pm /var | awk 'NR==2 {print $4}')" -ge 4000 ] || fail "Ổ đĩa chứa /var còn dưới 4 GB trống"

# shellcheck disable=SC1090
env_value() { (set +u; . "$ENV_PATH"; printf '%s' "${!1:-}"); }
if [ -f "$ENV_PATH" ]; then
  url="$(env_value "$SITE_URL_VAR")"; host="${url#*://}"; host="${host%%/*}"
  [ -z "$DOMAIN" ] || [ "$DOMAIN" = "$host" ] || fail "Đã cài với tên miền $host. Muốn đổi tên miền: xem DEPLOY.md"
  DOMAIN="$host"
fi
[ -n "$DOMAIN" ] || { usage >&2; fail "Thiếu --domain"; }
[[ "$DOMAIN" =~ ^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]([a-z0-9-]*[a-z0-9])$ ]] || fail "Tên miền không hợp lệ: $DOMAIN (chữ thường, không kèm https://)"
CERT="/etc/letsencrypt/live/$DOMAIN/fullchain.pem"
if [ "$USE_SSL" = 1 ] && [ ! -f "$CERT" ] && [ -z "$EMAIL" ]; then fail "Thiếu --email (hoặc dùng --no-ssl)"; fi

# Cổng và tên miền không được trùng với web khác trên server.
if ! systemctl is-active --quiet "$APP_NAME" && [ -n "$(ss -Hltn "sport = :$PORT")" ]; then
  fail "Cổng $PORT đang có chương trình khác dùng. Đổi PORT trong deploy/app.conf"
fi
web80="$(ss -Hltnp 'sport = :80')"
[ -z "$web80" ] || [[ "$web80" == *nginx* ]] || fail "Cổng 80 đang do chương trình khác nginx dùng: $web80"
others=""
for f in /etc/nginx/sites-enabled/* /etc/nginx/conf.d/*.conf; do
  [ -f "$f" ] && [ "$(readlink -f "$f")" != "$SITE" ] && [ "$(basename "$f")" != default ] || continue
  others="$others $f"
  # Tách theo ; { } để đọc đúng cả khi viết liền một dòng hoặc server_name xuống nhiều dòng.
  declared="$(sed 's/#.*//' "$f" | tr '\n\t' '  ' | tr ';{}' '\n' | sed -n 's/^ *server_name  *//p' | tr -s ' ' '\n')"
  if grep -Fxq "$DOMAIN" <<<"$declared"; then
    fail "Tên miền $DOMAIN đã được khai báo trong $f"
  fi
done

# ---------- 2. Gói hệ thống ----------
step "Gói hệ thống"
need=()
for p in ca-certificates curl cron openssl xz-utils nginx postgresql; do need+=("$p"); done
[ "$USE_SSL" = 0 ] || need+=(certbot python3-certbot-nginx)
[ "$USE_FIREWALL" = 0 ] || need+=(ufw)
missing=()
for p in "${need[@]}"; do
  [ "$(dpkg-query -W -f='${db:Status-Status}' "$p" 2>/dev/null || true)" = installed ] || missing+=("$p")
done
# Chỉ cài gói còn thiếu, không nâng cấp gói mà web khác đang dùng.
if [ "${#missing[@]}" -gt 0 ]; then
  export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=l
  apt-get update -q
  apt-get install -y -q --no-upgrade "${missing[@]}"
else
  echo "Đã có đủ"
fi
systemctl enable --now cron nginx postgresql

# Build Next.js cần khoảng 3 GB cả RAM lẫn swap.
if [ ! -e /swapfile ] && [ "$(awk '/^(MemTotal|SwapTotal):/ {s+=$2} END {print int(s/1024)}' /proc/meminfo)" -lt 3500 ]; then
  step "RAM ít, thêm 2 GB swap"
  if dd if=/dev/zero of=/swapfile bs=1M count=2048 status=none && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile; then
    grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  else
    rm -f /swapfile
    warn "Không bật được swap, build có thể hết bộ nhớ"
  fi
fi

# ---------- 3. User, thư mục, Node riêng ----------
step "User $APP_USER, thư mục $APP_DIR, Node $NODE_MAJOR"
id "$APP_USER" >/dev/null 2>&1 || useradd --system --user-group --no-create-home --home-dir "$APP_DIR" --shell /usr/sbin/nologin "$APP_USER"
install -d -o "$APP_USER" -g "$APP_USER" "$APP_DIR" "$APP_DIR/releases" "$DATA_DIR"
chown -R "$APP_USER:$APP_USER" "$DATA_DIR" # ảnh chép từ server cũ sang thường thuộc root

# Chạy lệnh bằng user của app. Có file env thì nạp vào môi trường, không để lộ trong danh sách tiến trình.
# shellcheck disable=SC1090
as_app() (
  if [ -f "$ENV_PATH" ]; then set -a; . "$ENV_PATH"; set +a; fi
  export HOME="$APP_DIR" PATH="$APP_DIR/.node/bin:/usr/bin:/bin" NEXT_TELEMETRY_DISABLED=1
  [ -n "${WORK:-}" ] && cd "$WORK" || cd /
  exec /usr/sbin/runuser -u "$APP_USER" -- "$@"
)

if [[ "$(as_app node -v 2>/dev/null || true)" != v$NODE_MAJOR.* ]]; then
  as_app bash -s -- "$NODE_MAJOR" "$NODE_ARCH" <<'NODE'
set -euo pipefail
base="https://nodejs.org/dist/latest-v$1.x"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT; cd "$tmp"
curl -fsSLO "$base/SHASUMS256.txt"
file="$(grep -oE "node-v$1[^ ]*-linux-$2\.tar\.xz" SHASUMS256.txt)"
curl -fsSLO "$base/$file"
grep " $file\$" SHASUMS256.txt | sha256sum -c -
rm -rf ~/.node && mkdir ~/.node
tar -xJf "$file" -C ~/.node --strip-components=1
NODE
fi
echo "Node $(as_app node -v)"

# ---------- 4. File env, database ----------
psql_root() { (cd / && /usr/sbin/runuser -u postgres -- psql -v ON_ERROR_STOP=1 -qtA "$@"); }
if [ ! -f "$ENV_PATH" ]; then
  # File env luôn được tạo trước role, nên role có sẵn mà chưa có file env là của web khác.
  [ -z "$(psql_root -c "select 1 from pg_roles where rolname = '$DB_USER' union select 1 from pg_database where datname = '$DB_NAME'")" ] ||
    fail "PostgreSQL đã có user $DB_USER hoặc database $DB_NAME mà không do script này tạo. Đổi DB_USER, DB_NAME trong deploy/app.conf"
  step "Tạo $ENV_PATH với mật khẩu và khoá ngẫu nhiên"
  scheme=https; [ "$USE_SSL" = 1 ] || scheme=http
  tmp_env="$(mktemp "$ENV_PATH.XXXXXX")" # mktemp tạo file quyền 600
  sed -e "s|{{DATABASE_URL}}|postgres://$DB_USER:$(openssl rand -hex 24)@127.0.0.1:5432/$DB_NAME|" \
    -e "s|{{SECRET}}|$(openssl rand -hex 48)|" -e "s|{{SITE_URL}}|$scheme://$DOMAIN|" \
    -e "s|{{DATA_DIR}}|$DATA_DIR|" -e "s|{{APP_NAME}}|$APP_NAME|" "$SRC/deploy/env.template" > "$tmp_env"
  mv "$tmp_env" "$ENV_PATH"
fi

step "Database $DB_NAME"
if [[ "$(env_value DATABASE_URL)" =~ ^postgres://$DB_USER:([0-9a-f]+)@127\.0\.0\.1:5432/$DB_NAME$ ]]; then
  db_pass="${BASH_REMATCH[1]}"
  [ "$(psql_root -c "select 1 from pg_roles where rolname = '$DB_USER'")" = 1 ] || psql_root -c "create role $DB_USER login"
  psql_root <<<"alter role $DB_USER login password '$db_pass'"
  [ "$(psql_root -c "select 1 from pg_database where datname = '$DB_NAME'")" = 1 ] || psql_root -c "create database $DB_NAME owner $DB_USER"
  LOCAL_DB=1
else
  warn "DATABASE_URL trong $ENV_PATH đã được sửa tay: bỏ qua bước tạo database và backup"
  LOCAL_DB=0
fi

# Chưa có admin (cài lần đầu, hoặc lần trước dừng giữa chừng): hỏi ngay để phần sau tự chạy tới hết.
ADMIN_EMAIL="${ADMIN_EMAIL:-}" ADMIN_PASSWORD="${ADMIN_PASSWORD:-}" SEED=0
if [ "$LOCAL_DB" = 1 ] && [ "$(psql_root -d "$DB_NAME" -c "select count(*) from \"user\" where role = 'admin'" 2>/dev/null || echo 0)" = 0 ]; then
  SEED=1
  if [ -z "$ADMIN_EMAIL" ] || [ "${#ADMIN_PASSWORD}" -lt 8 ]; then
    [ -t 0 ] || fail "Cần nhập tài khoản admin đầu tiên: chạy lệnh trong cửa sổ terminal"
    step "Tài khoản admin đầu tiên"
    ADMIN_EMAIL=""
    until [[ "$ADMIN_EMAIL" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]+$ ]]; do read -r -p "Email admin: " ADMIN_EMAIL; done
    while :; do
      read -r -s -p "Mật khẩu (ít nhất 8 ký tự, không hiện khi gõ): " ADMIN_PASSWORD; echo
      if [ "${#ADMIN_PASSWORD}" -lt 8 ]; then echo "Cần ít nhất 8 ký tự."; continue; fi
      read -r -s -p "Nhập lại mật khẩu: " again; echo
      [ "$ADMIN_PASSWORD" != "$again" ] || break
      echo "Hai lần nhập không khớp."
    done
  fi
fi

# ---------- 5. nginx, HTTPS ----------
render() {
  sed -e "s|{{APP_NAME}}|$APP_NAME|g" -e "s|{{APP_USER}}|$APP_USER|g" -e "s|{{APP_DIR}}|$APP_DIR|g" \
    -e "s|{{ENV_PATH}}|$ENV_PATH|g" -e "s|{{DATA_DIR}}|$DATA_DIR|g" -e "s|{{PORT}}|$PORT|g" \
    -e "s|{{DB_NAME}}|$DB_NAME|g" -e "s|{{NAMES}}|${names:-}|g" "$SRC/deploy/templates/$1"
}

step "nginx cho $DOMAIN"
nginx -t 2>/dev/null || { nginx -t || true; fail "Cấu hình nginx có sẵn trên server đang lỗi, sửa trước rồi chạy lại"; }
names="$DOMAIN"
if [ -f "$SITE" ]; then
  echo "Giữ cấu hình đã có: $SITE"
else
  # www trỏ về cùng địa chỉ với tên miền chính thì phục vụ luôn (sslip.io, nip.io: tên nào cũng trỏ nên bỏ qua).
  ip="$(getent ahostsv4 "$DOMAIN" | awk 'NR==1 {print $1}' || true)"
  www="$(getent ahostsv4 "www.$DOMAIN" | awk 'NR==1 {print $1}' || true)"
  case "$DOMAIN" in
    *.sslip.io | *.nip.io) ;;
    *) if [ -n "$ip" ] && [ "$ip" = "$www" ]; then names="$DOMAIN www.$DOMAIN"; fi ;;
  esac
  render nginx.conf > "$SITE"
  echo "Đã tạo $SITE ($names)"
fi
ln -sfn "$SITE" "/etc/nginx/sites-enabled/$APP_NAME"
if ! nginx -t; then
  rm -f "/etc/nginx/sites-enabled/$APP_NAME"
  fail "Cấu hình nginx mới bị lỗi, đã gỡ ra để web khác không bị ảnh hưởng"
fi
systemctl reload nginx

if [ "$USE_FIREWALL" = 1 ]; then
  if [[ "$(ufw status)" == *"Status: active"* ]] || [ -z "$others" ]; then
    step "Tường lửa: mở SSH, 80, 443"
    ssh_ports="$( (sshd -T 2>/dev/null || true) | awk '$1 == "port" {print $2}')"
    for p in ${ssh_ports:-22} 80 443; do ufw allow "$p/tcp" >/dev/null; done
    ufw --force enable
  else
    warn "Server có web khác và tường lửa ufw đang tắt: giữ nguyên, không tự bật"
  fi
fi

if [ "$USE_SSL" = 1 ] && { [ ! -f "$CERT" ] || ! grep -q 'ssl_certificate ' "$SITE"; }; then
  step "Xin chứng chỉ HTTPS"
  cert_args=()
  for n in $(sed -n 's/^ *server_name \(.*\);.*/\1/p' "$SITE" | head -1); do cert_args+=(-d "$n"); done
  certbot --nginx --non-interactive --agree-tos --redirect --keep-until-expiring ${EMAIL:+-m "$EMAIL"} "${cert_args[@]}" ||
    warn "Chưa xin được HTTPS: kiểm tra $DOMAIN đã trỏ về server này và cổng 80 mở. Web tạm chạy http, sửa xong chạy lại lệnh cũ."
fi
# Địa chỉ web phải khớp http/https thật, nếu không sẽ không đăng nhập được. Đổi trước khi build.
scheme=http
if [ -f "$CERT" ] && grep -q 'ssl_certificate ' "$SITE"; then scheme=https; fi
sed -i -E "s#^($SITE_URL_VAR=[\"']?)https?://#\1$scheme://#" "$ENV_PATH"

# ---------- 6. Build ----------
if [ "$LOCAL_DB" = 1 ]; then
  render backup.sh > "/usr/local/bin/$APP_NAME-backup"
  chmod 755 "/usr/local/bin/$APP_NAME-backup"
  echo "30 19 * * * root /usr/local/bin/$APP_NAME-backup >> /var/log/$APP_NAME-backup.log 2>&1" > "/etc/cron.d/$APP_NAME-backup"
  if [ "$SEED" = 0 ]; then
    step "Backup database trước khi cập nhật"
    "/usr/local/bin/$APP_NAME-backup"
  fi
fi

step "Build bản mới (mất vài phút, web cũ vẫn chạy)"
rm -rf "$APP_DIR"/build.*
BUILD="$(as_app mktemp -d "$APP_DIR/build.XXXXXX")"
trap 'rm -rf "$BUILD"' EXIT
tar -C "$SRC" --exclude=./.git --exclude=./node_modules --exclude=./.next --exclude=./.data --exclude='./.env*' -cf - . |
  as_app tar --no-same-owner -xf - -C "$BUILD"
export WORK="$BUILD"
# Không dùng `npm ci` vì package-lock.json đang lệch với package.json.
as_app npm install --no-audit --no-fund
as_app bash -c "$MIGRATE_CMD"
if [ "$SEED" = 1 ] && [ -n "${SEED_CMD:-}" ]; then
  export ADMIN_EMAIL ADMIN_PASSWORD
  as_app bash -c "$SEED_CMD"
fi
unset ADMIN_EMAIL ADMIN_PASSWORD
NEXT_STANDALONE=1 as_app bash -c "$BUILD_CMD"
[ -f "$BUILD/.next/standalone/server.js" ] || fail "Build không ra .next/standalone/server.js"

release="$APP_DIR/releases/$(date +%Y%m%d%H%M%S)"
as_app cp -R .next/static .next/standalone/.next/static
as_app cp -R public .next/standalone/public
mv "$BUILD/.next/standalone" "$release"
unset WORK

# ---------- 7. Chuyển sang bản mới ----------
step "Chạy bản mới"
render app.service > "/etc/systemd/system/$APP_NAME.service"
systemctl daemon-reload
systemctl enable "$APP_NAME"

switch_to() {
  ln -sfn "$1" "$APP_DIR/current.tmp"
  mv -Tf "$APP_DIR/current.tmp" "$APP_DIR/current"
  systemctl restart "$APP_NAME" || true
}
healthy() {
  local _
  for _ in $(seq 1 30); do
    if [ "$(curl -s -o /dev/null --max-time 5 -w '%{http_code}' -H "Host: $DOMAIN" "http://127.0.0.1:$PORT$HEALTH_PATH")" = 200 ]; then return 0; fi
    sleep 2
  done
  return 1
}

previous=""
if [ -L "$APP_DIR/current" ]; then previous="$(readlink -f "$APP_DIR/current")"; fi
switch_to "$release"
if ! healthy; then
  journalctl -u "$APP_NAME" -n 40 --no-pager >&2 || true
  if [ -n "$previous" ] && [ -d "$previous" ]; then
    switch_to "$previous"
    rm -rf "$release"
    if healthy; then fail "Bản mới không chạy được (log ở trên). Đã quay về bản trước, web vẫn hoạt động."; fi
    fail "Bản mới lỗi và bản trước cũng không trả lời. Xem: journalctl -u $APP_NAME"
  fi
  fail "App không khởi động được, xem log ở trên"
fi

# Giữ $KEEP bản gần nhất để quay lại khi cần, không xoá bản đang chạy.
find "$APP_DIR/releases" -mindepth 1 -maxdepth 1 -type d | sort -r | tail -n +$((KEEP + 1)) | while read -r old; do
  [ "$old" = "$release" ] || rm -rf "$old"
done

step "XONG"
echo "  Web:       $scheme://$DOMAIN"
echo "  Quản trị:  $scheme://$DOMAIN/admin"
echo "  Cấu hình:  $ENV_PATH (chứa mật khẩu, cất một bản ở nơi an toàn)"
echo "  Xem log:   journalctl -u $APP_NAME -f"
if [ "$scheme" = http ]; then warn "Chưa có HTTPS"; fi
