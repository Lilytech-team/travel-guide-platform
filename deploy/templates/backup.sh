#!/usr/bin/env bash
# Backup database {{DB_NAME}}, giữ 7 bản gần nhất. Do deploy/install.sh cài, cron gọi mỗi đêm.
# Khôi phục: xem DEPLOY.md, mục "Sao lưu và khôi phục".
set -euo pipefail
DIR=/var/backups/{{APP_NAME}}
install -d -m 700 "$DIR"
umask 077
FILE="$DIR/{{DB_NAME}}-$(date +%Y%m%d-%H%M%S).dump"
trap 'rm -f "$FILE.tmp"' EXIT
cd /
/usr/sbin/runuser -u postgres -- pg_dump -Fc {{DB_NAME}} > "$FILE.tmp"
mv "$FILE.tmp" "$FILE"
ls -1t "$DIR"/{{DB_NAME}}-*.dump | tail -n +8 | xargs -r rm -f
echo "$(date -Is) backup xong: $FILE ($(du -h "$FILE" | cut -f1))"
