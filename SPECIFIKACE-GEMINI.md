# Malý záchranář — detailní funkční specifikace (podle návrhu Gemini)

**Verze dokumentu:** 1.0 — 2026-12-09
**Stav:** specifikace, NE implementace. Kód se podle tohoto dokumentu zatím nemění.
**Výchozí stav (ověřeno čtením kódu 2026-12-09):** web/PWA verze 1.3.0
(`src/data/changelog.ts`, `APP_VERSION = "1.3.0"`), 6 vestavěných scénářů
(`src/data/scenarios.ts`), číselník, textový hovor s předpřipraveným
dispečerem + AI dispečer Gemini (1.3.0, `src/lib/ai.ts`), klidný režim,
kvíz na adresu, vlastní situace od rodičů, nastavení pro rodiče, nápověda,
changelog, hvězdičky a pokrok (localStorage). Android aplikace je na
verzi 1.2.0 ve zdrojácích (build čeká na tablet).
**Původ návrhu:** ucelený návrh funkcí od Gemini, který Jiří poslal
9. 12. 2026 22:23. Tento dokument ho převádí do konkrétního datového
modelu, obrazovek, pravidel a fází — navazuje na existující kód, nevymýšlí
aplikaci od nuly.

---

## 1. Přehled: co aplikace je

### 1.1 Účel

Malý záchranář je **tréninková aplikace pro děti**, která učí celý postup
volání na tísňovou linku: vytočit správné číslo, říct co se stalo, říct
kde se to stalo, a poslouchat dispečera. Všechno je jen simulace — hovor
nikam nevede, nic se doopravdy nevolá.

Podnět: Facebook skupina „Jdeme autistům naproti", příspěvek Mariany
Ryšavé o nácviku volání záchranky u autistického syna. Aplikace vznikla
proto, že **teorie nestačí** — děti, a obzvlášť děti na spektru autismu,
potřebují bezpečný, opakovatelný nácvik nanečisto, dřív než přijde
skutečný stres.

### 1.2 Cílová skupina

- **Děti 6–12 let**, především děti s **PAS (porucha autistického
  spektra) a ADHD**.
- Sekundární uživatel: **rodič** — nastavuje adresu a vlastní situace,
  sleduje pokrok, trénuje s dítětem společně.
- Aplikace **není náhrada skutečného nácviku s dospělým**. Je mostem
  k němu: odbourá strach z neznámého hlasu a natrénuje postup, společný
  trénink s rodičem pak navazuje. Tohle musí stát i v nápovědě a v
  sekci „Pro rodiče" na domovské obrazovce.

### 1.3 Zásady (neporušitelné, platí pro každou novou funkci)

1. **Jen trénink.** Na každé obrazovce hovoru je vidět „Tréninkový
   hovor — nic se doopravdy nevolá". Aplikace nikdy sama nevytočí
   žádné reálné číslo (viz sekce 9).
2. **Klid před výkonem.** Žádné časové limity, žádné odpočty, žádné
   trestání chyb. Chyba = klidná reakce dispečera + tip, ne „špatně".
3. **Předvídatelnost.** Stejné rozložení na každé obrazovce, kroky
   1–2–3 vždy nahoře na stejném místě (`StepsBar`), hlavní tlačítko
   vždy dole. Žádná vyskakovací okna. Žádné náhlé zvuky.
4. **Jedna věc najednou.** Jedna otázka na obrazovku, max. 3 odpovědi.
   Text min. 17 px, tlačítka min. 56 px na výšku, ikona + text.
5. **Klidný režim je výchozí.** Žádné animace, žádné automatické
   předčítání; předčtení si dítě vyžádá tlačítkem „🔊 Přečíst".
6. **Soukromí.** Všechno zůstává na zařízení. Žádná data dětí na
   server, žádná analytika, žádné reklamy (viz sekce 9).
7. **Doslovnost.** Žádná ironie, žádné metafory, žádná dvojznačnost
   v textech pro děti — ani v předpřipravených textech, ani v AI
   promptu.

### 1.4 Současný stav (co už existuje — stav k 2026-12-09)

| Funkce | Stav |
| --- | --- |
| 6 scénářů (požár, úraz, nereaguje, ztratil se, nehoda, cizí člověk) | hotovo, `src/data/scenarios.ts` |
| Číselník (150/155/158, 112 funguje vždy) | hotovo, `Dialer.tsx` |
| Hovor s dispečerem, text + předčítání (TTS cs-CZ) | hotovo, `CallScreen.tsx`, `lib/tts.ts` |
| AI dispečer Gemini (BYOAI, fallback na předpřipravený) | hotovo v 1.3.0, `lib/ai.ts` |
| Hodnocení hvězdičkami (0 chyb = 3, 1 chyba = 2, víc = 1) | hotovo, `ScoreScreen.tsx`, `App.tsx` |
| Kvíz „Nauč se svou adresu" | hotovo, `AddressQuiz.tsx` |
| Nastavení pro rodiče (jméno, adresa, TTS, klidný režim, AI) | hotovo, `SettingsScreen.tsx` |
| Vlastní situace od rodičů (vytvořit/upravit/smazat) | hotovo, `CustomEditor.tsx`, `CustomList.tsx` |
| Nápověda, changelog, patička s verzí | hotovo v 1.2.0 |
| Klidný režim, „✕ Ukončit trénink" bez dialogu | hotovo |
| Maskot Sam + 6 ilustrací situací (SVG, `public/`) | hotové podklady, zatím nezapojené do UI |
| Krizová karta „Tahák" | **chybí — 1.4.0** |
| Záchranná brzda „Nevím, co říct / Bojím se" | **chybí — 1.4.0** |
| Bezpečnostní kroky před/po hovoru | částečně v textech scénářů, **chybí jako vlastní krok — 1.4.0** |
| 4 nové scénáře (popálenina, krvácení, plyn, rodič není doma) | **chybí — 1.4.0** |
| Detailní zpětná vazba pro rodiče (dovednosti) | **chybí — 1.4.0** |
| Hlasový vstup STT | **chybí — 1.5.0** |
| Piktogramy u odpovědí | **chybí — 1.5.0** |
| Více dětských profilů | **chybí — 1.5.0** |
| Serverový AI dispečer (varianta B) | **není, jen volitelně později** |

---

## 2. Datový model

Model rozšiřuje existující typy v `src/types.ts` a `src/lib/storage.ts`.
Nové typy se přidávají, existující se **nemění způsobem, který by
rozbil uložená data** — migrace v `loadSettings`/`loadProgress` doplní
chybějící pole výchozími hodnotami (stejně jako migrace `ai` v 1.3.0).
Klíče v localStorage zůstávají: `mz_settings`, `mz_progress`,
`mz_custom_scenarios`. Nové klíče: `mz_profiles` (1.5.0),
`mz_crisis_card` se neukládá zvlášť — karta se odvozuje z profilu
(viz 2.5).

### 2.1 Scenario (existuje, rozšiřuje se)

Současný tvar (`src/types.ts`): `id, icon, title, description, number,
numberName, steps: DialogueStep[], closing, custom?`. `DialogueStep =
{ question, options: DialogueOption[] }`, `DialogueOption = { text, ok,
reply, tip? }`. Zástupný text `{ADDR}` se nahrazuje adresou
(`fillAddress` v `lib/storage.ts`).

