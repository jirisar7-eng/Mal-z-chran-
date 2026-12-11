# Malý záchranář — designový polish 1.4.0 (návrh)

Cíl: aby aplikace nevypadala jako generický „AI slop". Inspirace: Khan Academy Kids
(klidná modrá, postava-společník), Duolingo (cesta pokroku), Red Cross pro děti,
Safety Sam / SkillWise maskot Max, Baby Panda (přátelský svět).

Tento dokument je PLÁN. Grafické podklady v `public/` jsou hotové; zapojení do kódu
zatím NEPROVEDENO — až po dokončení AI dispečera (1.3.0), aby se to nebilo do stejných souborů.

## Hotové podklady (vše SVG, plochý styl, paleta modrá #2B6CB0 / #1E4E7E / #E3EEF9, akcent #E9A13B, bez textu v obrázku)

| Soubor | Použití |
| --- | --- |
| `public/mascot.svg` | Sam Záchranář — maskot-průvodce (dispečer se sluchátky, modrá uniforma, mává) |
| `public/illustrations/fire.svg` | Požár v kuchyni — hrnec s plamenem |
| `public/illustrations/injury.svg` | Úraz kamaráda — kolo, kamarád s obvazem na koleni |
| `public/illustrations/unresponsive.svg` | Někdo nereaguje — babička leží, dítě klečí vedle |
| `public/illustrations/lost.svg` | Ztratil jsem se — dítě s mapou a kompasem na křižovatce |
| `public/illustrations/accident.svg` | Dopravní nehoda — auto, kolo, cyklista sedí |
| `public/illustrations/stranger.svg` | Cizí člověk — dveře, cizí postava venku, dítě uvnitř |

Všechny ilustrace: viewBox 240×180, stejná tloušťka čar, stejná paleta, zaoblené tvary.

## Jak se podklady zapojí do kódu (až přijde čas)

1. **Maskot na domovské obrazovce** — vedle nadpisu „Malý záchranář" místo emoji sanitky
   (`<img src="/mascot.svg" alt="Sam Záchranář" width="72" height="72" />`), statický, bez animace.
2. **Maskot v hovoru** — místo emoji v hlavičce dispečera (avatar v `CallScreen`).
3. **Maskot v hodnocení** — vedle hvězdiček na `ScoreScreen`, s povzbuzující větou.
4. **Ilustrace místo emoji v kartách situací** — v `ScenarioList`: každá karta dostane
   malou ilustraci (cca 64×48 px) místo emoji v kruhu. Mapování: Požár → `fire.svg`,
   Úraz kamaráda → `injury.svg`, Někdo nereaguje → `unresponsive.svg`,
   Ztratil jsem se → `lost.svg`, Dopravní nehoda → `accident.svg`,
   Cizí člověk → `stranger.svg`. Vlastní situace od rodičů zůstávají s neutrální
   modrou ikonou (nemají vlastní ilustraci).
5. **Cesta pokroku na domovské obrazovce** — 6 situací jako vizuální cesta (tečky
   spojené čarou, hotová situace = modrá tečka + hvězdičky, aktuální = oranžová),
   po vzoru Duolingo / Khan Academy Kids. Jen vizuální, žádné nové chování:
   pokrok se pořád čte z existujícího `Progress` v localStorage.
6. **Přátelštější nadpisy** — h1 na domově s podtitulem od Sama
   („Ahoj, jsem Sam. Co se stalo?"), jinak texty beze změny.
7. **VitePWA precache** — ilustrace a maskot se automaticky dostanou do precache
   přes `public/`, ověřit, že `npm run build` hlásí víc než 14 položek.

## Co se NESMÍ změnit (PAS/ADHD pravidla — platí dál)

- Žádné animace navíc — maskot ani ilustrace se nehýbou, neblikají, nic se netočí.
  V klidném režimu (výchozí) dál žádné animace vůbec.
- Jedna otázka na obrazovku, maximálně 3 odpovědi.
- Stejné rozložení na každé obrazovce (kroky 1–2–3 vždy nahoře na stejném místě).
- „Ukončit trénink" pořád bez potvrzovacího dialogu, pořád na stejném místě.
- Klidný režim pořád výchozí zapnutý; předčítání jen na přání.
- Žádné časové limity, žádná vyskakovací okna, žádná data neopouštějí zařízení.
- Barvy: jen tokeny z `:root` v `styles.css` (modrá, oranžová akcent jen na
  „Zavolat" a hvězdičky, červená jen na varování a „Ukončit trénink").

## Verze a vydání

- Změny zapojení do kódu = verze **1.4.0** (package.json, `APP_VERSION`,
  `CHANGELOG.md`, `DESIGN.md`).
- Po zapojení: build obou webových projektů, nové snímky z živého webu,
  push na Git, nasazení na `zachranar.tatovacesta.cz`, pak port do Androidu.
