# Deploy Château V2 (Docker + HTTPS)

One Docker image contains the Node 24 API and the built PWA. Caddy sits in front
for automatic HTTPS (Let's Encrypt), and a `backup` container writes a consistent
SQLite snapshot every 24 hours.

Files in `v2/`:

- `Dockerfile` – multi-stage build (frontend → compiled server → small runtime)
- `docker-compose.yml` – `app`, `caddy`, `backup` services and named volumes
- `deploy/Caddyfile` – reverse proxy + automatic TLS + basic security headers
- `.env.example` – `DOMAIN` and `BACKUP_KEEP_DAYS`
- `server/scripts/backup.mjs` – SQLite online backup + retention

## Requirements

- A Linux server (VPS) with Docker Engine and the Docker Compose plugin
  (1 vCPU / 1 GB RAM is plenty for a personal cellar)
- Ports **80** and **443** open in the firewall
- A hostname whose DNS A/AAAA record points to the server. A free DuckDNS
  subdomain works; your own domain costs roughly 100–150 NOK/year.

## Hosting options

This app needs very little: ~100 MB RAM, almost no CPU, and < 1 GB disk.
A home server is not required — any small cloud VPS works.

| Option | Cost (check current price) | Notes |
|---|---|---|
| **Oracle Cloud Always Free** | 0 kr | ARM VM (Ampere) in the always-free tier; needs a card for verification and free capacity can be hard to find in some regions |
| **Cheap EU VPS** (Contabo, Netcup, IONOS, Hetzner…) | roughly €4–8/month | Price and specs change often; pick the smallest plan, Ubuntu 24.04 |
| **GitHub** | 0 kr | Stays the source repository only — Pages cannot run the API/SQLite backend |

Steps are the same for any VPS: install Docker, open ports 80/443, clone the repo,
set `DOMAIN` in `.env`, run `docker compose up -d --build`.

## First deployment

```bash
# 1. Install Docker (Ubuntu/Debian example)
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER      # log out and back in afterwards

# 2. Get the code
git clone https://github.com/vidarjaeck/Final-win-kjeller.git
cd Final-win-kjeller
git checkout design/chateau-v2

# 3. Configure the domain
cd v2
cp .env.example .env
nano .env                          # set DOMAIN=vinkjeller.example.com

# 4. Build and start
docker compose up -d --build
```

Open `https://YOUR_DOMAIN` and create your account.

## Updating

```bash
cd Final-win-kjeller
git pull
cd v2
docker compose up -d --build
```

The PWA (service worker) picks up the new version on the next visit.

## Data and backups

- Database: `/data/wine.db` inside the `wine-data` volume.
- `backup` service writes `wine-<timestamp>.db` to the `wine-backups` volume daily
  and deletes snapshots older than `BACKUP_KEEP_DAYS` (default 14).

```bash
cd v2
docker compose exec backup ls -l /backup
docker compose cp backup:/backup/wine-YYYY-MM-DDTHH-MM-SS-mmmZ.db ./backup.db
```

Restore from a snapshot:

```bash
docker compose stop app backup
docker compose cp ./backup.db app:/data/wine.db
docker compose start app backup
```

## Local test on your PC

```bash
cd v2
docker compose up -d --build
# open http://localhost (Caddy uses a self-signed certificate locally)
```

## Notes

- `NODE_ENV=production` adds the `Secure` cookie flag, so always use the HTTPS hostname.
- Passwords are hashed with scrypt; sessions are HttpOnly cookies stored in SQLite.
- No secrets live in the image. `.env` stays on the server and is git-ignored.
- To stop everything: `docker compose down` (data volumes are kept).