Rozšíření (1.4.0, všechna volitelná, aby staré vlastní situace dál fungovaly):

```ts
interface Scenario {
  // … stávající pole beze změny …
  /** Ilustrace místo emoji: cesta k SVG v public/illustrations/, např. "illustrations/fire.svg". */
  illustration?: string;
  /** Bezpečnostní krok PŘED hovorem, zobrazený před číselníkem (např. "Jdi ven a zavři za sebou dveře."). */
  safetyBefore?: string;
  /** Bezpečnostní krok PO hovoru, zobrazený v závěru (např. "Nech telefon zapnutý, dispečer může volat zpátky."). */
  safetyAfter?: string;
  /** Kategorie pro cestu pokroku a filtr: "pozar" | "zdravi" | "bezpecnost" | "jine". */
  category?: string;
}
```

`icon` (emoji) zůstává jako fallback, dokud nejsou ilustrace zapojené
ve všech místech; po zapojení ilustrací (design polish 1.4.0) je
`illustration` primární a `icon` se používá jen u vlastních situací
rodičů, které ilustraci nemají.

### 2.2 ChildProfile (nový typ, 1.5.0; do té doby je profil = jedno nastavení)

Dnes je v aplikaci jen jedno dítě: `Settings.childName, street,
houseNumber, city` (`src/types.ts`, `DEFAULT_SETTINGS` v
`lib/storage.ts`). Pro 1.4.0 se **nemění datový model profilu**, jen se
přidají pole pro krizovou kartu (2.5). Více profilů přichází až v 1.5.0
a musí být zpětně kompatibilní: stávající `Settings` se při migraci
převede na profil č. 1 („Dítě 1" / jméno z nastavení).

```ts
interface ChildProfile {
  id: string;                    // např. "p1" (1.5.0); do té doby jediné dítě
  name: string;                  // jméno dítěte (z Settings.childName)
  age: number | null;            // věk v letech — volitelné, rodič vyplní, když chce
  street: string;
  houseNumber: string;
  city: string;
  /** Upřesnění místa pro záchranáře, např. "modrý dům za zatáčkou, u lesa". */
  placeNote: string;             // 1.4.0
  /** Přístup do domu: "odemceno" | "zamceno" | "klic" | "branka" + volný popis. */
  access: AccessInfo;            // 1.4.0
  /** Zdravotní poznámky — JEN když rodič výslovně povolí (opt-in, výchozí VYPNUTO). */
  healthNotes: string;           // 1.4.0
  healthNotesAllowed: boolean;   // výchozí false
  /** Jména dospělých v domácnosti (pro krizovou kartu), volitelné. */
  adultsAtHome: string;          // 1.4.0
  /** Kontakt na blízkého (babička, soused) — jen pro krizovou kartu, nikdy do AI. */
  closeContact: string;          // 1.4.0
  /** Který profil je aktivní (1.5.0). */
  active?: boolean;
}

interface AccessInfo {
  state: "odemceno" | "zamceno" | "klic-pod-rohozkou" | "klic-ve-schrance" | "branka" | "jine";
  note: string;                  // např. "pes na zahradě", "kód branky 1234" — jen když rodič vyplní
}
```

**Pravidla pro profil:**
- Všechna pole kromě jména a adresy jsou volitelná. Prázdné pole se na
  krizové kartě prostě nezobrazí — nikdy se tam nevypisuje „nevyplněno".
- `healthNotes` se smí zobrazit **jen** na krizové kartě a **jen**
  když `healthNotesAllowed === true`. Při vypnutí povolení se text
  poznámek smaže (ne jen skryje).
- Profilová data **nikdy** neopouštějí zařízení a **nikdy** se
  neposílají do AI (viz sekce 5 a 9).

### 2.3 Settings (existuje, rozšiřuje se)

Současný tvar: `childName, street, houseNumber, city, tts, calmMode,
ai: AiSettings` (`AiSettings = { provider: "gemini" | "off", apiKey,
enabled, model }`, `lib/ai.ts`).

Rozšíření 1.4.0 (vše volitelné, výchozí hodnoty = dnešní chování):

```ts
interface Settings {
  // … stávající pole beze změny …
  /** Upřesnění místa, přístup do domu, zdravotní poznámky — viz 2.2 (uloženo v Settings do 1.5.0). */
  placeNote: string;             // výchozí ""
  access: AccessInfo;            // výchozí { state: "zamceno", note: "" }
  healthNotes: string;           // výchozí ""
  healthNotesAllowed: boolean;   // výchozí false
  adultsAtHome: string;          // výchozí ""
  closeContact: string;          // výchozí ""
  /** Záchranná brzda zapnutá (výchozí true — tlačítko je vždy v hovoru). */
  rescueButton: boolean;         // výchozí true
}
```

Rozšíření 1.5.0: `activeProfileId: string`, `sttEnabled: boolean`
(výchozí false — hlasový vstup je opt-in), `pictograms: boolean`
(výchozí true — piktogramy u odpovědí, když jsou k dispozici).

### 2.4 Progress (existuje, rozšiřuje se o dovednosti)

Současný tvar: `Progress = Record<scenarioId, { stars: number,
count: number }>`; hvězdy se počítají v `App.tsx` (`handleFinishCall`):
0 chyb = 3, 1 chyba = 2, víc = 1; ukládá se maximum hvězd a počet
pokusů.

Rozšíření 1.4.0 — **dovednosti** (skill tracking, pro detailní zpětnou
vazbu rodičům podle návrhu Gemini). Dovednost se započítá, když dítě
v daném kroku vybere správnou odpověď (`ok: true`) v kroku, který tu
dovednost testuje. Mapování krok → dovednost je součástí dat scénáře
(nové volitelné pole `skill` u `DialogueStep`):

```ts
type SkillId =
  | "uvedl-adresu"      // řekl celou adresu (ulice, číslo, město)
  | "popsal-situaci"    // řekl, co se stalo, konkrétně
  | "overil-dech-vedomi"// zjistil / řekl, jestli člověk dýchá a je při vědomí
  | "nezavesil-prvni"   // došel až do závěru, nepoužil "Ukončit trénink" uprostřed
  | "rekl-jmeno-vek"    // řekl jméno a věk (tam, kde se dispečer ptá)
  | "rekl-pristup"      // řekl, jak se záchranáři dostanou dovnitř
  | "sel-do-bezpeci";   // odešel od nebezpečí / zůstal na bezpečném místě

interface ScenarioProgress {
  stars: number;
  count: number;
  /** Kolikrát dítě danou dovednost v tomto scénáři zvládlo. */
  skills: Partial<Record<SkillId, number>>;
}
```

`nezavesil-prvni` se započítá při dokončení hovoru (došel k závěru),
ne při výběru odpovědi. Ostatní dovednosti se mapují na kroky:
např. u scénáře „Požár" krok 2 (adresa) = `uvedl-adresu`,
krok 4 (jsi v bezpečí) = `sel-do-bezpeci`.

**Zobrazení (ScoreScreen, 1.4.0):** po hovoru se kromě hvězdiček
ukáže seznam „Co se povedlo" (dovednosti zvládnuté v tomto hovoru,
s konkrétní větou, např. „Řekl/a jsi, kde jsi") a „Na čem příště
jemně zapracovat" (dovednosti, které v tomto hovoru nevyšly — bez
slova „špatně", bez známkování). Rodičovský přehled (1.4.0, nová
sekce na domově nebo v nastavení): souhrn za všechny scénáře — co
dítě zvládá jistě (dovednost ≥ 2×) a kde potřebuje další trénink.

