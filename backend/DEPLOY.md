# Nasazení backendu Malého záchranáře na VPS tatovacesta (1.15.4)

> Nasazení dělá Jiří sám z Termuxu. Tento návod je jen příprava — nic
> z něj se nespouští automaticky. Backend běží vedle webu, který už je na
> `zachranar.tatovacesta.cz`. Web (kontejner `zachranar-web`) se nemění.

## Přehled

- Backend: Node + Express + SQLite, běží v Dockeru ve stejné síti jako
  Caddy (1.15.4 — dřívější systemd varianta s `127.0.0.1:3001` nefungovala,
  protože Caddy v Dockeru vidí `127.0.0.1` jako svůj vlastní kontejner).
- Caddy na `zachranar.tatovacesta.cz` přesměruje cesty `/api/*` na backend
  (`zachranar-api:3001`), zbytek dál na web (`zachranar-web:80`).
- Data: SQLite soubor `data/maly-zachranar.db` (WAL). Záloha =
  `node scripts/backup.mjs` (VACUUM INTO — konzistentní snímek včetně
  WAL; prostá kopie .db souboru může minout poslední transakce).
- Retence (1.15.4): schválený podnět 1 rok, zamítnutý 30 dnů, anonymní
  události 2 roky; kontakt se po vyřízení podnětu smaže. Vymáhá se při
  startu serveru a ručně přes `POST /api/admin/purge`.
- Běh: Docker kontejner `zachranar-api` (Node 22.5+, node:sqlite).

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

## 2. Docker obraz a kontejner

Backend běží v Dockeru ve stejné síti jako Caddy a web — proto ho
Caddy vidí jménem `zachranar-api`. `Dockerfile` je v `backend/`:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.mjs test-api.mjs test-retention.mjs ./
COPY scripts ./scripts
ENV NODE_ENV=production PORT=3001 HOST=0.0.0.0 DATA_DIR=/data
VOLUME /data
EXPOSE 3001
CMD ["node", "server.mjs"]
```

Sestavení a spuštění (síť je ta, ve které běží `caddy_proxy` —
jméno zjistíš přes `docker inspect caddy_proxy --format '{{.HostConfig.NetworkMode}}'`
nebo `docker network ls`; u tatovacesta je to síť, ve které běží i
`zachranar-web`):

```sh
cd /home/uadmin/maly-zachranar/backend
docker build -t zachranar-api:1.15.4 .
docker run -d --name zachranar-api --restart unless-stopped \
  --network <sit-caddy-a-webu> \
  -v /home/uadmin/maly-zachranar/backend/data:/data \
  --env-file /home/uadmin/maly-zachranar/backend/.env \
  zachranar-api:1.15.4
