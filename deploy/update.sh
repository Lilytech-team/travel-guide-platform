#!/usr/bin/env bash
# Cập nhật web khi code trên server được lấy bằng git clone: kéo code mới rồi chạy deploy/install.sh.
#
#   bash deploy/update.sh            # có code mới mới build
#   bash deploy/update.sh --force    # build lại dù không có code mới
#
# Cài bằng ./install.sh từ máy cá nhân thì không dùng file này, chỉ cần chạy lại ./install.sh.
set -euo pipefail

# Nằm trong main() để git ghi đè chính file này giữa chừng cũng không sao.
main() {
  local force=0 args=() a branch
  for a in "$@"; do if [ "$a" = --force ]; then force=1; else args+=("$a"); fi; done
  [ "$(id -u)" = 0 ] || { echo "Cần chạy bằng root" >&2; exit 1; }
  cd "$(dirname "${BASH_SOURCE[0]}")/.."
  [ -e .git ] || { echo "Thư mục này không phải git clone: chạy lại ./install.sh ở máy cá nhân" >&2; exit 1; }
  # Kiểm tra trước khi kéo code: kéo rồi mới dừng thì lần chạy sau sẽ báo nhầm "Đã là bản mới nhất".
  # shellcheck source=/dev/null
  . deploy/app.conf
  if [ -e "/var/www/$APP_NAME/.git" ]; then
    echo "Server này đang chạy bằng pm2, cập nhật bằng: cd /var/www/$APP_NAME && bash deploy/deploy.sh" >&2
    exit 1
  fi
  if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
    echo "Có file bị sửa tay trên server, xử lý trước rồi chạy lại:" >&2
    git status --short --untracked-files=no >&2
    exit 1
  fi
  branch="$(git rev-parse --abbrev-ref HEAD)"
  git fetch --quiet origin "$branch"
  if [ "$(git rev-parse HEAD)" = "$(git rev-parse FETCH_HEAD)" ] && [ "$force" = 0 ]; then
    echo "Đã là bản mới nhất. Thêm --force nếu muốn build lại."
    exit 0
  fi
  git --no-pager log --oneline "HEAD..FETCH_HEAD"
  git merge --ff-only --quiet FETCH_HEAD
  bash deploy/install.sh ${args[@]+"${args[@]}"}
  exit 0
}

main "$@"