### 2.5 CrisisCard — krizová karta „Tahák" (1.4.0)

**Karta se nikde neukládá zvlášť — odvozuje se z profilu/nastavení**
(2.2/2.3) při každém zobrazení. Není to nový datový typ v úložišti,
je to pohled na data, která už existují.

Obsah karty (v tomto pořadí, každá položka jen když je vyplněná):
1. **Kde jsem** — adresa (ulice, číslo, město) + `placeNote`
   (např. „modrý dům za zatáčkou").
2. **Kdo jsem** — jméno dítěte + věk (jen když je vyplněný).
3. **Dospělí doma** — `adultsAtHome` (jen když je vyplněné).
4. **Jak se dostat dovnitř** — `access` (stav + poznámka, např.
   „klíč pod rohožkou, pes na zahradě").
5. **Zdravotní poznámky** — jen když `healthNotesAllowed` a text
   není prázdný.
6. **Kontakt na blízkého** — `closeContact`.
7. **Tísňová čísla** — 155 záchranka, 150 hasiči, 158 policie, 112
   (vždy, i bez vyplněného profilu).

Karta je dostupná **i offline** (je to jen lokální pohled) a **i bez
zahájeného hovoru** — z domovské obrazovky tlačítkem „📋 Můj tahák".
V režimu hovoru je tahák dostupný jako malé tlačítko, které ukáže
kartu **bez ukončení hovoru** (návrat zpět do hovoru na stejný krok).

---

## 3. Moduly a obrazovky

Stávající obrazovky (`src/types.ts`, typ `Screen`): `home, changelog,
help, settings, address, custom, customEditor, dial, call, score`.
Nové obrazovky 1.4.0/1.5.0 se přidávají do typu `Screen` (viz níže).
Navigace zůstává stejná: `App.tsx` drží stav `screen`, `StepsBar`
ukazuje aktivní krok (0 = domov/nastavení/kvíz/vlastní, 1 = číselník,
2 = hovor, 3 = hodnocení).

### 3.1 Domov + cesta pokroku (`ScenarioList.tsx`, rozšiřuje se v 1.4.0)

- Dnes: seznam 6 (+ vlastní) situací jako karty s emoji, hvězdičkami
  a počtem pokusů; tlačítka Náhodná situace, Nastavení, Kvíz na
  adresu, Vlastní situace; patička s verzí, „Co je nového", „Nápověda".
- 1.4.0 — **cesta pokroku** (inspirace Duolingo / Khan Academy Kids):
  situace se zobrazí jako cesta shora dolů (nebo zleva doprava na
  široké obrazovce): každá situace = uzel s ilustrací, názvem a
  hvězdičkami; hotové uzly jsou modré, aktuální je zvýrazněný,
  nedokončené jsou světlé. Dítě vidí, kde je a co zbývá. Pořadí
  situací je pevné (vestavěné v pořadí ze `scenarios.ts`, pak vlastní).
  Cesta je jen vizuální uspořádání — žádná situace není zamčená,
  dítě může hrát kteroukoli v libovolném pořadí.
- 1.4.0 — nové tlačítko **„📋 Můj tahák"** (krizová karta) a
  **„👨‍👩‍👧 Pro rodiče"** (přehled pokroku a dovedností, viz 3.5).
- Maskot Sam (SVG `public/mascot.svg`) na domově: vítá dítě, jedna
  krátká věta („Ahoj! Jsem Sam. Zkusíme si zavolat pomoc?"). Maskot
  je statický obrázek, nemluví sám od sebe v klidném režimu.

### 3.2 Číselník (`Dialer.tsx`, rozšiřuje se v 1.4.0)

- Dnes: číselník s čísly, správně je číslo scénáře nebo 112; špatné
  číslo dostane klidné vysvětlení; tlačítko „📞 Zavolat" (oranžový
  akcent); „✕ Ukončit trénink".
- 1.4.0: před číselníkem se ukáže **bezpečnostní krok**
  (`safetyBefore` ze scénáře, viz 2.1) jako jedna klidná věta s
  ikonou, např. u požáru: „Nejdřív jdi ven a zavři za sebou dveře.
  Pak volej." Dítě krok potvrdí tlačítkem „Jsem v bezpečí, chci
  volat" — teprve pak se ukáže číselník. U scénářů bez
  `safetyBefore` se nic navíc neukazuje.
- Vysvětlení, co se děje po vytočení: krátká věta pod číselníkem:
  „Po vytočení uslyšíš pípnutí a pak se ozve dispečer. Nezavěšuj,
  dokud ti to neřekne."

### 3.3 Hovor (`CallScreen.tsx`, rozšiřuje se v 1.4.0 a 1.5.0)

Detail viz sekce 4. Dnes: chatové bubliny, odpovědi max. 3, bublina
„Dispečer píše…", předčítání, „✕ Ukončit trénink", závěr + tlačítko na
hodnocení. Nově: záchranná brzda (1.4.0), tahák v hovoru (1.4.0),
hlasový vstup STT a piktogramy (1.5.0), maskot dispečera místo emoji
avatara (design polish 1.4.0).

### 3.4 Hodnocení + zpětná vazba (`ScoreScreen.tsx`, rozšiřuje se v 1.4.0)

- Dnes: hvězdičky, tipy k chybám, tlačítka „Zkusit znovu" a „Jiná
  situace".
- 1.4.0: přibude sekce **„Co se povedlo"** (zvládnuté dovednosti,
  viz 2.4) a **„Na čem příště jemně zapracovat"** (dovednosti, které
  nevyšly — formulace bez hodnocení, např. „Příště si zkusíme
  říct celou adresu."). Tipy k jednotlivým chybným odpovědím
  zůstávají.
- Maskot Sam v hodnocení: při 3 hvězdách „Skvělá práce!", jinak
  povzbudivá věta („Zvládl/a jsi to, příště to bude ještě lepší.").

### 3.5 Krizová karta „Tahák" (nová obrazovka, 1.4.0)

- Nový `Screen`: `{ name: "crisisCard"; returnTo?: Screen }`.
- Zobrazení podle 2.5, jedna obrazovka, velké čitelné řádky, každá
  položka s ikonou a popiskem („Kde jsem:", „Jak se dostat dovnitř:").
- Nadpis: „📋 Můj tahák — co říct dispečerovi". Pod nadpisem věta:
  „Tohle si můžeš přečíst i při skutečném volání. Aplikace ale
  nikdy sama nevolá."
- Tlačítko „Zpět" vrací na obrazovku, odkud se karta otevřela
  (domov, nebo hovor na stejný krok — hovor se nepřerušuje).
- Karta je dostupná offline (PWA precache se jí netýká, je to
  lokální pohled, ne soubor).

### 3.6 Kvíz na adresu (`AddressQuiz.tsx`, rozšiřuje se v 1.4.0)

- Dnes: ulice, číslo domu, město.
- 1.4.0: přibude **nácvik „najdi a řekni"** — krátké cvičení jen na
  jednu otázku dispečera bez celého hovoru: „Dýchá?" (ano / ne /
  nevím), „Jak se jmenuješ?" (jméno + věk), „Jak se dostaneme
  dovnitř?" (přístup z karty). Cvičení je volitelné, spustitelné
  z kvízu i z krizové karty.

### 3.7 Nastavení pro rodiče (`SettingsScreen.tsx`, rozšiřuje se)

- Dnes: jméno a adresa dítěte, TTS, klidný režim, AI (Gemini klíč,
  test připojení, smazání klíče, odkaz na nápovědu).
- 1.4.0: přibudou pole pro krizovou kartu — `placeNote`, `access`
  (výběr stavu + poznámka), `adultsAtHome`, `closeContact`,
  `healthNotes` + přepínač `healthNotesAllowed` (výchozí vypnuto,
  s vysvětlením: „Zdravotní poznámky se ukážou jen na taháku
  v tomto telefonu. Nikam se neposílají."). Dále přepínač
  `rescueButton` (výchozí zapnuto).
- 1.5.0: přepínač hlasového vstupu STT (výchozí vypnuto, vyžaduje
  povolení mikrofonu), správa profilů (přidat/přejmenovat/smazat
  dítě), přepínač piktogramů.
- Nastavení zůstává bez hesla — ochrana je v tom, že je to
  „nastavení pro rodiče" na rodinném zařízení, ne v zámku.
  Smazání všech dat: tlačítko „Smazat všechna data aplikace"
  (nastavení + pokrok + vlastní situace + profily) s jednoduchým
  potvrzením textem (ne vyskakovacím oknem — potvrzení je druhá
  obrazovka „Opravdu smazat? Ano / Ne", podle pravidla „žádná
  vyskakovací okna").

### 3.8 Vlastní situace (`CustomList.tsx`, `CustomEditor.tsx`, rozšiřuje se v 1.4.0)

- Dnes: vytvoření, úprava, smazání scénáře (název, popis, číslo
  112/150/155/158, závěr, 2–4 otázky po 2–3 odpovědích).
- 1.4.0: v editoru přibudou volitelná pole `safetyBefore`,
  `safetyAfter` a výběr `category`. Vlastní situace se zobrazí na
  cestě pokroku až za vestavěnými.
- Příklad vlastních situací z návrhu Gemini, které rodič může zadat:
  „maminka leží na zemi a nemluví", „tatínek není doma",
  „praskla trubka / bouchl kotel".

### 3.9 Nápověda (`HelpScreen.tsx`, rozšiřuje se v 1.4.0)

- Dnes: co je aplikace, jak hrát, tísňová čísla, 6 situací, kvíz,
  nastavení, Ukončit trénink, instalace PWA/offline, soukromí, AI
  dispečer + návod na Gemini API.
- 1.4.0: přibude kapitola **„Krizová karta Tahák"** (co je, jak ji
  vyplnit, že funguje i offline), kapitola **„Záchranná brzda"**
  (co dělat, když dítě zamrzne), kapitola **„Bezpečnostní kroky"**
  (před/po hovoru) a věta „Aplikace není náhrada nácviku
  s dospělým — trénujte společně." Počet situací se aktualizuje
  na 10.

### 3.10 Changelog (`ChangelogScreen.tsx`, `src/data/changelog.ts`)

- Nové verze se zapisují stejně jako dosud: záznam v
  `CHANGELOG.md` i v `src/data/changelog.ts` (`APP_VERSION`),
  `package.json` se zvedne. Verze: 1.4.0 (krizová karta,
  záchranná brzda, bezpečnostní kroky, 4 scénáře, dovednosti,
  design polish), 1.5.0 (STT, piktogramy, profily).

### 3.11 AI nastavení (součást `SettingsScreen.tsx`, existuje v 1.3.0)

- Gemini, klíč (password pole), test připojení, smazání klíče,
  odkaz na nápovědu. Detail viz sekce 5. V 1.5.0 přibude volba
  hlasu dispečera (rychlost předčítání) — jen když to TTS
  v prohlížeči dovolí.

---

## 4. Hovor s dispečerem — detail

### 4.1 Průběh hovoru (kroky)

Kroky jsou stejné jako dnes (StepsBar 1–2–3):
1. **Vytoč číslo** (`Dialer.tsx`) — viz 3.2, včetně
   bezpečnostního kroku před voláním.
2. **Popiš situaci** (`CallScreen.tsx`) — 4 kroky dialogu podle
   scénáře; každý krok = jedna otázka dispečera + max. 3 odpovědi.
3. **Hodnocení** (`ScoreScreen.tsx`) — hvězdičky + dovednosti
   (viz 2.4 a 3.4).

### 4.2 Protokol operátora (co se dispečer ptá)

Dispečer (předpřipravený i AI) se ptá v tomto pořadí, podle reálného
protokolu operátora — každý scénář má 4 kroky, které protokol
pokrývají:

1. **Co se stalo?** — dítě popíše situaci konkrétně.
2. **Kde se to stalo?** — adresa nebo popis místa.
3. **Jak je na tom člověk?** — je při vědomí? Dýchá? Krvácí?
   (podle scénáře; u požáru/ztráty se místo toho ptá na lidi
   v domě / na místě).
4. **Kdo volá a jak se dostaneme dovnitř?** — jméno a věk dítěte,
   přístup do domu, jestli je dítě samo.

U vlastních situací rodičů protokol hlídá editor: při vytváření
vlastní situace se rodiči ukáže nápověda „Dispečer se ptá: co se
stalo — kde — jak je na tom člověk — kdo volá", ať otázky
pokrývají protokol.

### 4.3 Záchranná brzda „Nevím, co říct / Bojím se" (1.4.0)

- V hovoru je **vždy** viditelné tlačítko **„😟 Nevím, co říct"**
  (vedle odpovědí, ne místo nich; v klidném režimu stejné místo).
  Tlačítko je zapnuté, dokud ho rodič nevypne v nastavení
  (`rescueButton`, výchozí zapnuto).
- Po stisknutí se **nepřeruší hovor ani se neukončí test** —
  ukáže se klidná karta (součást stejné obrazovky, ne vyskakovací
  okno):
  1. Jednoduchá věta k přečtení nebo odkliknutí: „Můžeš říct:
     ‚Nevím, co se stalo, ale potřebuju pomoc.' Dispečer ti
     pomůže." Dítě může větu odkliknout jako svou odpověď.
  2. Krátké dechové uklidnění: „Zastav se. Nadechni se.
     Nemusíš to zvládnout dokonale. Stačí zvednout telefon
     a říct, co vidíš." (text, žádná animace dechu — v klidném
     režimu by animace rušila).
  3. Tlačítko „Zpátky k hovoru" — vrátí na stejnou otázku.
- Použití záchranné brzdy se **nepočítá jako chyba** a neubírá
  hvězdičku. Dovednost za daný krok se započítá, jen když dítě
  pak vybere správnou odpověď samo.
- Varianta „Bojím se": stejná karta; u scénářů, kde je odpověď
  „Bojím se." už dnes správná (`ok: true`), zůstává to tak.

### 4.4 Pravidlo „Nezavěšuj první"

- V hovoru je pod chatem trvale malá věta: „Nezavěšuj první —
  čekej, až dispečer řekne, že můžeš." (Dnes je to jen v závěru
  scénářů; od 1.4.0 je to trvalé pravidlo viditelné po celý hovor.)
