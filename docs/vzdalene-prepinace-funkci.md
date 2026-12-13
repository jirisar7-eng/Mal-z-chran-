# Vzdálené přepínače funkcí (1.19.0)

Rozhodnutí Jiřího 13. 12. 2026 19:34: administrátor může na serveru
zapínat a vypínat funkce pro všechny uživatele.

## Jak to funguje

- Server drží příznaky v tabulce `feature_flags` (SCHEMA_VERSION 3,
  později 4 s licencemi). Registr funkcí je pevný v kódu
  (`backend/server/featureFlags.mjs`) — admin mění jen stav známých
  funkcí, nemůže přidat libovolný klíč.
- `GET /api/features` — veřejné čtení pro aplikaci, jen stavy,
  žádná osobní data.
- `GET /api/admin/features` a `POST /api/admin/features/:key` —
  jen admin (session s rolí admin a ověřeným e-mailem, nebo
  ADMIN_TOKEN). Každá změna se zapisuje do `admin_audit_log`
  (akce `feature.set`, kdo/kdy/co/on-off) a audit je vidět
  v administraci.
- Citlivé funkce (`safetyExit`, `serverAi`, `registration`)
  vyžadují výslovné potvrzení (`confirm: true`), jinak server
  vrátí 409 `confirmation_required` a nic nezmění.
- Administrace: Nastavení → Rodič a účet → Administrace →
  Přepínače funkcí (jen role admin).

## Příznaky a výchozí hodnoty

| Klíč | Funkce | Výchozí | Vynucuje |
| --- | --- | --- | --- |
| `safetyExit` | Je to skutečné (SAFETY_EXIT) | vypnuto | klient + kód |
| `freeCall` | Volný hovor s AI dispečerem | zapnuto | klient |
| `serverAi` | Serverová cesta AI | zapnuto | server (403) |
| `registration` | Registrace účtů rodičů | zapnuto | server (403) |
| `sync` | Synchronizace (zápis) | zapnuto | server (403) |
| `feedback` | Podněty rodičů | zapnuto | server (403) |

Písničky, omalovánky a rozhodovací příběhy zatím přepínač
nemají — přidají se stejným vzorem, až bude potřeba.

## Bezpečnost a offline

- Výchozí hodnoty = současné chování; SAFETY_EXIT výchozí
  vypnuté a navíc tvrdě neaktivní v kódu klienta
  (`SAFETY_EXIT_ACTIVE = false`). Ani zapnutí přepínače ho
  neaktivuje; po aktivaci v kódu bude navíc potřeba povolení
  rodiče za PINem a potvrzení před vytočením.
- Klient (`src/lib/featureFlags.ts`) startuje z cache
  (`mz_feature_flags`), bez cache platí bezpečné výchozí hodnoty.
  Neznámé klíče a neplatné hodnoty ze serveru se ignorují.
- Obnova při startu, návratu do popředí, připojení k síti a
  každých 15 minut. Offline se vypnutí projeví až po připojení —
  serverem vynucené funkce ale odmítne server vždy.
- Vypnutí synchronizace zastaví nové zápisy; export dat rodiči
  a odvolání souhlasu dál fungují. Vypnutí registrace neblokuje
  přihlášení existujících účtů.
