# Bezpečně se Samem — prezentační web

Statický vícestránkový prezentační web projektu ve stejném designu
jako aplikace (tokeny z `maly-zachranar-pwa/src/styles.css`, barvy
linek 112/150/155/158). Každé téma má vlastní stránku, sdílená
navigace a patička na všech stránkách.

Plánovaná struktura na doméně zachranar.tatovacesta.cz:
`/` = tento prezentační web, `/app/` = aplikace (PWA),
`/api/` = backend. Odkazy do aplikace proto vedou na relativní
cestu `/app/`. Nasazení zatím neproběhlo.

## Stránky

- `index.html` — úvod, tři cesty, rozcestník
- `co-to-je.html`, `jak-to-funguje.html` — o aplikaci a průběh tréninku
- `situace.html` + `situace-zdravi.html` (12), `situace-bezpecnost.html` (9),
  `situace-jine.html` (2) — celkem 23 scénářů, výuka, Linka bezpečí
- `ai-dispecer.html` — volný hlasový hovor, pojistky, soukromí AI
- `bezpecnost-a-soukromi.html`, `pro-rodice.html`
- `stahnout.html` + `instalace-apk.html` — web / PWA / APK;
  vývoj APK je dočasně pozastavený, poslední APK 1.18.2
- `o-projektu.html`, `podpora.html`, `kontakt.html`
- `podminky.html` — Podmínky užití (obsah se při přepracování neměnil)
- `styles.css`, `script.js` (mobilní menu + kontaktní formulář),
  `images/` (screenshoty instalace APK)

Aktuální webová verze aplikace: **1.18.8 beta**.
Zdravotnický obsah čeká na odbornou revizi a není prezentován
jako schválený. Žádné klíče ani secrets web neobsahuje.

## Náhled lokálně

```bash
cd maly-zachranar-prezentace
python3 -m http.server 8000
# otevřít http://localhost:8000/ (odkazy /app/ lokálně nevedou do aplikace)
```