docker logs zachranar-api
docker exec zachranar-api wget -qO- http://127.0.0.1:3001/api/health   # {"ok":true}
```

> Proč ne `127.0.0.1:3001` v Caddyfile (chyba z 1.15.0): Caddy běží
> v Dockeru a `127.0.0.1` tam znamená kontejner Caddy, ne hostitele.
> Proto backend v Dockeru na sdílené síti a upstream jménem.
> Alternativa bez Dockeru (systemd + `HOST=0.0.0.0` + Caddy na
> `host.docker.internal:3001`) se nedoporučuje: backend by pak
> poslouchal na všech rozhraních hostitele uvnitř firemní sítě.

## 3. Caddy — cesta /api na backend

V Caddyfile (`/var/www/server/Caddyfile`) je blok `zachranar.tatovacesta.cz`
na řádcích 131–134 a reverse-proxuje na `zachranar-web:80`. Přidat **před**
stávající `reverse_proxy` jeden řádek:

```
zachranar.tatovacesta.cz {
	reverse_proxy /api/* zachranar-api:3001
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

## 4. Aktualizace webu na 1.15.4 (stejný postup jako dřív)

```sh
cd ~/maly-zachranar
git pull
git log --oneline -2
python3 scripts/gen-icons.py
npm run build
ls dist/ dist/icons/
cp ~/workspace/vibecoding/maly-zachranar-1.15.3.apk dist/maly-zachranar-1.15.3.apk 2>/dev/null || echo "APK 1.15.3 zatím není — dodá Sofie"
```

Při aktualizaci backendu: `docker build` znovu se stejným tagem nové
verze a `docker stop zachranar-api && docker rm zachranar-api` a pak
`docker run` znovu (data zůstávají ve volume `/data`).

## 5. Záloha databáze

SQLite soubor `data/maly-zachranar.db` (WAL). **Nikdy nekopírovat
přímo .db soubor** — kopie může minout transakce, které jsou zatím
jen v `-wal` souboru. Záloha je `VACUUM INTO` (online backup, běží
i za chodu serveru):

```sh
cd /home/uadmin/maly-zachranar/backend
docker exec zachranar-api node scripts/backup.mjs /data/maly-zachranar-$(date +%F).db
# záloha je ve volume: /home/uadmin/maly-zachranar/backend/data/maly-zachranar-YYYY-MM-DD.db
cp data/maly-zachranar-$(date +%F).db ~/zalohy/
```

Obnova (server musí být zastavený, ať nikdo nezapisuje):

```sh
docker stop zachranar-api
cd /home/uadmin/maly-zachranar/backend
node scripts/backup.mjs --restore ~/zalohy/maly-zachranar-YYYY-MM-DD.db data/maly-zachranar.db --force
docker start zachranar-api
curl -s https://zachranar.tatovacesta.cz/api/stats/summary
```

Test obnovy: po obnově zkontroluj, že souhrn odpovídá záloze
(a že aplikace dál funguje — viz kapitola 6).

## 6. Kontrola po nasazení

```sh
curl -s https://zachranar.tatovacesta.cz/api/stats/summary
curl -s https://zachranar.tatovacesta.cz/api/feedback
curl -s https://zachranar.tatovacesta.cz/ | head -5   # web pořád běží
```

## 7. Retence a mazání podnětů (1.15.4)

- Schválený podnět se uchovává nejvýš 1 rok, zamítnutý se maže do
  30 dnů, anonymní události 2 roky. Retence se vymáhá při každém
  startu serveru.
- Ruční spuštění retence (z Termuxu, s ADMIN_TOKEN z `.env`):
  `curl -s -X POST https://zachranar.tatovacesta.cz/api/admin/purge -H "x-admin-token: $ADMIN_TOKEN" -H 'content-type: application/json' -d '{}'`
- Kontakt se po vyřízení podnětu (schválení/zamítnutí) automaticky
  smaže z databáze.
- Smazání jednoho podnětu (např. na žádost o výmaz):
  `curl -s -X DELETE https://zachranar.tatovacesta.cz/api/feedback/<id> -H "x-admin-token: $ADMIN_TOKEN"`
- Čekající podněty: `GET /api/feedback/pending` s `x-admin-token`
  (jen pro Jiřího, moderace z Termuxu).

## Bezpečnostní poznámky

- Backend poslouchá jen uvnitř Docker sítě — z internetu je dostupný
  pouze přes Caddy a pouze cesty `/api/*`.
- `ADMIN_TOKEN` je jen v `.env` na VPS — nikdy do chatu, Notionu ani Gitu.
- Backend neukládá IP adresy ani žádné osobní údaje; statistiky jsou jen
  anonymní souhrny. Kontakt z podnětu se nikdy nevrací veřejně a po
  vyřízení podnětu se smaže.
- Rate limit (30 zápisů/min/IP) počítá podle skutečné IP klienta:
  `trust proxy` je nastavené jen pro důvěryhodnou proxy (Caddy),
  cizí `X-Forwarded-For` z internetu se ignoruje.
- **Živé ověření na VPS zatím neproběhlo** — Caddy upstream, Docker
  síť i záloha se ověří až při nasazení Jiřím podle tohoto návodu.
  Do té doby nic z toho netvrdit jako funkční na VPS.
