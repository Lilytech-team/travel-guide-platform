#!/usr/bin/env bash
#
# Deploy trên server bằng một lệnh: lấy code mới, cài thư viện, migrate database,
# build rồi khởi động lại app bằng pm2. Lần đầu (chưa có tiến trình pm2) thì tạo mới.
#
#   bash deploy/deploy.sh            # cập nhật code thường ngày
#   bash deploy/deploy.sh --seed     # thêm bước tạo dữ liệu ban đầu (SEED_CMD trong app.conf)
#   bash deploy/deploy.sh --no-pull  # build lại code đang có (vd. sau khi sửa file env)
#
# CHỈ dành cho server đã cài kiểu cũ bằng pm2. Server mới: ./install.sh root@<IP> (xem DEPLOY.md).

set -euo pipefail

SEED=0
PULL=1
for arg in "$@"; do
  case "$arg" in
    --seed) SEED=1 ;;
    --no-pull) PULL=0 ;;
    *) echo "Không hiểu tham số: $arg" >&2; exit 1 ;;
  esac
done

cd "$(dirname "$0")/.."

step() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }
fail() { printf '\n\033[1;31m✗ %s\033[0m\n' "$*" >&2; exit 1; }

[ -f deploy/app.conf ] || fail "Thiếu deploy/app.conf"
# shellcheck source=/dev/null
. deploy/app.conf
# Server cài bằng deploy/install.sh bản mới (systemd) thì cập nhật bằng update.sh. Còn .git trong /var/www/$APP_NAME
# nghĩa là vẫn chạy pm2, dù đã có file env mới (vd. chuyển từ pm2 đang làm dở).
if [ -f "/etc/$APP_NAME.env" ] && [ ! -e "/var/www/$APP_NAME/.git" ]; then exec bash deploy/update.sh; fi
INSTALL_CMD="${INSTALL_CMD:-npm install --no-audit --no-fund}"
BUILD_CMD="${BUILD_CMD:-npm run build}"
HEALTH_PATH="${HEALTH_PATH:-/}"

[ -f "$ENV_FILE" ] || fail "Thiếu $ENV_FILE. Cài lần đầu thì chạy: bash deploy/install.sh"
command -v pm2 >/dev/null || fail "Chưa cài pm2: npm install -g pm2"

if [ "$PULL" = 1 ]; then
  step "Lấy code mới"
  # `npm install` có thể ghi lại package-lock.json trên server; bỏ thay đổi đó để pull không bị chặn.
  git checkout -- package-lock.json 2>/dev/null || true
  git pull --ff-only || fail "git pull lỗi: trên server có thay đổi chưa commit hoặc nhánh đã lệch. Kiểm tra bằng git status."
  # Code mới có thể đổi chính script này: chạy lại bản mới, không pull nữa.
  exec bash deploy/deploy.sh --no-pull "$@"
fi
echo "Commit: $(git log -1 --format='%h %s')"

step "Cài thư viện"
# Mặc định `npm install` (build và seed cần cả devDependencies). Đổi bằng INSTALL_CMD trong app.conf.
$INSTALL_CMD

step "Migrate database"
$MIGRATE_CMD

if [ "$SEED" = 1 ] && [ -n "${SEED_CMD:-}" ]; then
  step "Tạo dữ liệu ban đầu"
  $SEED_CMD
fi

step "Build"
# Kiểu do `next dev` sinh ra còn nhớ trang đã đổi địa chỉ, làm hỏng bước kiểm tra kiểu của build
rm -rf .next/dev/types
$BUILD_CMD

step "Khởi động lại app"
if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  pm2 restart "$APP_NAME" --update-env
else
  # Script "start" trong package.json phải là `next start` (nhận -p và -H).
  pm2 start npm --name "$APP_NAME" -- start -- -p "$PORT" -H 127.0.0.1
  pm2 save
fi

step "Kiểm tra"
for _ in $(seq 1 30); do
  code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT$HEALTH_PATH" || true)"
  if [ "$code" = 200 ]; then
    printf '\n\033[1;32m✓ Deploy xong, app trả về 200 ở cổng %s.\033[0m\n' "$PORT"
    exit 0
  fi
  sleep 1
done
fail "App chưa trả về 200 sau 30 giây (mã cuối: ${code:-không có}). Xem log: pm2 logs $APP_NAME"
