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
- Klidný design bez časového tlaku — vhodný i pro autistické děti.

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
```
