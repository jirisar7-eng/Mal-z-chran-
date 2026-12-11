# Bezpečně se Samem 🚑

Trénink volání tísňových linek pro děti (112 / 155 / 150 / 158).
Dítě si projde celé volání — od vytočení čísla přes popsání situace
až po poslech dispečera — v klidu a bez stresu.

> ⚠️ **Jen trénink.** Aplikace nikam doopravdy nevolá. Když se něco
> stane doopravdy, volej **112**.

Bezpečně se Samem je práce studia Synthesis, součást projektu Táta má právo.

Vývoj probíhá s pomocí umělé inteligence — Muse (Sofie), ChatGPT a Google Gemini; Jiří každou verzi sám kontroluje, zkouší a rozhoduje, co se vydá.

## Funkce

- **23 situací:** nahoře 5 nejčastějších (požár 150, někdo se zranil 155,
  někdo nereaguje 155, ztratil jsem se 158, dopravní nehoda 155), zbytek
  za tlačítkem „Více témat scénářů (18)". U každé funguje i 112.
- **Kdy volat které číslo:** piktogramová mřížka situací podle linek
  150/155/158/112, ťuknutí dlaždici přečte nahlas.
- **Jak mluvit s Linkou bezpečí:** simulovaný rozhovor (116 111).
- **Vytáčení na číselníku** s kontrolou správného čísla.
- **Simulovaný hovor s dispečerem** — skriptované větvení otázek a odpovědí,
  cvičné osobnosti podle linky: Hasič Tom (150), Zdravotnice Lucka (155),
  Policistka Ema (158), Operátor Sam (112).
- **AI dispečer (BYOAI):** rodič může v nastavení zapnout Google Gemini
  (free tier) vlastním klíčem — klíč zůstává jen v tomto zařízení.
  Bez klíče nebo při chybě se hovor tiše vrátí k předpřipravenému
  dispečerovi. Před odesláním do Gemini se z hovoru vyredigují osobní
  údaje (AI Privacy Guard); AI odpovídá jen v rámci protokolu scénáře
  (AI Safety Guard).
- **Hodnocení s hvězdičkami** (1–3), dovednosti a tipy na příště.
- **Odznaky za odvahu** (6 odznaků, per profil) — jen za trénink, bez
  časových limitů a trestů.
- **Krizová karta „Tahák"** — adresa, jméno a věk, přístup do domu,
  zdravotní poznámky (jen s povolením rodiče); tisknutelná na jednu
  stránku A4.
