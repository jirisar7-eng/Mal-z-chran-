# Malý záchranář 🚑

Trénink volání tísňových linek pro děti (112 / 155 / 150 / 158).
Dítě si projde celé volání — od vytočení čísla přes popsání situace
až po poslech dispečera — v klidu a bez stresu.

> ⚠️ **Jen trénink.** Aplikace nikam doopravdy nevolá. Když se něco
> stane doopravdy, volej **112**.

## Funkce

- **6 situací:** požár (150), úraz kamaráda (155), někdo nereaguje (155),
  ztratil jsem se (158), dopravní nehoda (155), cizí člověk u dveří (158).
  U každé funguje i 112.
- **Vytáčení na číselníku** s kontrolou správného čísla.
- **Simulovaný hovor s dispečerem** — skriptované větvení otázek a odpovědí.
- **Hodnocení s hvězdičkami** (1–3) a tipy na příště.
- **Nastavení pro rodiče:** jméno a adresa dítěte (použije se v hovorech),
  předčítání otázek dispečera (Web Speech API, cs-CZ).
- **Kvíz „Nauč se svou adresu".**
- **Pokrok** (hvězdičky za situaci) uložený v `localStorage`.
- **Náhodná situace** — náhodný výběr ze všech situací (včetně vlastních).
- **Vlastní situace (pro rodiče):** vytvoření, úprava a smazání jednoduchého
  scénáře (název, popis, číslo 112/150/155/158, závěr, 2–4 otázky se správnou
  a špatnou odpovědí), uložené v `localStorage`, hratelné stejně jako
  vestavěné.
- Klidný design bez časového tlaku — vhodný i pro děti s PAS a ADHD:
  světlý moderní vzhled (teal `#2E7D74`), předvídatelné rozložení,
  jedna otázka najednou, max. 3 odpovědi, žádné blikání.
- **„✕ Ukončit test"** — viditelné tlačítko v číselníku i v hovoru,
  zastaví předčítání a vrátí domů bez uložení nedokončeného testu.
- **Klidný režim** (v nastavení pro rodiče, výchozí zapnutý): žádné
  animace, předčítání jen na přání tlačítkem „Přečíst". Design je
  popsaný v `DESIGN.md`.

## PWA

Tato verze je instalovatelná progresivní webová aplikace (`vite-plugin-pwa`):
manifest `manifest.webmanifest`, service worker `sw.js` (Workbox, precache
celého app shellu — po první návštěvě funguje celá aplikace offline),
ikony 192/512 px + maskable + apple-touch-icon. Pokrok, nastavení i vlastní
situace zůstávají jen v prohlížeči na daném zařízení a nesynchronizují se
s Android aplikací.

## Technologie

TypeScript + React 18 + Vite 5. Žádný backend, žádná data mimo zařízení.
Dispečer je ve verzi 1 skriptovaný; AI dispečer je plánovaný další krok
(backend s klíčem, offline fallback na skriptovaný režim).

## Spuštění

```bash
npm install
npm run dev      # vývojový server (http://localhost:5173)
npm run build    # produkční build do dist/
npm run preview  # náhled produkčního buildu
```

## Struktura

```
src/
  main.tsx            vstupní bod
  App.tsx             přepínání obrazovek, stav aplikace
  types.ts            typy (scénář, nastavení, pokrok, obrazovky)
  data/scenarios.ts   6 scénářů s dialogy dispečera
  lib/storage.ts      localStorage (nastavení, pokrok, adresa)
  lib/tts.ts          předčítání (Web Speech API)
  components/
    ScenarioList.tsx  výběr situace
    Dialer.tsx        číselník a kontrola čísla
    CallScreen.tsx    simulovaný hovor
    ScoreScreen.tsx   hodnocení
    SettingsScreen.tsx nastavení pro rodiče
    AddressQuiz.tsx   kvíz na adresu
    StepsBar.tsx      kroky 1–2–3, vždy nahoře
    CustomList.tsx    seznam vlastních situací
    CustomEditor.tsx  editor vlastní situace
```

Ikony PWA (`public/icons/*.png`) se negenerují do Gitu — jsou binární.
Vygenerují se lokálně příkazem `python3 scripts/gen-icons.py` (PIL).
