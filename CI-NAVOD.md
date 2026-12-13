# CI — návod na ruční přidání workflow (aktualizováno 1.18.21)

> Workflow `.github/workflows/test.yml` je připravený **jen lokálně**
> v tomto projektu. GitHub App, kterou Sofie používá k pushování,
> nemá oprávnění Workflows, takže push složky `.github/` by selhal
> (403). **CI proto teď neběží** — a nikde se netvrdí, že běží.
> Přidá ho Jiří ručně přes GitHub web, až bude chtít.

## Co workflow dělá

Na každý push a pull request do `main` pustí (Node **>=22.5 <23**,
backend používá `node:sqlite`):

1. Aplikace: `npm ci`, `node scripts/kontrola-verze.mjs`,
   `npx tsc -b`, `npm test` (testy v `tests/*.test.ts`),
   `npm run build`. Repozitář neobsahuje binární soubory
   (108 mimo repo, viz `REPRODUKOVATELNY-BUILD.md`), proto workflow
   nastavuje `MZ_CI_BEZ_BINAREK=1` — kontrola existence obrázků
   „Najdi nebezpečí" a mp3 písniček se v CI přeskočí s jasnou poznámkou v logu,
   ostatní testy běží celé.
2. Backend (`backend/`): `npm ci --prefix backend`
   a `npm --prefix backend test` (API, účty, ověření e-mailu,
   passkey, RBAC, retence, záloha).

Plain strom v repozitáři není; jeho testy běží lokálně při
každé verzi (parita s PWA stromem).

## Jak ho přidat (GitHub web, asi 3 minuty)

1. Otevři repozitář `jirisar7-eng/Mal-z-chran-` na GitHubu.
2. Nahoře klikni na **Add file → Create new file**.
3. Do pole s názvem souboru napiš přesně:
   `.github/workflows/test.yml`
4. Do editoru vlož celý obsah souboru `.github/workflows/test.yml`
   z tohoto projektu (lokální kopie je zdrojem pravdy).
5. Dole klikni na **Commit changes** (přímo na `main`).
6. Ověření: záložka **Actions** → první běh „Testy a build" musí
   být zelený. Když je červený, otevři log — většinou jde o chybu
   v testu nebo v buildu, ne o workflow samotné.

## Pozor

- Workflow se přidává **jen přes GitHub web** — nikdy pushem
  z tohoto prostředí (skončí 403).
- Když se workflow změní lokálně, musí se stejným způsobem
  přepsat i na GitHubu (editace souboru ve webovém editoru).
- Secrets workflow nepotřebuje žádné.