- **Záchranná brzda „Nevím, co říct"** v hovoru — nepočítá se jako chyba.
- **Bezpečnostní kroky** před voláním („Nejdřív bezpečí") a po hovoru.
- **Nastavení pro rodiče:** jméno a adresa dítěte, předčítání otázek
  dispečera (Web Speech API, cs-CZ), denní tip pro rodiče.
- **Kvíz „Nauč se svou adresu"** včetně nácviku „Najdi a řekni".
- **Více dětských profilů** (kluk / holka / dospělý), každý s avatarem,
  adresou a vlastním pokrokem; dospělý režim bez hvězdiček a maskota.
- **Hlasový vstup** — dítě může odpověď říct nahlas místo klikání
  (Chrome/Edge, opt-in, přepis se ukáže k potvrzení).
- **Piktogramy** u odpovědí ano / ne / nevím.
- **Tmavý režim** (včetně úplně černého), vlastní barvy per profil
  s kontrolou kontrastu WCAG 4,5:1, velikost textu.
- **Vlastní situace (pro rodiče):** vytvoření, úprava a smazání
  jednoduchého scénáře, uložené v `localStorage`, hratelné stejně
  jako vestavěné.
- **Stránka „Stáhnout aplikaci pro Android"** — návod na instalaci APK
  a vysvětlení, proč je bezpečná i mimo Google Play.
- **Responzivní rozložení** — telefon na výšku i na šířku, tablet
  i počítač; trénink vždy v jednom centrovaném sloupci, seznamy
  ve 2–3 sloupcích (`src/styles/responsive.css`). Aplikace pro iOS
  nebude — zařízení Apple používají webovou verzi.
- Klidný design bez časového tlaku — vhodný i pro děti s PAS a ADHD:
  předvídatelné rozložení, jedna otázka najednou, max. 3 odpovědi,
  žádné blikání.
- **„✕ Ukončit trénink"** — viditelné tlačítko v číselníku i v hovoru,
  zastaví předčítání a vrátí domů bez uložení nedokončeného testu.
- **Klidný režim** (v nastavení pro rodiče, výchozí zapnutý): žádné
  animace, předčítání jen na přání tlačítkem „Přečíst". Design je
  popsaný v `DESIGN.md`.

## PWA

Tato verze je instalovatelná progresivní webová aplikace (`vite-plugin-pwa`):
manifest `manifest.webmanifest`, service worker `sw.js` (Workbox, precache
celého app shellu — po první návštěvě funguje celá aplikace offline),
ikony 192/512 px + maskable + apple-touch-icon. Aktualizace service
workeru je ruční (`registerType: "prompt"`): banner „Je k dispozici nová
verze. Aktualizovat?" se ukáže jen na domovské obrazovce, nikdy během
tréninku; „Později" ho schová do příští návštěvy.

## Architektura

React 18 + Vite 5 + TypeScript, volitelný backend pro statistiky
a podněty (`backend/`, Node + Express + SQLite — aplikace funguje
i bez něj, jen lokálně). Každá obrazovka a funkce má vlastní malý
soubor (`src/components/`, `src/lib/`), scénáře po jednom
souboru (`src/data/scenarios/<id>.ts`). Stav a pokrok v `localStorage`
(`src/lib/storage.ts`, validace v `src/lib/storageValidator.ts`).
Service worker: Workbox přes `vite-plugin-pwa` (`vite.config.ts`).

```
src/
  main.tsx            vstupní bod
  App.tsx             přepínání obrazovek, stav aplikace, banner aktualizace PWA
  types.ts            typy (scénář, nastavení, pokrok, obrazovky)
  styles.css          základní (mobilní) styly, tokeny, tmavý režim
  styles/responsive.css  breakpointy 600 / 900 / 1200 px + orientace (1.14.0)
  data/scenarios/     scénáře (23), index.ts je spojuje
  data/changelog.ts   APP_VERSION + seznam změn (patička bere verzi odsud)
  lib/storage.ts      localStorage (nastavení, pokrok, adresa)
  lib/storageValidator.ts  kontrola uložených dat při načtení
  lib/scenarioValidator.ts kontrola scénářů při načtení
  lib/ai.ts           volání Gemini (klíč v hlavičce x-goog-api-key)
  lib/privacyGuard.ts redakce osobních údajů před odesláním do Gemini
  lib/aiSafety.ts     validace AI odpovědí proti protokolu scénáře
  lib/personas.ts     cvičné osobnosti dispečera (150/155/158/112)
  lib/profiles.ts     profily dětí, pokrok per profil
  lib/badges.ts       odznaky za odvahu
  lib/theme.ts        tmavý režim a vlastní barvy
  lib/stt.ts          hlasový vstup (Web Speech API)
  lib/tts.ts          předčítání (Web Speech API)
  components/
    ScenarioList.tsx  výběr situace
    Dialer.tsx        číselník a kontrola čísla
    CallScreen.tsx    simulovaný hovor
    ScoreScreen.tsx   hodnocení
    SettingsScreen.tsx nastavení pro rodiče
    AddressQuiz.tsx   kvíz na adresu
    CustomList.tsx / CustomEditor.tsx  vlastní situace rodičů
    DownloadApkScreen.tsx stránka ke stažení APK
    ...
```

Ikony PWA (`public/icons/*.png`) se negenerují do Gitu — jsou binární.
Vygenerují se lokálně příkazem `python3 scripts/gen-icons.py` (PIL).

## Soukromí a datová mapa

| Data | Kam tečou | Kdy |
| --- | --- | --- |
| Pokrok, hvězdičky, odznaky, nastavení, profily, vlastní situace, krizová karta | Jen localStorage v tomto prohlížeči na tomto zařízení | Vždy, nikdy se neodesílají — s výjimkou bodu 9.8 podmínek (ukládání na server jen se souhlasem, zatím neimplementováno) |
| Gemini API klíč rodiče | Jen localStorage, v hlavičce na Google Gemini | Jen když rodič zapne AI dispečera |
| Historie hovoru (otázky a odpovědi dítěte) | Na Google Gemini, **po redakci osobních údajů** (AI Privacy Guard) | Jen když je AI dispečer zapnutý |
| Jméno, telefon a e-mail dítěte | Nikam — do Gemini se neposílají | Nikdy |
| Adresa dítěte z krizové karty | Na Google Gemini, jen když je AI dispečer zapnutý (jinak se rediguje) | Jen když rodič zapne AI dispečera; bez zapnutého AI se nikam neodesílá |
| Hlasový vstup (STT) | Audio může jít přes Web Speech API prohlížeče ke zpracování poskytovatelem prohlížeče | Jen když rodič STT zapne a dítě stiskne mikrofon; žádná nahrávka se neukládá |
| Předčítání (TTS) | Jen Web Speech API v zařízení | Když je předčítání zapnuté |
| Anonymní statistiky (typ události, id situace, verze aplikace) | Na backend (SQLite na serveru), retence nejvýš 2 roky | Jen když jsou statistiky zapnuté v nastavení (výchozí zapnuto); po vypnutí se neodešle nic |
| Podnět rodiče (text, nepovinný kontakt) | Na backend, veřejně až po schválení a bez kontaktu | Jen když ho rodič sám odešle se souhlasem; schválený nejvýš 1 rok, zamítnutý do 30 dnů, kontakt se po vyřízení smaže |

Žádné reklamy, žádná synchronizace s Android aplikací (zatím — sjednocení
jedné platformy se chystá). Backend pro statistiky a podněty je ve složce
`backend/` (Node + Express + SQLite). Podrobně viz `DESIGN.md`, sekce
„Verze 1.10.1" a „Verze 1.15.4", a podmínky užití v aplikaci.

## Požadavky a build

- Node.js 20+, npm.
- `npm install` — instalace závislostí.
- `npm run dev` — vývojový server (http://localhost:5173).
- `npm run build` — kontrola typů (`tsc -b`) + produkční build do `dist/`.
- `npm test` — testy v `tests/*.test.ts` (esbuild bundle + `node --test`).
- `npm run preview` — náhled produkčního buildu.

Testy běží lokálně (`npm test`); CI workflow je připravené v
`.github/workflows/test.yml`, ale GitHub App nemá oprávnění Workflows,
takže ho Jiří musí přidat ručně přes GitHub web — návod je
v `CI-NAVOD.md`. Dokud tam workflow není, **CI neběží** a nic se
o něm netvrdí.

## Limity

- **Žádný reálný test v prohlížeči:** build a testy běží v CI, ale chování
  v reálném prohlížeči (hlasový vstup, instalace PWA, aktualizace service
  workeru) je potřeba ověřit ručně.
- **Odborná revize zdravotnických scénářů čeká:** scénáře plyn,
  bezvědomí, krvácení, popáleniny a úrazy musí před publikací schválit
  kvalifikovaný odborník na první pomoc / tísňové volání.
- Aplikace není náhrada nácviku s dospělým — trénujte společně.

## Postup vydání

1. Změny se pushují na GitHub do repozitáře `jirisar7-eng/Mal-z-chran-`
   (snapshot push přes GitHub API, bez lokálního Git repozitáře; na main
   s kontrolou diffu před pushem — samostatná pracovní větev v tomto
   prostředí technicky nejde).
2. Nasazení na server se řídí interním postupem, který není součástí
   repozitáře. APK se do `dist/` dostane při nasazení (do Gitu
   binární soubor nepatří).
3. Verze se sjednocuje na třech místech najednou: `package.json`,
   `APP_VERSION` v `src/data/changelog.ts` a záznam v `CHANGELOG.md`.
   Patička s verzí se bere z `APP_VERSION`.

## Licence

Projekt je vydaný pod licencí MIT — viz soubor `LICENSE` (copyright 2026 Jiří Šár).
