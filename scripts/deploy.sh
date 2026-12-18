#!/usr/bin/env bash
# Đã chuyển sang deploy/deploy.sh. File này giữ lại để lệnh cũ `bash scripts/deploy.sh` vẫn chạy.
exec bash "$(dirname "$0")/../deploy/deploy.sh" "$@"
