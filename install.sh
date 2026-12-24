#!/usr/bin/env bash
# Đưa web lên server Ubuntu / Debian. Chạy ở MÁY CỦA BẠN (Mac, Linux), trong thư mục code:
#
#   ./install.sh root@1.2.3.4
#
# Script hỏi tên miền và email, đẩy code đang có trên máy lên rồi chạy deploy/install.sh trên server.
# Chạy lại đúng lệnh này để cập nhật bản mới hoặc khi bị dừng giữa chừng; dữ liệu trên server được giữ nguyên.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"
. deploy/app.conf
REMOTE_DIR="/opt/$APP_NAME"
HOST="" SSH_PORT=22 DOMAIN="" EMAIL="" USE_SSL=1 EXTRA=()

log() { printf '\n\033[1;34m==>\033[0m %s\n' "$*"; }
die() { printf '\033[1;31m[lỗi]\033[0m %s\n' "$*" >&2; exit 1; }
usage() {
  cat <<'USAGE'
Dùng: ./install.sh root@<IP của server> [tùy chọn]

  --domain <tên-miền>   Tên miền của web (không ghi thì script hỏi)
  --email <email>       Email nhận thông báo của Let's Encrypt (không ghi thì script hỏi)
  --port <cổng>         Cổng SSH, mặc định 22
  --no-ssl              Chưa xin HTTPS
  --no-firewall         Không đụng tới tường lửa của server
USAGE
}

while [ $# -gt 0 ]; do
  case "$1" in
    --domain | --email | --port)
      [ -n "${2:-}" ] || die "Tham số $1 thiếu giá trị"
      case "$1" in --domain) DOMAIN="$2" ;; --email) EMAIL="$2" ;; --port) SSH_PORT="$2" ;; esac
      shift 2 ;;
    --no-ssl) USE_SSL=0; EXTRA+=(--no-ssl); shift ;;
    --no-firewall) EXTRA+=(--no-firewall); shift ;;
    -h | --help) usage; exit 0 ;;
    -*) usage >&2; die "Không hiểu tham số: $1" ;;
    *) [ -z "$HOST" ] || die "Thừa tham số: $1"; HOST="$1"; shift ;;
  esac
done

[ -n "$HOST" ] || { usage >&2; die "Thiếu địa chỉ server, ví dụ: ./install.sh root@1.2.3.4"; }
case "$HOST" in *@*) [ "${HOST%%@*}" = root ] || die "Phải đăng nhập bằng root, ví dụ: ./install.sh root@${HOST#*@}" ;; esac
HOST="${HOST#root@}"
case "$HOST" in -* | *[!A-Za-z0-9.:-]*) die "Địa chỉ server không hợp lệ: $HOST" ;; esac
case "$SSH_PORT" in *[!0-9]*) die "Cổng SSH phải là số" ;; esac
[ -f package-lock.json ] || die "Thiếu package-lock.json, cần chạy trong thư mục code đầy đủ"

# Một kết nối SSH dùng chung cho mọi bước nên chỉ hỏi mật khẩu một lần.
TMP="$(mktemp -d /tmp/deploy.XXXXXX)"
SSH=(ssh -p "$SSH_PORT" -o ControlPath="$TMP/s" -o StrictHostKeyChecking=accept-new -o ServerAliveInterval=30)
cleanup() { "${SSH[@]}" -O exit "root@$HOST" >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT

# ---------- 1. Đăng nhập, xem server đang có gì ----------
log "Đăng nhập root@$HOST"
MASTER=(-o ControlMaster=yes -o ControlPersist=yes -o ConnectTimeout=20 -fN "root@$HOST")
if ! "${SSH[@]}" -o BatchMode=yes "${MASTER[@]}" 2>/dev/null; then
  echo "Nhập mật khẩu server nếu được hỏi. Chữ không hiện ra là bình thường, gõ xong bấm Enter."
  "${SSH[@]}" -o PubkeyAuthentication=no -o PreferredAuthentications=password,keyboard-interactive "${MASTER[@]}" || die "Không đăng nhập được:
  - Permission denied (publickey): server chỉ nhận SSH key, cần thêm key của máy này vào /root/.ssh/authorized_keys
  - Permission denied khác: sai mật khẩu
  - Connection timed out / refused: sai IP, sai cổng SSH, hoặc server đang chặn"
fi

# In ra: dòng 1 tên miền đã cài (có thể trống), dòng 2 là 1 nếu đã có HTTPS.
info="$("${SSH[@]}" "root@$HOST" "DIR=$REMOTE_DIR ENV_PATH=/etc/$APP_NAME.env VAR=$SITE_URL_VAR bash -s" <<'REMOTE'
set -eu
die() { echo "[lỗi] $*" >&2; exit 1; }
command -v apt-get >/dev/null || die "Server phải chạy Ubuntu hoặc Debian"
[ ! -e "$DIR/.git" ] || die "$DIR được cài bằng git: cập nhật bằng deploy/update.sh trên server"
if [ -n "$(ls -A "$DIR" 2>/dev/null)" ] && [ ! -f "$DIR/deploy/app.conf" ]; then die "$DIR trên server đang có thứ khác, không ghi đè"; fi
domain=""
if [ -f "$ENV_PATH" ]; then domain="$(sed -nE "s#^$VAR=[\"']?https?://([^/\"']*).*#\1#p" "$ENV_PATH" | tail -1)"; fi
echo "$domain"
if [ -n "$domain" ] && [ -f "/etc/letsencrypt/live/$domain/fullchain.pem" ]; then echo 1; else echo 0; fi
REMOTE
)" || die "Dừng lại, chưa thay đổi gì trên server"
installed="$(sed -n 1p <<<"$info")"
has_ssl="$(sed -n 2p <<<"$info")"

