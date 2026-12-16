#!/usr/bin/env bash
#
# Deploy trên server bằng một lệnh: lấy code mới, cài thư viện, migrate database,
# build rồi khởi động lại app bằng pm2. Lần đầu (chưa có tiến trình pm2) thì tạo mới.
#
#   bash scripts/deploy.sh            # cập nhật code thường ngày
#   bash scripts/deploy.sh --seed     # lần cài đầu tiên: thêm bước tạo admin, vai trò, chuyên mục mặc định
#   bash scripts/deploy.sh --no-pull  # build lại code đang có (vd. sau khi sửa .env.production)
#
# Đổi tên tiến trình hoặc cổng: APP_NAME=... PORT=... bash scripts/deploy.sh
# Xem DEPLOY.md để chuẩn bị server lần đầu.

set -euo pipefail

APP_NAME="${APP_NAME:-siberia-guide}"
PORT="${PORT:-3400}"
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

[ -f .env.production ] || fail "Thiếu .env.production (xem DEPLOY.md, bước 5)."
command -v pm2 >/dev/null || fail "Chưa cài pm2: npm install -g pm2"

if [ "$PULL" = 1 ]; then
  step "Lấy code mới"
  # `npm install` có thể ghi lại package-lock.json trên server; bỏ thay đổi đó để pull không bị chặn.
  git checkout -- package-lock.json 2>/dev/null || true
  git pull --ff-only || fail "git pull lỗi: trên server có thay đổi chưa commit hoặc nhánh đã lệch. Kiểm tra bằng git status."
fi
echo "Commit: $(git log -1 --format='%h %s')"

step "Cài thư viện"
# Không dùng `npm ci` (lockfile đang lệch); build và seed cần cả devDependencies.
npm install --no-audit --no-fund

step "Migrate database"
npm run db:migrate

if [ "$SEED" = 1 ]; then
  step "Tạo dữ liệu ban đầu"
  npm run db:seed
fi

step "Build"
npm run build

step "Khởi động lại app"
if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  pm2 restart "$APP_NAME" --update-env
else
  pm2 start npm --name "$APP_NAME" -- start -- -p "$PORT" -H 127.0.0.1
  pm2 save
  echo "Lần đầu: chạy 'pm2 startup' và lệnh nó in ra để app tự bật khi server khởi động lại."
fi

step "Kiểm tra"
for _ in $(seq 1 30); do
  code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/" || true)"
  if [ "$code" = 200 ]; then
    printf '\n\033[1;32m✓ Deploy xong, app trả về 200 ở cổng %s.\033[0m\n' "$PORT"
    exit 0
  fi
  sleep 1
done
fail "App chưa trả về 200 sau 30 giây (mã cuối: ${code:-không có}). Xem log: pm2 logs $APP_NAME"
