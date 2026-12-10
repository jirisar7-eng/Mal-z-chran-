# Nasazení backendu Malého záchranáře na VPS tatovacesta (1.15.0)

> Nasazení dělá Jiří sám z Termuxu. Tento návod je jen příprava — nic
> z něj se nespouští automaticky. Backend běží vedle webu, který už je na
> `zachranar.tatovacesta.cz`. Web (kontejner `zachranar-web`) se nemění.

## Přehled

- Backend: Node + Express + SQLite, poslouchá jen na `127.0.0.1:3001`.
- Caddy na `zachranar.tatovacesta.cz` přesměruje cesty `/api/*` na backend,
  zbytek dál na web (`zachranar-web:80`).
- Data: SQLite soubor `data/maly-zachranar.db` (WAL). Záloha = kopie souboru.
- Běh: systemd služba `zachranar-api` (ne Docker — malá služba, žádný
  další kontejner).

## 1. Příprava na VPS (jednou)

Backend je součástí repozitáře webu (složka `backend/`) — na VPS přijde
s běžným `git pull` webu v `~/maly-zachranar`. Samostatná složka
`maly-zachranar-backend/` ve workspace je pracovní kopie pro vývoj;
kopie v `maly-zachranar-pwa/backend/` je ta, která se pushuje na Git.

```sh
ssh uadmin@tatovacesta
# Host guard — každý krok jen na správném serveru:
test "$(hostname -s)" = "tatovacesta" || echo "ŠPATNÝ SERVER, STOP"

cd /home/uadmin/maly-zachranar
git pull
cd backend
node --version   # potřeba Node 22.5+ (node:sqlite); když chybí, nainstaluj z NodeSource
npm install --omit=dev
cp .env.example .env
```

Token pro moderaci (uložit jen do `.env`, nikam jinam):

```sh
openssl rand -hex 32
# výstup vlož do .env jako ADMIN_TOKEN=...
nano .env
```

## 2. Systemd služba

Soubor `/etc/systemd/system/zachranar-api.service` (přes `sudo nano`):

```ini
[Unit]
Description=Maly zachranar — backend statistik a podnetu
After=network.target

[Service]
Type=simple
User=uadmin
WorkingDirectory=/home/uadmin/maly-zachranar/backend
ExecStart=/usr/bin/node server.mjs
Restart=on-failure
RestartSec=5
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl daemon-reload
sudo systemctl enable --now zachranar-api
sudo systemctl status zachranar-api
curl -s http://127.0.0.1:3001/api/health   # má vrátit {"ok":true}
```

## 3. Caddy — cesta /api na backend

V Caddyfile (`/var/www/server/Caddyfile`) je blok `zachranar.tatovacesta.cz`
na řádcích 131–134 a reverse-proxuje na `zachranar-web:80`. Přidat **před**
stávající `reverse_proxy` jeden řádek:

```
zachranar.tatovacesta.cz {
	reverse_proxy /api/* 127.0.0.1:3001
	reverse_proxy zachranar-web:80
}
```

Pozor na lekci z 9. 12. 2026: **Caddyfile neupravovat přes nano**, dokud se
Caddy plánovaně nerestartuje (nano vytvoří nový inode a bind mount v
kontejneru dál ukazuje starý soubor). Buď upravit soubor a pak obsah
přepsat dovnitř kontejneru:

```sh
sudo docker exec -i caddy_proxy sh -c 'cat > /etc/caddy/Caddyfile' < /var/www/server/Caddyfile
```

nebo upravit přes `cp` na stejný inode. Po změně vždy:

```sh
sudo docker exec caddy_proxy caddy validate --config /etc/caddy/Caddyfile
sudo docker exec caddy_proxy caddy reload --config /etc/caddy/Caddyfile
curl -s https://zachranar.tatovacesta.cz/api/health   # {"ok":true} zvenku
```

## 4. Aktualizace webu na 1.15.0 (stejný postup jako dřív)

```sh
cd ~/maly-zachranar
git pull
git log --oneline -2
python3 scripts/gen-icons.py
npm run build
ls dist/ dist/icons/
cp ~/workspace/vibecoding/maly-zachranar-1.15.0.apk dist/maly-zachranar-1.15.0.apk 2>/dev/null || echo "APK 1.15.0 zatím není — dodá Sofie"
```

## 5. Záloha databáze

SQLite soubor `data/maly-zachranar.db` (+ `-wal`, `-shm` při běhu). Záloha:

```sh
cp /home/uadmin/maly-zachranar/backend/data/maly-zachranar.db ~/zalohy/maly-zachranar-$(date +%F).db
```

Stačí občasná kopie — data jsou jen anonymní počítadla a podněty.

## 6. Kontrola po nasazení

```sh
curl -s https://zachranar.tatovacesta.cz/api/stats/summary
curl -s https://zachranar.tatovacesta.cz/api/feedback
curl -s https://zachranar.tatovacesta.cz/ | head -5   # web pořád běží
```

## Bezpečnostní poznámky

- Backend poslouchá jen na loopbacku — z internetu je dostupný pouze přes
  Caddy a pouze cesty `/api/*`.
- `ADMIN_TOKEN` je jen v `.env` na VPS — nikdy do chatu, Notionu ani Gitu.
- Backend neukládá IP adresy ani žádné osobní údaje; statistiky jsou jen
  anonymní souhrny. Kontakt z podnětu se nikdy nevrací veřejně.
