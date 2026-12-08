#!/bin/sh
# Avvio di Garage su macOS (README, "Avvio su macOS"). readlink -f: il collegamento sul
# desktop è un symlink e la repo va trovata dal file originale.
cd "$(dirname "$(readlink -f "$0")")/../.." || exit 1
PATH="$PATH:/usr/local/bin:$HOME/.docker/bin:/Applications/Docker.app/Contents/Resources/bin"

fail() {
    printf '%s. Premi Invio per chiudere.' "$1"
    read -r _
    exit 1
}

command -v docker >/dev/null 2>&1 || fail "Docker Desktop non risulta installato"

if [ ! -f .env ]; then
    passphrase=""
    while [ -z "$passphrase" ]; do
        printf 'Primo avvio: scegli la passphrase di accesso: '
        read -r passphrase
    done
    # ENVIRON e non awk -v: -v interpreta i backslash della passphrase
    PASSPHRASE="$passphrase" SESSION="$(openssl rand -hex 32)" DB="$(openssl rand -hex 32)" awk '
        /^APP_PASSPHRASE=/ { print "APP_PASSPHRASE=" ENVIRON["PASSPHRASE"]; next }
        /^SESSION_SECRET=/ { print "SESSION_SECRET=" ENVIRON["SESSION"]; next }
        /^POSTGRES_PASSWORD=/ { print "POSTGRES_PASSWORD=" ENVIRON["DB"]; next }
        { print }
    ' .env.example > .env
    ln -sf "$PWD/scripts/macos/avvia.command" "$HOME/Desktop/Avvia Garage.command"
    ln -sf "$PWD/scripts/macos/ferma.command" "$HOME/Desktop/Ferma Garage.command"
    echo "Creati .env e i collegamenti sul desktop."
fi

if ! docker info >/dev/null 2>&1; then
    echo "Avvio Docker Desktop..."
    open -a Docker
    tries=0
    until docker info >/dev/null 2>&1; do
        tries=$((tries + 1))
        [ "$tries" -ge 60 ] && fail "Docker Desktop non risponde"
        sleep 3
    done
fi

echo "Avvio di Garage (al primo avvio la build richiede qualche minuto)..."
docker compose up -d --build || fail "Avvio non riuscito"

port="$(sed -n 's/^APP_PORT=\([0-9][0-9]*\).*/\1/p' .env)"
i=0
until curl -fs -o /dev/null --max-time 2 "http://127.0.0.1:${port:-3001}/login" || [ "$i" -ge 30 ]; do
    i=$((i + 1))
    sleep 1
done
open "http://localhost:${port:-3001}"