# ---------- 2. Tên miền, email ----------
norm() { local d; d="$(printf '%s' "$1" | tr '[:upper:]' '[:lower:]' | tr -d '[:space:]')"; d="${d#http://}"; d="${d#https://}"; printf '%s' "${d%%/*}"; }
DOMAIN="$(norm "$DOMAIN")"
if [ -n "$installed" ]; then
  [ -z "$DOMAIN" ] || [ "$DOMAIN" = "$installed" ] || die "Server đã cài với tên miền $installed. Muốn đổi tên miền: xem DEPLOY.md"
  DOMAIN="$installed"
  echo "Đã cài với tên miền $DOMAIN, lần này là cập nhật."
fi
if [ -z "$DOMAIN" ]; then
  [ -t 0 ] || die "Thiếu --domain"
  read -r -p "Tên miền của web (vd. tenmien.com): " DOMAIN
  DOMAIN="$(norm "$DOMAIN")"
fi
[[ "$DOMAIN" =~ ^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]([a-z0-9-]*[a-z0-9])$ ]] || die "Tên miền không hợp lệ: $DOMAIN"
if [ "$USE_SSL" = 1 ] && [ "$has_ssl" != 1 ] && [ -z "$EMAIL" ]; then
  if [ -t 0 ]; then read -r -p "Email để xin HTTPS (Enter để bỏ qua HTTPS): " EMAIL; fi
  [ -n "$EMAIL" ] || EXTRA+=(--no-ssl)
fi
[ -z "$EMAIL" ] || [[ "$EMAIL" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]+$ ]] || die "Email không hợp lệ: $EMAIL"

# ---------- 3. Đẩy code: không gửi .env, node_modules hay dữ liệu trên máy ----------
log "Đẩy code lên server"
export COPYFILE_DISABLE=1 # macOS: không kèm file ._*
if [ -e .git ]; then
  git ls-files -co --exclude-standard | while IFS= read -r f; do if [ -e "$f" ]; then printf '%s\n' "$f"; fi; done > "$TMP/files"
  tar -czf "$TMP/code.tgz" -T "$TMP/files"
else
  tar --exclude='./.env*' --exclude=./.git --exclude=./.next --exclude=./.data --exclude=./.claude --exclude=./node_modules \
    --exclude='./*.tgz' --exclude='./*.zip' --exclude=.DS_Store -czf "$TMP/code.tgz" .
fi
echo "Dung lượng $(du -h "$TMP/code.tgz" | cut -f1 | tr -d ' ')"
# Giải nén ra thư mục mới rồi mới thay, để file đã xoá khỏi code không còn sót và đứt mạng không làm hỏng bản cũ.
"${SSH[@]}" "root@$HOST" "set -e; rm -rf $REMOTE_DIR.new; mkdir -p $REMOTE_DIR.new
tar --no-same-owner --warning=no-unknown-keyword -xzf - -C $REMOTE_DIR.new
rm -rf $REMOTE_DIR; mv $REMOTE_DIR.new $REMOTE_DIR" < "$TMP/code.tgz" || die "Đẩy code bị lỗi, chạy lại lệnh cũ"

# ---------- 4. Cài trên server ----------
args=(--domain "$DOMAIN" ${EMAIL:+--email "$EMAIL"} ${EXTRA[@]+"${EXTRA[@]}"})
log "Cài trên server, mất khoảng 5–15 phút. Đừng tắt cửa sổ này."
tty=(-T); if [ -t 0 ]; then tty=(-t); fi
"${SSH[@]}" "${tty[@]}" "root@$HOST" \
  "bash -c 'set -o pipefail; cd $REMOTE_DIR; bash deploy/install.sh \"\$@\" 2>&1 | tee /root/$APP_NAME-install.log' _$(printf ' %q' "${args[@]}")" ||
  die "Cài chưa xong, lỗi nằm ở các dòng phía trên (bản đầy đủ: /root/$APP_NAME-install.log trên server). Sửa xong chạy lại đúng lệnh cũ."