- Tlačítko na konci hovoru se jmenuje „Ukončit hovor a zobrazit
  hodnocení" až ve chvíli, kdy dispečer řekl závěr — dřív se
  hovor ukončuje jen „✕ Ukončit trénink" (bez uložení pokroku).
- Dovednost `nezavesil-prvni` (2.4) se započítá při dokončení
  hovoru až do závěru.

### 4.5 Bezpečnostní kroky před hovorem a po hovoru (1.4.0)

**Před voláním („Nejdřív bezpečí")** — zobrazí se před číselníkem
(viz 3.2), podle `safetyBefore` scénáře:
- Požár / kouř: „Jdi ven a zavři za sebou dveře. Nechoď zpátky
  dovnitř."
- Plyn: „Otevři okno, jdi ven a nic nezapínej ani nevypínej."
- Voda / kotel: „Nechoď do vody a nedotýkej se rozbitých
  spotřebičů ani kabelů."
- Zdravotní situace: „Zůstaň u člověka, ale nic mu nedávej
  jíst ani pít."

**Po hovoru** — v závěru hovoru (`closing` + `safetyAfter`):
- „Nech telefon u sebe a zapnutý — dispečer může volat zpátky."
- „Když je to bezpečné, odemkni dveře nebo branku a rozsvít
  světlo, ať tě záchranáři najdou."
- „Neboj se uniforem ani sirén — přijeli ti pomoct."
- Dítě **nikdy** nemá dělat nic, co by ho ohrozilo — věta
  „Jen když je to bezpečné" je součástí každého pokynu po hovoru.

### 4.6 Režimy hovoru

- **Textový (dnes, zůstává výchozí):** dítě kliká odpovědi.
- **Piktogramový (1.5.0):** viz sekce 7.
- **Hlasový (1.5.0):** viz sekce 6. Hlasový vstup nikdy
  nenahrazuje textové odpovědi — vždy je vedle nich.

---

## 5. AI operátor

Stav: implementováno v 1.3.0 (`src/lib/ai.ts`). Tato sekce je
**specifikace toho, co už je**, plus pravidla, která platí i pro
další verze.

### 5.1 Poskytovatel a BYOAI

- Poskytovatel: **Google Gemini, free tier**. Model
  `gemini-2.5-flash`, náhradní `gemini-2.0-flash` při 404.
- Endpoint: `generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`.
- **BYOAI:** klíč zadává rodič v Nastavení pro rodiče. Klíč je
  jen lokálně (localStorage, součást `Settings.ai`), posílá se
  pouze přímo na Google API. Žádný klíč není v kódu ani v Gitu.
- Výchozí stav: AI **vypnuté** (`enabled: false`, prázdný klíč).
  Bez klíče aplikace funguje s předpřipraveným dispečerem.
- Test připojení: jeden minimální dotaz, vrátí true/false, nikdy
  nevyhodí výjimku. Smazání klíče: jedno tlačítko v nastavení.
- Free tier limity (k 2026-06, ověřeno vyhledáváním 2026-12-09):
  Gemini Flash cca 15 dotazů/min, 1 500 dotazů/den. Limity se
  mění — v nápovědě stojí, že se mají brát jako orientační.
  Při 429 se hovor tiše vrátí k předpřipravenému dispečerovi.
- Varianta B (klíč na serverovém backendu) se **neimplementuje** teď.
  Je to jen volitelná možnost do budoucna (viz sekce 10); kdyby
  se aktivovala, klíč by nikdy nebyl v aplikaci a rodič by ho
  spravoval na serveru.

### 5.2 Systémový prompt — přesné znění (z `src/lib/ai.ts`, `buildSystemPrompt`)

System prompt se skládá ze dvou částí: pevné instrukce + popis
aktuální situace. `{scenario}` se nahradí textem
`"{title} — {description} (správné číslo: {number} {numberName};
112 funguje vždy)"`.

**Pevné znění (neměnit bez důvodu, je ověřené v 1.3.0):**

> „Jsi klidný a laskavý cvičný dispečer tísňové linky pro dítě
> 6–12 let. Mluv česky, krátkými jednoduchými větami, max. 2 věty
> na odpověď. Situace: {scenario}. Nikdy neříkej, že voláš
> doopravdy. Neptej se na jméno, adresu ani nic osobního. Když
> dítě neví, uklidni ho a naveď ho. Když dítě řekne, že si jen
> hraje, klidně mu řekni, že trénink je hra a může pokračovat."

**Pravidla promptu:**
- Česky, krátké jednoduché věty, max. 2 věty na odpověď.
- Žádná ironie, žádné metafory, žádné dvojznačné narážky.
- Nikdy netvrdit, že volání je skutečné.
- Nikdy se neptat na jméno, adresu ani nic osobního.
- Když dítě neví, uklidnit a navést (ne opravovat).
- Generování: `temperature 0.7`, `maxOutputTokens 120`, timeout
  10 s (`lib/ai.ts`, `askGemini`).

### 5.3 Co se do AI posílá a co nikdy

- **Posílá se:** system prompt (5.2) + historie **tohoto jednoho**
  hovoru: texty dispečera a odpovědi dítěte v tomto hovoru
  (`historyRef` v `CallScreen.tsx`, typ `ChatMessage`).
- **Nikdy se neposílá:** jméno dítěte, adresa, věk, zdravotní
  poznámky, přístup do domu, kontakt na blízkého, API klíč jinam
  než na Google API, ani nic z krizové karty. Adresa se v hovoru
  zobrazuje jen jako předpřipravená odpověď (`{ADDR}`) — do
  historie pro AI se dostane jen tehdy, když ji dítě samo vybere
  jako odpověď; to je přijatelné, protože jde o text hovoru,
  ne o osobní údaje z profilu. (Poznámka pro budoucí review:
  zvážit nahrazení adresy v AI historii zástupným textem
  „[adresa]" — zatím není implementováno, je to otevřený bod.)
- Historie se po skončení hovoru zahazuje (je jen v `useRef`,
  neukládá se).

### 5.4 Fallback a chyby

- Při jakékoli chybě (síť, timeout 10 s, 429 limit, neplatný klíč,
  prázdná odpověď) se hovor **tiše** vrátí k předpřipravenému
  textu (`option.reply`) — dítě nic nepozná, žádná chybová
  hláška, žádný červený text.
- Zastaralé asynchronní odpovědi se zahazují (pořadové číslo
  odpovědi `callSeqRef` v `CallScreen.tsx`).
- Úvodní otázky kroků a závěr hovoru zůstávají **vždy
  předpřipravené** — AI generuje jen reakce na odpovědi dítěte.
  Struktura hovoru a hodnocení tak nikdy nezávisí na AI.

---

## 6. Hlas: TTS a STT

### 6.1 TTS — předčítání (existuje, `lib/tts.ts`)

- Web Speech API, `speechSynthesis`, jazyk `cs-CZ`, rychlost
  `0.9` (klidné tempo). Když prohlížeč řeč nepodporuje, nedělá
  nic (tichý fallback).
- V klidném režimu (výchozí) **žádné automatické předčítání** —
  u každé bubliny dispečera je tlačítko „🔊 Přečíst".
  Vypnutý klidný režim + zapnuté TTS = automatické předčítání
  otázek i reakcí.
- `stopSpeaking()` se volá při „Ukončit trénink", při návratu domů
  a při dokončení hovoru — řeč nikdy neběží přes obrazovku.
- 1.5.0 (volitelné): nastavení rychlosti předčítání v nastavení
  pro rodiče (0.8 / 0.9 / 1.0) — jen když to prohlížeč dovolí;
  výchozí 0.9.

### 6.2 STT — hlasový vstup (1.5.0, nová funkce)

- Web Speech API, `SpeechRecognition` / `webkitSpeechRecognition`,
  jazyk `cs-CZ`, průběžné výsledky vypnuté (jen konečný přepis).
- **Opt-in:** výchozí vypnuto; rodič zapne v nastavení přepínač
  „Hlasové odpovídání" a prohlížeč si vyžádá povolení mikrofonu.
  Bez povolení mikrofonu se funkce nezapne a nic se nehlásí
  jako chyba — jen se ukáže věta „Mikrofon není povolený,
  můžeš odpovídat klikáním."
- **Vždy jen doplněk:** vedle textových odpovědí je tlačítko
  „🎤 Říct odpověď". Dítě mluví, přepis se ukáže jako text
  k potvrzení („Řekl/a jsi: … — Je to tak? Ano / Zkusit znovu").
  Teprve potvrzený přepis se odešle jako odpověď.
- **Vyhodnocení:** přepis se porovná s texty odpovědí daného
  kroku (jednoduché porovnání klíčových slov, bez AI — např.
  „hoří" → odpověď „Hoří nám v kuchyni."). Když se přepis
  neshoduje s žádnou odpovědí, dispečer klidně odpoví: „Nerozuměl
  jsem ti, zkus to říct jinak, nebo klikni na odpověď." —
  **není to chyba**, neubírá hvězdičku.
- **Latence a spolehlivost:** AI (když je zapnutá) nesmí dítěti
  skákat do řeči — odpověď se generuje až po potvrzeném přepisu.
  STT běží jen během hovoru; po skončení hovoru se rozpoznávání
  zastaví.
- **Žádné ukládání nahrávek.** Přepis se nikam neukládá,
  neposílá se na server, neukládá se do localStorage. Po
  potvrzení se zahodí. Mikrofon se zapíná jen na stisknutí
  tlačítka, nikdy sám od sebe.
- **Podpora v prohlížečích:** STT v češtině funguje v Chrome /
  Edge (Android i desktop); v Safari/Firefox nemusí být
  k dispozici — tehdy se tlačítko mikrofonu vůbec neukáže
  (detekce `SpeechRecognition` v `window`), aplikace dál
  funguje textově.
- **Android aplikace:** STT se řeší až po webu; nativní
  `SpeechRecognizer` je samostatný úkol, ne součást 1.5.0 webu.

---

## 7. Piktogramy (1.5.0)

- U otázek operátora, kde je odpověď ano / ne / nevím, se vedle
  textu odpovědi ukáže jednoduchý piktogram (SVG, stejný styl
  jako ilustrace situací): např. „Dýchá?" → ✅ ano / ❌ ne /
  ❓ nevím; „Jsi v bezpečí?" → ✅ / ❌.
- Piktogramy jsou **doplněk k textu, ne náhrada** — text
  odpovědi je vždy vidět. Dítě, které čte pomalu, se chytne
  obrázku; dítě, které čte, čte text.
- Mapování na existující odpovědi: piktogram se přiřadí
  k `DialogueOption` novým volitelným polem `pictogram:
  "ano" | "ne" | "nevim" | "bezpecí" | "nebezpecí" | "telefon"`.
  U starších scénářů bez pole se piktogram odvodí z textu
  (např. text začínající „Ano" → „ano", „Nevím" → „nevim",
  „Ne" → „ne"); když se odvodit nedá, ukáže se jen text.
- Přepínač v nastavení: „Piktogramy u odpovědí" (výchozí
  zapnuto). Vypnutí = jen text, jako dnes.
- Piktogramy se kreslí jako SVG (stejný plochý styl, modrá
  paleta), ne jako emoji — emoji se v různých telefonech
  vykreslují různě a u dětí s PAS je předvídatelnost vzhledu
  důležitá.

---

## 8. Nové scénáře (1.4.0)

Čtyři nové vestavěné scénáře podle návrhu Gemini. Každý má 4 kroky
dialogu (stejná struktura jako stávajících 6), `safetyBefore` a
`safetyAfter` (viz 2.1) a ilustraci (SVG v `public/illustrations/`).
Celkem bude vestavěných scénářů **10**.

### 8.1 Popálenina — 155 záchranka

- **Popis:** „Brátka se opařil horkou vodou z konvice."
- **Číslo:** 155 (záchranka). **Kategorie:** zdraví.
- **safetyBefore:** „Nesahej na horkou vodu ani na konvici.
  Jdi kousek dál a pak volej."
- **safetyAfter:** „Nech telefon u sebe a zapnutý. Na popáleninu
  nic nedávej, jen ji chlaď studenou vodou, když ti to dispečer
  řekne."
- **Kroky:**
  1. „Dobrý den, tísňová linka 155, záchranka. Co se stalo?"
     — správně: „Bráška se opařil horkou vodou z konvice."
     (špatně: „Bráška je nemocný." / „Nevím.")
  2. „Kde jste? Řekni mi adresu." — správně: `{ADDR}`.
     (špatně: „Doma." / „Nevím, kde bydlím.")
  3. „Kde ho to pálí? Je to na ruce, nebo jinde?" — správně:
     „Na ruce." / „Na noze." (špatně: „Nevím." — dispečer
     navede: „Podívej se, kde má červenou kůži.")
  4. „Chlaď mu to studenou vodou a zůstaň u něj. Zvládneš to?"
     — správně: „Ano, chladím mu to." / „Bojím se."
- **Závěr:** „Sanitka už jede. Chlaď popáleninu studenou vodou,
  nic na ni nedávej a nech telefon zapnutý. Zavolal/a jsi moc dobře."

### 8.2 Silné krvácení — 155 záchranka

- **Popis:** „Kamarád se řízl a teče mu hodně krve."
- **Číslo:** 155 (záchranka). **Kategorie:** zdraví.
- **safetyBefore:** „Nesahej do rány. Přitlač na ni čistý
  kapesník nebo ručník."
- **safetyAfter:** „Nepouštěj kapesník z rány a nech telefon
  zapnutý. Dispečer může volat zpátky."
- **Kroky:**
  1. „Dobrý den, tísňová linka 155, záchranka. Co se stalo?"
     — správně: „Kamarád se řízl a teče mu hodně krve."
  2. „Kde jste? Řekni mi adresu nebo místo." — správně:
     `{ADDR}` / „Na hřišti u školy." (špatně: „Nevím, kde jsme.")
  3. „Přitlač mu na ránu kapesník a drž ho tam. Teče krev
     pořád hodně?" — správně: „Ano, pořád hodně." / „Už míň."
     (špatně: „Nevím." — dispečer navede, jak to poznat.)
  4. „Je kamarád při vědomí? Mluví s tebou?" — správně:
     „Ano, mluví." / „Ne, nereaguje."
- **Závěr:** „Sanitka už jede. Drž kapesník na ráně, mluv na
  kamaráda a nech telefon zapnutý. Pomohl/a jsi mu moc dobře."
- **Poznámka:** scénář se liší od „Úraz kamaráda" tím, že je
  o silném krvácení a tlaku na ránu; při implementaci zkontrolovat,
  aby se texty nepřekrývaly slovo od slova.

### 8.3 Zápach plynu — 150 hasiči

- **Popis:** „V kuchyni je cítit plyn."
- **Číslo:** 150 (hasiči). **Kategorie:** požár.
- **safetyBefore:** „Otevři okno, jdi ven a nic nezapínej
  ani nevypínej — ani světlo. Pak volej zvenku."
- **safetyAfter:** „Zůstaň venku a nechoď dovnitř, dokud
  hasiči neřeknou, že je to bezpečné. Nech telefon zapnutý."
- **Kroky:**
  1. „Dobrý den, tísňová linka 150, hasiči. Co se stalo?"
     — správně: „V kuchyni je cítit plyn."
  2. „Kde to je? Řekni mi adresu." — správně: `{ADDR}`.
  3. „Jsi venku? Nezůstávej uvnitř." — správně: „Ano, jsem
     venku." / „Jdu ven." (špatně: „Ne, jsem v kuchyni." —
     dispečer: „Jdi hned ven a zavři za sebou dveře.")
  4. „Je v domě ještě někdo?" — správně: „Ne, všichni jsou
     venku." / „Ano, mamka je uvnitř." (dispečer: „Zavolej na
     ni zvenku, ale nechoď dovnitř.")
- **Závěr:** „Hasiči už jedou. Zůstaň venku, nechoď dovnitř
  a nech telefon zapnutý. Zavolal/a jsi moc dobře."

### 8.4 Rodič není doma — 112

- **Popis:** „Jsem doma sám/sama, něco se rozbilo a nevím
  si rady."
- **Číslo:** 112 (funguje vždy; rodič může v popisu upřesnit,
  že podle situace je to 155/150/158). **Kategorie:** jiné.
- **safetyBefore:** „Zůstaň, kde jsi. Nesahej na rozbité věci
  ani na vodu, když teče."
- **safetyAfter:** „Nech telefon u sebe. Když ti dispečer
  řekne, zavolej mamce nebo taťkovi."
- **Kroky:**
  1. „Dobrý den, tísňová linka 112. Co se stalo?" — správně:
     „Jsem doma sám/sama a praskla trubka, teče voda."
  2. „Kde bydlíš? Řekni mi adresu." — správně: `{ADDR}`.
  3. „Teče voda hodně? Je někde elektřina ve vodě?" —
     správně: „Ano, teče hodně." / „Nevím." (dispečer navede:
     „Nechoď do vody a nedotýkej se zásuvek.")
  4. „Máš telefon na mamku nebo taťku?" — správně: „Ano."
     / „Ne, nevím číslo." (dispečer: „To nevadí, já jim
     zavolám. Zůstaň u telefonu.")
- **Závěr:** „Pomoc už jede. Zůstaň, kde jsi, nechoď do vody
  a nech telefon zapnutý. Zavolal/a jsi moc dobře."
- **Poznámka:** tenhle scénář je záměrně „měkký" — učí dítě,
  že volat může i když neví, jestli je to „dost vážné".
  Dispečer dítě nikdy nekáral, že volalo zbytečně.

---

## 9. Bezpečnost a soukromí

### 9.1 Data zůstávají na zařízení

- Web/PWA: vše v `localStorage` (`mz_settings`, `mz_progress`,
  `mz_custom_scenarios`, od 1.5.0 `mz_profiles`). Android:
  `SharedPreferences` (stejná logika). Žádný server, žádná
  synchronizace mezi webem a Androidem, žádná analytika,
  žádné reklamy, žádné trackery.
- Jediná síťová komunikace aplikace: (a) stažení samotné
  aplikace (statické soubory z `zachranar.tatovacesta.cz`),
  (b) volání Gemini API — jen když rodič zapne AI a vyplní
  klíč — a jen s textem hovoru (viz 5.3).
- Smazání dat: v nastavení „Smazat všechna data aplikace"
  (viz 3.7). Smazání je okamžité a nevratné; po smazání se
  aplikace chová jako po první instalaci.

### 9.2 Osobní údaje dětí

- Jméno, adresa, věk, zdravotní poznámky, přístup do domu,
  kontakt na blízkého: **nikdy** se neposílají do AI, **nikdy**
  do logů, **nikdy** na server, **nikdy** do Gitu ani do Notionu.
- Zdravotní poznámky: jen opt-in (`healthNotesAllowed`,
  výchozí false), jen na krizové kartě v tomto telefonu.
  Při vypnutí povolení se text smaže.
- Přepisy tréninkových hovorů se **neukládají** — historie
  hovoru je jen v paměti (`useRef`) a po skončení hovoru
  zmizí. (Rodičovský přehled ukládá jen počty dovedností,
  ne texty hovorů.)
- STT: žádné ukládání nahrávek ani přepisů (viz 6.2).
- API klíč Gemini: jen v localStorage, v nastavení jako
  password pole, nikdy jako prostý text v DOM, nikdy v Gitu.
  Rodič ho může kdykoli smazat.
- Ve free tieru Gemini může Google použít odeslané texty
  ke zlepšování služeb (podmínky Google AI Studio) — proto
  se do AI nikdy neposílají osobní údaje (viz 5.3) a v
  nápovědě to stojí napsané.

### 9.3 Oddělení TRÉNINK vs. SKUTEČNÉ VOLÁNÍ

- Aplikace **nikdy sama nevytočí žádné reálné číslo**.
  Neexistuje tlačítko „Zavolat doopravdy", žádný `tel:` odkaz
  na 112/150/155/158 v dětské části aplikace.
- Na každé obrazovce hovoru je vidět „Tréninkový hovor — nic
  se doopravdy nevolá" (dnes v `CallScreen.tsx`, `state`).
  V číselníku je věta „Tohle je jen trénink, nic se doopravdy
  nevolá."
- Krizová karta (3.5) obsahuje tísňová čísla jako **text
  k přečtení**, ne jako klikací odkazy na volání — dítě si
  číslo přečte a vytočí ho na telefonu samo, když je to
  skutečně potřeba, ideálně s dospělým. (Otevřený bod pro
  budoucí rozhodnutí Jiřího: jestli karta má mít klikací
  `tel:` odkaz pro rodiče — zatím NE, dokud Jiří nerozhodne
  jinak.)
- Vizuální odlišení: trénink má modrou paletu a nápis
  „TRÉNINK"; skutečné volání v aplikaci neexistuje, takže
  není co splést.

### 9.4 Aplikace není náhrada nácviku s dospělým

- V nápovědě a v sekci „Pro rodiče" stojí: aplikace odbourá
  strach a natrénuje postup, ale u dětí (zvlášť mladších nebo
  s PAS) funguje nejlépe jako most ke společnému tréninku
  s rodičem.
- Rodičovský přehled (3.5/2.4) je dělaný pro **společné**
  povídání po tréninku, ne pro známkování.

### 9.5 Bezpečnostní review před každou verzí

- Před pushnutím verze na Git: zkontrolovat, že v kódu není
  žádný klíč, žádné osobní údaje, žádná adresa ani jméno
  z testování.
- Před nasazením: build musí projít (`tsc` + `vite build`),
  PWA precache musí obsahovat všechny nové soubory
  (ilustrace, maskot).
- Nové texty pro děti čte rodič (Jiří) před vydáním — texty
  o nebezpečí (oheň, plyn, krev) musí být klidné, ne děsivé.

---

## 10. Fáze implementace

### 10.1 Verze 1.4.0 — beta s Gemini návrhem (po 1.3.0)

- Krizová karta „Tahák" (2.5, 3.5) + pole v nastavení (2.3).
- Záchranná brzda „Nevím, co říct / Bojím se" v hovoru (4.3).
- Bezpečnostní kroky před/po hovoru (4.5, 3.2) + pole
  `safetyBefore`/`safetyAfter` u scénářů (2.1).
- 4 nové scénáře (sekce 8) + ilustrace k nim.
- Detailní zpětná vazba pro rodiče — dovednosti (2.4, 3.4)
  + rodičovský přehled.
- Pravidlo „Nezavěšuj první" trvale viditelné v hovoru (4.4).
- Nácvik „najdi a řekni" v kvízu (3.6).
- Design polish: maskot Sam + ilustrace místo emoji + cesta
  pokroku na domově (podklady hotové, `public/mascot.svg`,
  `public/illustrations/`, plán v `DESIGN-POLISH-1.4.0.md`).
- Nápověda: nové kapitoly (tahák, záchranná brzda,
  bezpečnostní kroky), počet situací 6 → 10.
- Verze 1.4.0 v `package.json`, `changelog.ts`, `CHANGELOG.md`,
  oba webové projekty (PWA + původní web), buildy, testy
  v prohlížeči. Android port 1.4.0 až po webu.

### 10.2 Verze 1.5.0 — hlas a profily (po betě)

- Hlasový vstup STT (6.2) — opt-in, jen Chrome/Edge, fallback
  na klikací odpovědi, žádné ukládání nahrávek.
- Piktogramy u odpovědí (sekce 7).
- Více dětských profilů (2.2) — migrace stávajícího nastavení
  na profil č. 1, přepínání profilů, pokrok a karta se
  přepočítávají podle aktivního profilu.
- Nastavení rychlosti TTS (6.1).
- Android port 1.5.0 až po webu.

### 10.3 Později (není součástí bety)

- Serverový AI dispečer — varianta B (klíč na serverovém backendu).
  Jen když se aktivuje: rodič by klíč nespravoval v aplikaci,
  ale na serveru; aplikace by volala vlastní backend místo
  Google API. Vyžaduje rozhodnutí Jiřího a bezpečnostní
  review (klíč na serveru, logy, limity). Do té doby se
  o variantě B v aplikaci nic nepíše, kromě věty v nápovědě,
  že „klíč je jen v telefonu rodiče".
- Rozšíření knihovny scénářů podle zpětné vazby z testování
  ve skupině „Jdeme autistům naproti".
- Případný `tel:` odkaz na krizové kartě pro rodiče — jen po
  výslovném rozhodnutí Jiřího (viz 9.3).

---

## 11. Testovací checklist pro betu

### 11.1 Web (PWA + původní web)

- [ ] Build projde: `tsc` + `vite build` v obou projektech.
- [ ] PWA precache obsahuje všechny nové soubory (maskot,
      ilustrace, nové SVG piktogramy) — zkontrolovat výpis buildu.
- [ ] Domov: cesta pokroku ukazuje 10 situací, hvězdičky a
      počty pokusů sedí s uloženým pokrokem.
- [ ] Číselník: správné číslo i 112 projdou, špatné číslo
      dostane klidné vysvětlení; bezpečnostní krok se ukáže
      před číselníkem jen u scénářů, které ho mají.
- [ ] Hovor: 4 kroky, max. 3 odpovědi, záchranná brzda
      funguje a neubírá hvězdičku, tahák se otevře bez
      přerušení hovoru, „Nezavěšuj první" je vidět po celý hovor.
- [ ] Hovor bez klíče: předpřipravený dispečer.
- [ ] Hovor s neplatným klíčem: tichý fallback, žádná
      chybová hláška pro dítě.
- [ ] Hovor s platným klíčem (jen rodič s vlastním free
      klíčem): AI odpoví česky, max. 2 věty, neptá se na
      jméno/adresu.
- [ ] Klidný režim zapnutý: žádné animace, žádné automatické
      předčítání, tlačítko „🔊 Přečíst" u každé bubliny.
- [ ] Klidný režim vypnutý + TTS zapnuté: automatické
      předčítání, jemné přechody.
- [ ] Hodnocení: hvězdičky sedí (0 chyb = 3, 1 = 2, víc = 1),
      „Co se povedlo" a „Na čem zapracovat" odpovídají
      skutečným odpovědím v hovoru.
- [ ] Krizová karta: zobrazí jen vyplněné položky; zdravotní
      poznámky se ukážou jen při povoleném opt-in; po vypnutí
      opt-in poznámky zmizí.
- [ ] Kvíz na adresu + nácvik „najdi a řekni".
- [ ] Nastavení se po reloadu zachová (včetně AI klíče,
      klidného režimu, polí karty).
- [ ] „✕ Ukončit trénink" v číselníku i hovoru: zastaví
      předčítání, vrátí domů, neuloží pokrok.
- [ ] Smazání všech dat: po smazání je aplikace jako nová.
- [ ] Offline: po prvním načtení funguje celá aplikace bez
      internetu (kromě AI dispečera — ten při výpadku tiše
      spadne na předpřipraveného).
- [ ] Žádné osobní údaje v kódu, v Gitu ani v logu buildu.

### 11.2 Android

- [ ] Build přes Gradle na tabletu projde.
- [ ] Verze v APK souhlasí (`versionName`, patička).
- [ ] Stejné scénáře, stejné kroky, stejné hodnocení jako web.
- [ ] Klidný režim, TTS (cs-CZ), „Ukončit trénink", nápověda,
      changelog — parity s webem.
- [ ] Krizová karta, záchranná brzda, bezpečnostní kroky —
      po portu 1.4.0.
- [ ] Pokrok a nastavení se neukládají do cloudu, jen lokálně.

### 11.3 Testování s dětmi s PAS (po technické betě, s rodiči)

- [ ] Dítě dokončí celý hovor bez stresu: žádné slzy, žádné
      zamrznutí, které by záchranná brzda nevyřešila.
- [ ] Dítě najde „Nevím, co říct" bez pomoci dospělého.
- [ ] Dítě rozumí, že je to trénink (zeptat se ho po hovoru:
      „Volal/a jsi doopravdy, nebo jsme si to jen zkoušeli?").
- [ ] Dítě si po týdnu pamatuje adresu (kvíz) a číslo 112.
- [ ] Rodič rozumí zpětné vazbě (dovednosti) a ví, co s dítětem
      příště trénovat.
- [ ] Rodič vyplní krizovou kartu bez zmatení (všechna pole
      jasná, zdravotní poznámky jen s vědomým opt-in).
- [ ] Žádné stížnosti na zvuky, blikání nebo překvapení
      (klidný režim).
- [ ] Zpětná vazba z testování se zapíše a zapracuje před
      finálním vydáním — ne až po něm.

---

*Konec specifikace. Dokument je podkladem pro implementaci 1.4.0
a 1.5.0; samotná implementace probíhá až po dokončení AI dispečera
1.3.0, po jedné funkci, s buildem a testem po každém kroku.*
