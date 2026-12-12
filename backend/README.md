# Bezpečně se Samem — backend (1.15.4)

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
| GET | `/api/stats/summary` | Veřejné souhrny + počty podle scénáře, zdroje a unikátní připojení (`uniqueToday`, `uniqueLast7Days`) |
| POST | `/api/feedback` | Podnět `{text 10–1000 znaků, contact?, publishConsent:true}` → 201 |
| GET | `/api/feedback` | Veřejně jen **schválené** podněty, bez kontaktu |
| GET | `/api/feedback/pending` | Čekající podněty — jen s `x-admin-token` |
| POST | `/api/feedback/:id/approve` | Schválit — jen s `x-admin-token`; kontakt se smaže |
| POST | `/api/feedback/:id/reject` | Zamítnout — jen s `x-admin-token`; kontakt se smaže |
| DELETE | `/api/feedback/:id` | Smazat podnět — jen s `x-admin-token` (i na žádost o výmaz) |
| POST | `/api/admin/purge` | Ruční spuštění retence — jen s `x-admin-token`, vrátí počty |

Zápisy mají jednoduchý rate limit (30/min z jedné IP, v paměti). `trust
proxy` platí jen pro důvěryhodnou proxy (loopback a privátní
sítě), takže limit počítá podle skutečné IP klienta a cizí
`X-Forwarded-For` z internetu se ignoruje. Bez nastaveného
`ADMIN_TOKEN` vrací admin endpointy 503 (správa je vypnutá).

Unikátní připojení za den (1.18.15): při události `visit` se z IP
klienta spočítá v paměti jednosměrný otisk
`HMAC-SHA256(VISITOR_HASH_SECRET, datum Europe/Prague + "|" + IP)` a
uloží se jen otisk s datem — IP se nikam nezapisuje, ne do databáze,
ne do logů. Otisky se drží nejvýš 48 hodin; pak se z nich uloží jen
souhrnné číslo za den a otisky se smažou (retence běží při `visit` a
`summary`). Stejná IP má každý den jiný otisk, dny nejdou propojit.
Bez `VISITOR_HASH_SECRET` v `.env` je měření vypnuté (`uniqueToday`
i `uniqueLast7Days` jsou `null`) a návštěvy se počítají dál jako
dřív. Metrika je „unikátní připojení", ne unikátní lidé: domácnost
nebo škola za jednou IP je jedno připojení.

## Odesílání e-mailů (SMTP, 1.18.16)

Vlastní SMTP klient bez závislosti (`server/mail.mjs`, jen
`node:net` + `node:tls`): implicitní TLS (port 465), STARTTLS
(port 587), AUTH LOGIN i PLAIN. Posílá jen tři věci: odkaz na
reset hesla rodiči (platnost 1 hodina), upozornění
administrátorovi na nový ticket (Reply-To = odesílatel ticketu)
a na nový podnět (bez kontaktu — ten je jen v administraci).

Bez `SMTP_HOST` + `SMTP_FROM` v `.env` je odesílání vypnuté a
vše běží jako dosud; částečná konfigurace ho taky vypne a při
startu vypíše varování (bez hodnot). Selhání odeslání nikdy
neshodí API request — chyba jde jen do logu, heslo ani reset
token se nelogují. Nastavení pro Mailcow (schránka, uživatel =
celá adresa, port 587 STARTTLS) je popsané v `.env.example`.

## Záloha a obnova (1.15.4)

**Nikdy nekopírovat přímo .db soubor** — databáze běží ve WAL režimu
a kopie může minout poslední transakce. Záloha je `VACUUM INTO`
(SQLite online backup, běží i za chodu serveru):

```sh
npm run backup                        # data/maly-zachranar-YYYY-MM-DD.db
npm run backup -- /cesta/k/zaloze.db  # vlastní cesta
node scripts/backup.mjs --restore /cesta/k/zaloze.db data/maly-zachranar.db --force
```

Obnova živé databáze jen při zastaveném serveru.
Test obnovy je součástí `npm test` (záloha a obnova vrátí všechna data).

## Moderace podnětů (z Termuxu)

```sh
# Vygenerovat token (jednou, uložit do .env na serveru):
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