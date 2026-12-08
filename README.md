# Garage

Libretto digitale self-hosted per auto e moto: spese, scadenze e finanziamenti
in un unico posto. Pensato per un solo utente, in locale, protetto da passphrase.

![Panoramica: spese dell'anno, grafico mensile e scadenze](docs/screenshots/dashboard.png)

## Funzionalità

- **Panoramica:** spesa dell'anno a confronto con l'anno precedente, grafico mensile per categoria con il dettaglio del mese al passaggio, scadenze dei prossimi 12 mesi su una timeline.
- **Veicoli:** scheda per ogni mezzo con costi, scadenze, acquisto e piano di finanziamento.
- **Registri:** rifornimenti, manutenzioni, assicurazioni, bollo e revisioni, con ricerca, ordinamento e paginazione.
- **Scadenze:** calcolate sull'ultima polizza, bollo e revisione; le righe precedenti restano come storico.
- **Backup:** dump e restore del database con un comando.

![Scheda veicolo: costi, scadenze, finanziamento e registri](docs/screenshots/veicolo.png)

<sub>Screenshot con dati di esempio.</sub>

## Stack

Next.js 16 · TypeScript · PostgreSQL 17 · Drizzle ORM · TanStack Query · Tailwind CSS v4 · shadcn/ui · Docker

## Avvio rapido

Requisito: Docker con Compose.

```sh
git clone https://github.com/francescodelmonaco/garage-local.git
cd garage-local
cp .env.example .env   # imposta APP_PASSPHRASE e SESSION_SECRET
docker compose up -d --build
```

Apri http://localhost:3001. Le migrazioni partono da sole all'avvio; i dati
restano nel volume Docker `pgdata`.

### Avvio su Windows

Requisiti: [Docker Desktop](https://www.docker.com/products/docker-desktop/) e
[Git](https://git-scm.com/download/win). Dopo il clone, doppio clic su
`scripts\windows\avvia.cmd`. Al primo avvio lo script chiede la passphrase, crea `.env`
con segreti casuali e mette sul desktop i collegamenti **Avvia Garage** e **Ferma Garage**.

- **Avvia Garage** apre Docker Desktop se è spento, avvia l'app (ricostruendola se il
  codice è cambiato) e apre il browser.
- **Ferma Garage** salva un backup in `backups/` e ferma i container di Garage;
  Docker Desktop resta aperto.

Per aggiornare: `git pull` nella cartella della repo, poi **Avvia Garage**.

Dopo il primo avvio, con Docker Desktop già aperto, Garage parte in pochi secondi. Se Docker
Desktop è spento, l'attesa più lunga è il suo avvio (anche un paio di minuti su un PC lento):
attiva in Docker Desktop *Settings → General → Start Docker Desktop when you sign in* per
trovarlo già pronto.

### Avvio su macOS

Requisito: [Docker Desktop](https://www.docker.com/products/docker-desktop/). Dopo il
clone, doppio clic su `scripts/macos/avvia.command`: fa le stesse cose della versione
Windows e crea sul desktop **Avvia Garage** e **Ferma Garage**, con lo stesso backup alla chiusura.

Dopo una modifica al codice ricostruisci e riavvia solo l'app (il database resta
com'è):

```sh
docker compose up -d --build app
docker image prune -f   # facoltativo: rimuove le immagini precedenti
```

## Configurazione

| Variabile | Uso |
| --- | --- |
| `APP_PASSPHRASE` | Passphrase di accesso |
| `SESSION_SECRET` | Firma del cookie di sessione (`openssl rand -hex 32`) |
| `SESSION_DAYS` | Durata della sessione in giorni (default 30) |
| `POSTGRES_PASSWORD` | Password del database |
| `POSTGRES_PORT` | Porta host di PostgreSQL (default 5432), da allineare in `DATABASE_URL` |
| `APP_PORT` / `APP_BIND` | Porta (default 3001) e interfaccia esposte; `APP_BIND=0.0.0.0` per la rete locale |
| `DATABASE_URL` | Solo per `npm run dev` |

Dopo una modifica al `.env` esegui `docker compose up -d app`.

> L'app non è pensata per l'esposizione su internet: il login non ha rate limit.
> Dietro un reverse proxy HTTPS il cookie di sessione diventa `Secure` in automatico.

## Backup

```sh
npm run db:backup                           # crea backups/garage-AAAAMMGG-HHMMSS.dump
npm run db:restore -- backups/<file>.dump   # sostituisce i dati attuali
```

Gli script usano il container `db`: non serve `pg_dump` sull'host. **Ferma Garage**
crea lo stesso backup a ogni chiusura. Restano solo gli ultimi 5 backup: i più vecchi
vengono cancellati a ogni nuovo backup. I backup restano nella cartella della repo, sullo
stesso disco dei dati: copiali ogni tanto su un disco esterno o nel cloud.

Su Windows, senza `sh`, il restore si fa da PowerShell nella cartella della repo
(sostituisce i dati attuali):

```powershell
docker compose cp backups\<file>.dump db:/tmp/restore.dump
docker compose exec db pg_restore -U garage -d garage --clean --if-exists --no-owner /tmp/restore.dump
```

## Sviluppo

Requisito: Node.js 24+.

```sh
npm install
docker compose up -d db
npm run dev
npm run verify   # lint, tipi, test della logica, limite dimensione file
```

- [Sviluppo](docs/development.md): comandi, verifiche e convenzioni.
- [Architettura](docs/architecture.md): moduli e regole del dominio.
- [Indice della documentazione](docs/README.md), incluse le istruzioni per gli agenti AI.

## Licenza

[MIT](LICENSE) © 2026 Francesco Delmonaco
