# Vizuální testovací matice — Bezpečně se Samem

Příprava pro 1.20.1, produkce se nemění.

## Rozsah

12 obrazovek: Domov, Trénink, Kdy volat, Naučné moduly, První věta, Aktivita s obrázkem, Tahák, Profily, Více, Nastavení–Vzhled, Účet/sync, Nápověda.

Plná matice: 5 viewportů (mobil portrait/landscape, tablet portrait/landscape, desktop) × CZ/SK × 4 vzhledy (světlý, modrý, fialový tmavý, OLED) × 2 velikosti textu × 3 zdroje obrázků (generované/ARASAAC/bez) = **2 880 snímků**; uiScale se střídá 85/100/125 %. Smoke: **72 snímků**.

## Spuštění

Playwright záměrně není v závislostech aplikace. Jednorázově:

```bash
cd ~/workspace/vibecoding/maly-zachranar-pwa
npm i -D playwright
npx playwright install chromium
npm run build
npx vite preview --port 4173
```

V druhém terminálu:

```bash
BASE_URL=http://127.0.0.1:4173/app/ node visual-matrix/run.mjs --smoke
BASE_URL=http://127.0.0.1:4173/app/ node visual-matrix/run.mjs
```

Schválené baseline se ukládají do `visual-matrix/baseline/` jen vědomě:

```bash
BASE_URL=http://127.0.0.1:4173/app/ node visual-matrix/run.mjs --smoke --update-baseline
```

## Kontroly

- screenshot každé kombinace,
- horizontální přetékání,
- dotykové plochy menší než 44 px (dětské cíle navíc ručně/ve specu 56 px),
- kontrast textu WCAG AA 4,5:1, velký text 3:1,
- navigační chyba, když se obrazovka nepodaří otevřít,
- diff proti baseline: baseline se automaticky nepřepisuje; pixelový diff >0,5 % je ke kontrole (porovnání se dělá nad uloženými PNG v CI, např. pixelmatch).

ARASAAC síť je v runneru blokovaná, takže se ověřuje offline fallback na generovaný obrázek a žádný test neposílá data ven.

## Stav přípravy

Konfigurace a runner jsou hotové a syntaxe ověřená. Screenshoty zatím nevznikly, protože v tomto prostředí není Playwright/Chromium a instalace závislosti nebyla součástí zadání. Existující schválené náhledy 1.20.0 jsou v `~/workspace/vibecoding/nasazeni-1.20.0/nahled/` a lze je použít jako první vizuální referenci, ne jako pixelovou baseline pro všechny kombinace.
