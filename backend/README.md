# Malý záchranář — backend (1.15.0)

Malý backend pro **anonymní statistiky** a **podněty rodičů**. Node + Express +
SQLite (vestavěný `node:sqlite`, žádná nativní závislost). Žádná placená služba,
žádná data třetích stran.

## Co se ukládá

- **Anonymní události:** typ (`visit`, `training_started`, `training_completed`,
  `apk_download`), volitelně id scénáře, verze aplikace. Žádná jména, adresy,
  IP adresy ani identifikátory zařízení.
- **Podněty rodičů:** text, nepovinný kontakt, souhlas se zveřejněním, stav
  (`pending` / `approved` / `rejected`). Kontakt se **nikdy** nevrací ve
  veřejném výpisu. Veřejně se ukáže jen schválený podnět.

## Spuštění lokálně

```sh
cp .env.example .env   # vyplň ADMIN_TOKEN: openssl rand -hex 32
npm install
npm start              # poslouchá na 127.0.0.1:3001
npm test               # testy API (node:test, dočasná databáze)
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
| POST | `/api/feedback/:id/approve` | Schválit — jen s `x-admin-token` |
| POST | `/api/feedback/:id/reject` | Zamítnout — jen s `x-admin-token` |

Zápisy mají jednoduchý rate limit (30/min z jedné IP, v paměti). Bez
nastaveného `ADMIN_TOKEN` vrací admin endpointy 503 (správa je vypnutá).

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
```

## Nasazení na VPS

Viz [DEPLOY.md](DEPLOY.md) — systemd služba + Caddy reverse proxy pro `/api`,
záloha SQLite.
