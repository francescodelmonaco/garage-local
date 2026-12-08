#!/bin/sh
cd "$(dirname "$(readlink -f "$0")")/../.." || exit 1
PATH="$PATH:/usr/local/bin:$HOME/.docker/bin:/Applications/Docker.app/Contents/Resources/bin"
if ! sh scripts/backup.sh backup; then
    printf 'Backup non riuscito: Garage era già fermo? Premi Invio per continuare.'
    read -r _
fi
docker compose stop
