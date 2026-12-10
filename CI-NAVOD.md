# CI — návod na ruční přidání workflow (1.15.4)

> Workflow `.github/workflows/test.yml` je připravený **jen lokálně**
> v tomto projektu. GitHub App, kterou Sofie používá k pushování,
> nemá oprávnění Workflows, takže push složky `.github/` by selhal
> (403). **CI proto teď neběží** — a nikde se netvrdí, že běží.
> Přidá ho Jiří ručně přes GitHub web, až bude chtít.

## Co workflow dělá

Na každý push a pull request do `main` pustí (Node 22):

1. `npm ci` — instalace závislostí webu/PWA,
2. `npm test` — testy v `tests/*.test.ts`,
3. `npm run build` — kontrola typů (`tsc -b`) + produkční build,
4. `npm ci --prefix backend --omit=dev` a `npm --prefix backend test`
   — testy backendu (statistiky, podněty, retence, záloha).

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
