#!/bin/sh
# Hasil ditulis ke .tmp dulu, jadi dump yang gagal tidak pernah terlihat seperti cadangan yang sah.
set -eu
umask 077
t=$(date +%Y%m%d-%H%M%S)
pg_dump -Fc -f /backups/db-$t.dump.tmp && mv /backups/db-$t.dump.tmp /backups/db-$t.dump
tar czf /backups/media-$t.tgz.tmp -C /foto . && mv /backups/media-$t.tgz.tmp /backups/media-$t.tgz
find /backups -maxdepth 1 -type f \( -name 'db-*' -o -name 'media-*' \) -mtime +14 -delete
echo "cadangan $t selesai"
