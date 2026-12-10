# Malý záchranář — backend (1.15.4)

Malý backend pro **anonymní statistiky** a **podněty rodičů**. Node + Express +
SQLite (vestavěný `node:sqlite`, žádná nativní závislost). Žádná placená služba,
žádná data třetích stran.

## Co se ukládá

- **Anonymní události:** typ (`visit`, `training_started`, `training_completed`,
  `apk_download`), volitelně id scénáře, verze aplikace. Žádná jména, adresy,
  IP adresy ani identifikátory zařízení. Retence: nejvýš 2 roky.
- **Podněty rodičů:** text, nepovinný kontakt, souhlas se zveřejněním, stav
  (`pending` / `approved` / `rejected`). Kontakt se **nikdy** nevrací ve
  veřejném výpisu a po vyřízení podnětu (schválení/zamítnutí) se smaže.
  Veřejně se ukáže jen schválený podnět. Retence: schválený nejvýš 1 rok,
  zamítnutý do 30 dnů; čekající se automaticky nemažou.

## Spuštění lokálně

```sh
cp .env.example .env   # vyplň ADMIN_TOKEN: openssl rand -hex 32
npm install
npm start              # poslouchá na 127.0.0.1:3001
npm test               # testy API + retence a zálohy (node:test, dočasná databáze)
npm run backup         # záloha databáze (VACUUM INTO — viz níže)
```

## API

| Metoda | Cesta | Co dělá |
|---|---|---|
| GET | `/api/health` | `{ok:true}` |
| POST | `/api/stats/event` | Anonymní událost `{type, scenarioId?, appVersion}` → 202 |
| GET | `/api/stats/summary` | Veřejné souhrny + počty podle scénáře |
| POST | `/api/feedback` | Podnět `{text 10–1000 znaků, contact?, publishConsent:true}` → 201 |
| GET | `/api/feedback` | Veřejně jen **schválené** podněty, bez kontaktu |
| GET | `/api/feedback/pending` | Čekající podněty — jen s `x-admin-token` |
| POST | `/api/feedback/:id/approve` | Schválit — jen s `x-admin-token`; kontakt se smaže |
| POST | `/api/feedback/:id/reject` | Zamítnout — jen s `x-admin-token`; kontakt se smaže |
| DELETE | `/api/feedback/:id` | Smazat podnět — jen s `x-admin-token` (i na žádost o výmaz) |
| POST | `/api/admin/purge` | Ruční spuštění retence — jen s `x-admin-token`, vrátí počty |

Zápisy mají jednoduchý rate limit (30/min z jedné IP, v paměti). `trust
proxy` platí jen pro důvěryhodnou proxy (Caddy — loopback a privátní
sítě), takže limit počítá podle skutečné IP klienta a cizí
`X-Forwarded-For` z internetu se ignoruje. Bez nastaveného
`ADMIN_TOKEN` vrací admin endpointy 503 (správa je vypnutá).

## Záloha a obnova (1.15.4)

**Nikdy nekopírovat přímo .db soubor** — databáze běží ve WAL režimu
a kopie může minout poslední transakce. Záloha je `VACUUM INTO`
(SQLite online backup, běží i za chodu serveru):

```sh
npm run backup                        # data/maly-zachranar-YYYY-MM-DD.db
npm run backup -- /cesta/k/zaloze.db  # vlastní cesta
node scripts/backup.mjs --restore /cesta/k/zaloze.db data/maly-zachranar.db --force
```

Obnova živé databáze jen při zastaveném serveru (viz DEPLOY.md).
Test obnovy je součástí `npm test` (záloha a obnova vrátí všechna data).

## Moderace podnětů (z Termuxu)

```sh
# Vygenerovat token (jednou, uložit do .env na VPS):
openssl rand -hex 32

# Seznam čekajících podnětů:
curl -s -H "x-admin-token: TOKEN" https://zachranar.tatovacesta.cz/api/feedback/pending

# Schválit podnět č. 3 (pak je veřejně vidět):
curl -s -X POST -H "x-admin-token: TOKEN" https://zachranar.tatovacesta.cz/api/feedback/3/approve

# Zamítnout podnět č. 4 (spam apod.):
curl -s -X POST -H "x-admin-token: TOKEN" https://zachranar.tatovacesta.cz/api/feedback/4/reject

# Smazat podnět č. 5 (např. na žádost o výmaz):
curl -s -X DELETE -H "x-admin-token: TOKEN" https://zachranar.tatovacesta.cz/api/feedback/5

# Ručně spustit retenci (smaže prošlé záznamy, vrátí počty):
curl -s -X POST -H "x-admin-token: TOKEN" -H 'content-type: application/json' -d '{}' https://zachranar.tatovacesta.cz/api/admin/purge
```

## Nasazení na VPS

Viz [DEPLOY.md](DEPLOY.md) — Docker kontejner ve stejné síti jako Caddy
+ Caddy reverse proxy pro `/api`, záloha přes `VACUUM INTO`.
