# Malý záchranář (PWA) — design systém

Světlý, klidný design pro děti, především s PAS a ADHD. Stejné tokeny jako původní web i (později) Android aplikace.

## Paleta

| Token | Hex | Použití |
| --- | --- | --- |
| `--bg` | #F4F8FC | pozadí stránky |
| `--surface` | #FFFFFF | karty, tlačítka |
| `--surface-soft` | #EDF3F8 | moje bublina, jemné plochy |
| `--ink` | #1F2E3D | text (tmavá modrošedá, ne čistá černá) |
| `--muted` | #5A6B7A | vedlejší text |
| `--border` | #D8E4EF | ohraničení |
| `--blue` | #2B6CB0 | hlavní klidná modrá barva (tlačítka, logo, aktivní krok) |
| `--blue-dark` | #1E4E7E | tmavší modrá (aktivní stavy, hotové kroky) |
| `--blue-soft` | #E3EEF9 | bublina dispečera, nápovědy |
| `--accent` | #E9A13B | jen hvězdičky a tlačítko Zavolat, s tmavým textem #1F2E3D |
| `--accent-soft` | #FDF3DC | jemné teplé plochy |
| `--warn-bg` / `--warn-ink` | #FFF3C4 / #6B4E00 | upozornění „jen trénink", špatné číslo |
| `--danger` | #B3261E | červená JEN varování a „Ukončit test", nikde jinde |

Všechny barvy v kódu jen přes proměnné z `:root` — žádný hardcoded hex jinde. Žádné tmavé plochy, žádné syté křiklavé barvy na velkých plochách.

Verze 1.1.0: modrá paleta místo teal; logo a avatar dispečera s jemným gradientem `#2B6CB0 → #3E8FD0`; karty radius 24 px a měkčí modrý stín; stránka s jemným horním gradientem `#EAF3FB → #F4F8FC`.

## Typografie

- Základní text 17 px, nadpisy 22–28 px, krátké jednoduché věty.
- Barva textu `--ink` (#1F2E3D), ne čistá černá na čisté bílé — nižší kontrastní únava, pořád vysoká čitelnost.
- Ikona + text vždy spolu (např. „🔊 Přečíst", „📞 Zavolat").

## Mezery a dotykové cíle

- Karty zaoblení 20 px, tlačítka 16 px; mezery mezi tlačítky min. 12 px.
- Tlačítka a odpovědi min. 56 px na výšku — snadno trefitelné i pro malé děti.

## Pravidla pro PAS (předvídatelnost)

- **Stejné rozložení na každé obrazovce:** nadpis vlevo + podtitul, kroky 1–2–3 vždy nahoře na stejném místě (komponenta `StepsBar` v `App.tsx`), hlavní tlačítko vždy dole na stejném místě. Dítě nikdy nehádá, kde co je.
- **Vždy vidět, co bude dál:** všechny 3 kroky s popisky, ne jen ten aktuální — dítě ví, že po hovoru přijde hodnocení.
- **Žádná vyskakovací okna:** proto „Ukončit test" nemá potvrzovací dialog — jeden klik prostě skončí. Vyskakující okno by bylo nečekané přerušení.
- **Žádná překvapení:** žádné náhlé zvuky — v klidném režimu dispečer nemluví sám od sebe.

## Pravidla pro ADHD (jedna věc najednou)

- **Jedna otázka na obrazovku, max. 3 odpovědi**, nic rušivého vedle otázky.
- **Žádné animace odvádějící pozornost:** jen jemný přechod max. 0,15 s; v klidném režimu (výchozí) žádné animace vůbec.
- **Okamžitá klidná zpětná vazba** po každé odpovědi — reakce dispečera a bublina „Dispečer píše…" během čekání.
- **Hovor bez mezery:** chat nemá pevnou výšku ani vnitřní scroll, odpovědi jsou hned pod poslední bublinou (max. 12 px), stránka scrolluje jako celek — dítě nemusí hledat, kam zmizely odpovědi.

## Klidný režim (nastavení pro rodiče, výchozí zapnuto)

- Vypne všechny animace/přechody (`body.calm * { transition: none !important; animation: none !important; }`) a automatické předčítání.
- U každé bubliny dispečera je tlačítko „🔊 Přečíst" — dítě si přečtení vyžádá samo, když chce.
- Vypnutý klidný režim = dřívější chování: automatické předčítání (když je zapnuté) + jemné přechody max. 0,15 s.

## „Ukončit test"

- Červené tiché textové tlačítko „✕ Ukončit test" — vždy na stejném místě: pod kroky, vpravo nahoře v hlavičce číselníku i hovoru.
- Jeden klik = zastavit předčítání, návrat domů, bez uložení pokroku a bez hodnocení. Na domově, v nastavení a v kvízu tlačítko není — není co ukončovat.
- Po dokončení hovoru zůstává jen „Ukončit hovor a zobrazit hodnocení".

## AI dispečer (od 1.3.0)

- Poskytovatel Google Gemini, free tier, model gemini-2.5-flash (náhradní gemini-2.0-flash při 404).
- BYOAI: klíč zadává rodič v Nastavení pro rodiče, ukládá se jen lokálně (localStorage, součást Settings.ai), nikam jinam se neposílá, v kódu ani v Gitu žádný klíč není.
- Do promptu se nikdy neposílá jméno ani adresa dítěte — jen texty dispečera a odpovědi dítěte v tomto hovoru. System prompt: klidný laskavý cvičný dispečer, česky, krátké věty, max. 2 věty na odpověď.
- Úvodní otázky kroků a závěr zůstávají předpřipravené (struktura hovoru a hodnocení); AI generuje reakce dispečera na odpovědi dítěte.
- Při chybě, timeoutu (10 s) nebo limitu (429) se hovor TIŠE vrátí k předpřipravenému textu — dítě nic nepozná, žádná chybová hláška.
- Serverový AI dispečer (backend na VPS) je jen volitelná možnost do budoucna, teď není implementovaný.

## Verze 1.4.0 (podle návrhu Gemini)

- Krizová karta „Tahák": pohled na data z nastavení, jen vyplněné položky,
  tísňová čísla jen jako text k přečtení, nikdy klikací odkaz na volání.
- Záchranná brzda v hovoru (komponenta `RescueCard.tsx`): klidná karta
  uvnitř hovoru, věta k odkliknutí, nepočítá se jako chyba.
- Bezpečnostní kroky: `SafetyCard.tsx` před číselníkem, `safetyAfter`
  v závěru hovoru; pravidlo „Nezavěšuj první" viditelně po celý hovor.
- 10 situací: každý scénář je ve vlastním malém souboru
  (`src/data/scenarios/<id>.ts`), index je jen spojuje do `SCENARIOS`.
- Dovednosti: `SkillsFeedback.tsx` v hodnocení, `ParentsScreen.tsx`
  pro rodiče; počty dovedností se ukládají do pokroku (localStorage).
- Design polish: maskot Sam (`public/mascot.svg`) na domově, v hovoru
  a v hodnocení; ilustrace (`public/illustrations/*.svg`) místo emoji
  v kartách situací; cesta pokroku jako uzly na svislé čáře.
- Architektura (od 1.4.0): žádné velké soubory — každá obrazovka
  a funkce má vlastní malý soubor, scénáře po jednom souboru.

## Verze 1.5.0 (profily, hlasový vstup, piktogramy)

- Profily dětí (`src/lib/profiles.ts`, `ProfilesScreen.tsx`, `ProfileEditor.tsx`,
  `AvatarPicker.tsx`): klíče `mz_profiles` a `mz_progress_profiles` v localStorage;
  migrace z `mz_settings`/`mz_progress` na výchozí profil „p1"; pokrok per profil;
  avatar ze 6 hotových SVG (`public/avatars/*.svg`) na domově a v hovoru.
- Hlasový vstup STT (`src/lib/stt.ts`, `VoiceAnswer.tsx`): Web Speech API, cs-CZ,
  opt-in v nastavení (výchozí vypnuto), mikrofon jen na stisknutí tlačítka,
  přepis k potvrzení, porovnání s odpověďmi bez AI (`matchSpokenToOption`),
  žádná nahrávka se neukládá; když prohlížeč STT neumí, tlačítko se nezobrazí.
- Piktogramy (`src/components/Pictograms.tsx`): SVG ve stejném plochém stylu
  jako ilustrace, doplněk k textu; odvození z textu odpovědi, volitelné pole
  `pictogram` u `DialogueOption`; přepínač v nastavení (výchozí zapnuto).

## Verze 1.6.0 (tmavý režim a vlastní barvy)

- Motiv (`src/lib/theme.ts`, `ThemeSettings.tsx`, `ThemeEditor.tsx`): režim
  světlý / tmavý / podle systému, vlastní barvy (hlavní, akcent, pozadí,
  karty, text), předvolby světlý modrý / tmavý černý / teal, velikost textu.
- Tmavý režim: pozadí #000000 (OLED), karty #121212, text #F2F5F7, tlumený
  text #A8B8C4, ohraničení #2A3540, primární modrá světlejší #5B9BD5.
  Rozložení, velikosti a chování stejné jako ve světlém režimu.
- Všechny barvy jen přes CSS proměnné (`--bg`, `--surface`, …) v styles.css;
  `:root[data-theme="dark"]` přepisuje paletu, vlastní barvy se zapíšou jako
  inline proměnné na <html>. Žádný hardcoded hex mimo paletu.
- Motiv se ukládá per profil dítěte (`ChildProfile.theme`, klíč mz_profiles),
  přepne se s profilem; výchozí je světlý modrý. Vše lokálně.
- Kontrola čitelnosti: kontrast textu na pozadí (WCAG 4,5:1) — klidné
  upozornění + nabídka opravy barvy textu, nikdy nic nevnucuje.
- Velikost textu: `--font-base` (17 / 19 px), propíše se do celé aplikace.

## Verze 1.7.0 (varianty pro kluky, holky a dospělé)

- Typ profilu (`ChildProfile.audience`: "boy" | "girl" | "adult", volitelné;
  modul `src/lib/audience.ts`): volba v editoru profilu (Kluk / Holka /
  Dospělý / Zatím neurčeno), staré profily bez typu fungují dál.
- Oslovení (`src/lib/addressing.ts`): všechny věty oslovující hráče se
  generují tady — hodnocení, číselník, potvrzení hlasového přepisu,
  popisky dovedností, uvítání na domově. Scénáře (dialogy dispečera)
  se nemění.
- Dospělý režim: klidný a věcný tón, bez zdrobnělin („Trénink dokončen"),
  bez hvězdiček v hodnocení (jen souhrn dovedností), bez maskota na
  domově a v hodnocení; rozložení, scénáře, číselník, tahák
  i bezpečnostní kroky stejné jako u dětí. PAS pravidla pro dětské
  profily beze změny.
- Modulární: dva nové malé moduly (audience, addressing), žádné velké
  soubory; `src/lib/ai.ts` nedotčeno.

## Verze 1.8.0 (odznaky, tisk karty, denní tip)

- Odznaky za odvahu (`src/lib/badges.ts`, `BadgesScreen.tsx`, ikony
  `public/badges/*.svg`): 6 odznaků — první trénink, 3 tréninky,
  všechny situace, bez chyby, klidná hlava (záchranná brzda + dokončení
  hovoru), znalost adresy (kvíz bez chyby). Jen za trénink, ne za výkon:
  žádné časové limity, žádné tresty. Ukládají se per profil
  (`mz_badges_profiles`), nově odemčené se ukážou i v hodnocení.
- Tisknutelná krizová karta: tlačítko „Vytisknout tahák" na obrazovce
  Tahák volá `window.print()`; `@media print` v styles.css skryje
  kroky, tlačítka, patičku a rodičovskou kartu — na papír jde jen karta
  na jednu stránku A4. Tiskne se jen to, co rodič vyplnil.
- Denní tip pro rodiče (`src/data/parentTips.ts`, `ParentTip.tsx`):
  7 tipů, rotace podle dne v roce, jen v přehledu pro rodiče.
- Smazání všech dat maže i odznaky (`clearBadgesData`).

## Verze 1.10.0 (stránka ke stažení APK)

- Stránka ke stažení (`src/components/DownloadApkScreen.tsx`): odkaz
  na `/maly-zachranar.apk` (APK verze 1.9.0, asi 10 MB), co je APK a proč
  zatím není v Google Play, proč je bezpečná (veřejný zdrojový kód na
  GitHubu, žádné reklamy, žádná data, nic neodesílá, jen internet pro
  AI a mikrofon pro hlasový vstup — obojí jen když to rodič zapne),
  návod na instalaci krok za krokem (včetně povolení instalace
  z neznámých zdrojů) a co dělat, když telefon varuje. Klidný tón,
  bez strašení, stejný design jako zbytek aplikace.
- Tlačítko „Stáhnout aplikaci (APK)" na domově (`ScenarioList.tsx`,
  prop `onDownloadApk`) a nová kapitola „Aplikace pro Android (APK)"
  v nápovědě; nová obrazovka `downloadApk` v `Screen` (`types.ts`).
- APK se do `dist/` dostane až při nasazení na VPS — binární soubor
  do Gitu nepatří (snapshot push ho neumí). V `public/` je jen
  textový `maly-zachranar.apk.README.txt` s postupem pro nasazení.
  Odkaz na stránce začne fungovat po nasazení s APK v `dist/`.

## Verze 1.9.0 (cvičné osobnosti dispečera)

- Osobnosti (`src/lib/personas.ts`): 4 cvičné osobnosti — Hasič Tom
  (150, avatar hasik), Zdravotnice Lucka (155, avatar zdravotnice),
  Policistka Ema (158, avatar ema), Operátor Sam (112, avatar sam).
  Každá má jméno, titul, uvítací hlášku, tón, protokolární otázky
  v pořadí, část systémového promptu pro AI a vlastní tvar věty
  „Nerozuměl/Nerozuměla jsem ti".
- Mapování scénář → osobnost podle čísla linky
  (`personaForScenario` / `personaForNumber`); vlastní situace od
  rodičů dostanou osobnost podle zvoleného čísla. Neznámé číslo =
  univerzální operátor 112.
- Hovor (`CallScreen.tsx`): dispečer se na začátku představí jménem
  a uvítací hláškou osobnosti (uvítání nahrazuje pozdrav první otázky
  scénáře, jinak by se pozdrav opakoval dvakrát); v záhlaví je avatar
  a jméno osobnosti, všechny bubliny dispečera nesou její jméno.
  AI volání předává osobnost do `buildSystemPrompt` (volitelný 5.
  parametr) — do promptu nikdy jméno ani adresa dítěte.
  Předpřipravený dispečer mluví ve stejném tónu i bez AI klíče.
- Nová kapitola „Cvičné osobnosti" v nápovědě.

## Verze 1.10.1 (Security & Reliability)

Bezpečnostní a spolehlivostní verze podle auditu repozitáře (kapitola 36
v Notion knize, 16 nálezů). Žádné nové funkce pro děti — jen opravy toho,
co slibujeme, co kam teče a jak se aktualizuje.

1. **AI Privacy Guard** (`src/lib/privacyGuard.ts`): před odesláním
   čehokoliv do Gemini se z historie hovoru vyredigují osobní údaje —
   jméno a adresa dítěte, telefon, přesná adresa a zdravotní poznámky.
   Do Gemini jde jen zredigovaný text hovoru, nikdy surová data
   z nastavení. Redakce běží vždy, když je AI dispečer zapnutý.
2. **AI Safety Guard** (`src/lib/aiSafety.ts`): deterministický protokol
   — AI smí odpovídat jen v rámci kroků scénáře; každá AI odpověď se
   před zobrazením zvaliduje (krátké věty, žádná tvrzení o skutečném
   volání, žádný pokyn k nebezpečné akci). Nevalidní odpověď se zahodí
   a nahradí předpřipraveným textem — dítě nic nepozná.
3. **Oprava simulačních replik:** scénáře už nikde netvrdí „Hasiči už
   jedou" / „Sanitka už jede" a neslibují, že dispečer po hovoru zavolá
   rodičům. Aplikace nic doopravdy nevolá a po hovoru nikomu nevolá —
   texty to teď říkají pravdivě.
4. **Scenario Validator** (`src/lib/scenarioValidator.ts`): každý
   scénář (vestavěný i vlastní od rodičů) se při načtení zkontroluje —
   číslo linky, otázky, správné a špatné odpovědi, závěr. Neplatný
   scénář se nespustí, místo něj se ukáže klidná hláška.
5. **Storage Validator** (`src/lib/storageValidator.ts`): data
   v localStorage se při načtení zkontrolují (tvar, typy, rozsahy);
   poškozená nebo zastaralá data se zahodí a nahradí výchozími —
   aplikace nikdy nespadne na rozbitém uloženém stavu.
6. **Test suite + GitHub Actions** (`scripts/run-tests.mjs`,
   `tests/*.test.ts`, `.github/workflows/test.yml` — jen PWA, repo
   obsahuje PWA): `npm test` zbundluje testy esbuildem a spustí je
   přes `node --test`. CI na push/pull_request do mainu pustí
   `npm ci`, `npm test` a `npm run build` (Node 20).
7. **PWA Update Manager** (jen PWA): `registerType: "prompt"` místo
   `"autoUpdate"` — nová verze se nikdy nevnucuje během tréninku.
   Banner „Je k dispozici nová verze. Aktualizovat?" se ukáže jen na
   domovské obrazovce, nikdy během hovoru, číselníku ani hodnocení.
   „Aktualizovat teď" přenačte aplikaci, „Později" banner schová do
   příští návštěvy.
8. **Gemini klíč přes hlavičku** (`src/lib/ai.ts`): API klíč se posílá
   v hlavičce `x-goog-api-key` místo v URL — klíč se pak neobjeví
   v logu URL ani v historii prohlížeče.
9. **Oprava textů o soukromí:** nápověda, stránka ke stažení APK
   i karta pro rodiče teď říkají pravdu o toku dat — viz datová mapa
   níže. Tvrzení „nic neopouští zařízení" platí jen bez zapnutého AI
   dispečera a bez hlasového vstupu.
10. **Sjednocení verzí:** `package.json`, `APP_VERSION`
    (`src/data/changelog.ts`) i patička ukazují stejnou verzi 1.10.1
    v obou webových projektech i v Android aplikaci.

### Datová mapa soukromí (1.10.1)

| Data | Kam tečou | Kdy |
| --- | --- | --- |
| Pokrok, hvězdičky, odznaky, nastavení, profily, vlastní situace, krizová karta | Jen localStorage v tomto prohlížeči na tomto zařízení | Vždy, nikdy se neodesílají |
| Gemini API klíč rodiče | Jen localStorage (`Settings.ai`), v hlavičce na Google Gemini | Jen když rodič zapne AI dispečera |
| Historie hovoru (otázky a odpovědi dítěte) | Na Google Gemini, **po redakci osobních údajů** (AI Privacy Guard) | Jen když je AI dispečer zapnutý; jinak zůstává jen v paměti stránky |
| Jméno a adresa dítěte | Nikam — do Gemini se neposílají, AI je nedostane | Nikdy (do 1.10.1 se adresa do AI promptu dostávala — opraveno) |
| Hlasový vstup (STT) | Audio může jít přes Web Speech API prohlížeče (Chrome/Edge) ke zpracování poskytovatelem prohlížeče | Jen když rodič STT zapne a dítě stiskne mikrofon; žádná nahrávka se neukládá |
| Předčítání (TTS) | Jen Web Speech API v zařízení, text neopouští zařízení | Když je předčítání zapnuté |
| Nic dalšího | Žádný backend, žádná analytika, žádné reklamy, žádná synchronizace s Android aplikací | — |

### Co 1.10.1 neřeší

- Odborná revize zdravotnických scénářů (plyn, bezvědomí, krvácení,
  popáleniny, úrazy) — čeká na schválení kvalifikovaným odborníkem na
  první pomoc / tísňové volání, není součástí této verze.
- Reálný test v prohlížeči — build a testy běží v CI, ale chování
  v reálném prohlížeči (hlasový vstup, PWA instalace, aktualizace
  service workeru) je pořád neověřené ručním testem.

## Verze 1.11.0 (sekce Podpora)

- Nová obrazovka „Podpora" (`src/components/SupportScreen.tsx`): proč
  podpořit (další vývoj Záchranáře a další aplikace pro děti), podpora
  bankovním převodem s údaji k platbě (příjemce, IBAN, BIC, banka, měna
  CZK) a podpora bez peněz (zpětná vazba, sdílení, nápad na další
  aplikaci). Klidný tón, žádný nátlak, podpora je dobrovolná.
- Napojení: tlačítko „❤️ Podpořit vývoj" na domově (`ScenarioList.tsx`,
  prop `onSupport`), nová obrazovka `support` v `Screen`, routa
  v `App.tsx`, kapitola „Podpora vývoje" v nápovědě a odkaz „Podpora"
  v patičce.
- Přejmenování APK: odkaz ke stažení je nově
  `/maly-zachranar-1.9.0.apk` (odvozeno z `APK_VERSION`
  v `DownloadApkScreen.tsx`), aby po stažení nevznikalo „(1)". Postup
  nasazení v `public/maly-zachranar.apk.README.txt` kopíruje
  `maly-zachranar-1.9.0.apk` do `dist/`.

## Verze 1.12.0 (menu a rozdělení domova)

- Spodní navigace (`src/components/BottomNav.tsx`): 4 záložky — Trénink,
  Můj tahák, Profily, Více. Pevná dole, aktivní záložka modrá s proužkem.
  Ikony jsou inline SVG, ne emoji. Navigace je schovaná jen během
  číselníku a hovoru, aby nic neodvádělo pozornost od tréninku.
- Zkrácený domov (`ScenarioList.tsx`): jen pozdrav maskota, upozornění
  „jen trénink", výběr situace, náhodná situace a kompaktní řádek
  s tísňovými čísly. Profilový chip, odznaky a všechna ostatní tlačítka
  z domova zmizela — jsou v menu.
- Obrazovka „Více" (`src/components/MoreScreen.tsx`): sekce Pro rodiče
  (nastavení, vlastní situace, přehled pokroku), Trénink (kvíz na adresu,
  odznaky) a Aplikace (stažení APK, podpora, nápověda, co je nového).
  Dole je karta „Pro rodiče" (přesunutá z App.tsx) a řádek s verzí.
- Mapování obrazovek na záložky je v `App.tsx` (`navTab`): Profily =
  profily, editor profilu, odznaky a přehled pro rodiče; Více = nastavení,
  kvíz, vlastní situace, stažení APK, podpora, nápověda a changelog.
  Zpět z podstránky vede na Trénink.
- Patička s verzí z domova zmizela — verze je dole na obrazovce Více.
- Nová kapitola „Menu dole" v nápovědě.

## Verze 1.13.0 (web rozdělený na info a aplikaci)

- Úvodní (landing) obrazovka (`src/components/LandingScreen.tsx`):
  informační část webu — co je Malý záchranář, pro koho je (děti 6–12,
  především PAS/ADHD), jak trénink funguje (vybere situaci, vytočí
  číslo, dispečer ho provede), že je to jen trénink a nikdy se nikam
  doopravdy nevolá, soukromí ve zkratce a sekce pro rodiče s odkazem
  na Podporu. Text o soukromí odpovídá skutečnému toku dat podle
  1.10.1 (vše lokálně; AI dispečer jen s klíčem rodiče a po redakci
  osobních údajů) — žádné absolutní „nic neopouští zařízení".
  Klidný tón, bez strašení.
- Volba tří cest na landingu — tři velké karty: „Učit se přímo na
  webu" (otevře trénink, dosavadní domov s menu), „Nainstalovat jako
  aplikaci (PWA)" (nová obrazovka `InstallPwaScreen.tsx`), „Stáhnout
  APK pro Android" (dosavadní `DownloadApkScreen.tsx`).
- Návod na instalaci PWA (`src/components/InstallPwaScreen.tsx`):
  zachytí `beforeinstallprompt` (s `preventDefault()`) a když je
  k dispozici, ukáže tlačítko „Nainstalovat aplikaci" volající
  `prompt()`; jinak návody pro Android Chrome (⋮ → Nainstalovat
  aplikaci / Přidat na plochu), iPhone Safari (Sdílet → Přidat na
  plochu) a počítač Chrome/Edge (ikona instalace v adresním řádku).
  Po instalaci se aplikace otevírá jako běžná aplikace s ikonou
  a funguje i offline.
- Volba vstupní cesty (`src/lib/entryChoice.ts`): ukládá se lokálně
  do localStorage pod klíčem `mz_entry_choice` (hodnoty "web" | "pwa"
  | "apk"). Při první návštěvě se ukáže landing; uložená volba "web"
  otevře při další návštěvě trénink rovnou, "pwa"/"apk" vedou zase
  na landing. V menu Více přibyl odkaz „Zpět na úvod" pro návrat
  na landing.
- Nové obrazovky `landing` a `installPwa` v `Screen` (`types.ts`).
  V `App.tsx` je počáteční obrazovka odvozená z uložené volby a
  `showNav` schovává spodní menu na landingu a na návodu k instalaci
  PWA stejně jako během číselníku a hovoru. Manifest a service worker
  beze změny; `start_url` zůstává "/" (landing, první volba).
- APK: `APK_VERSION` v `DownloadApkScreen.tsx` je nově "1.12.0"
  (aktuální postavená verze) a text o „novější verzi, která se zatím
  nepostavila", je pryč; odkaz je `/maly-zachranar-1.12.0.apk`.
  `APK_VERSION` zůstává jediným místem, odkud se verze APK odvozuje.
  Postup nasazení v `public/maly-zachranar.apk.README.txt` je
  aktualizovaný na 1.12.0.
- Nová kapitola o třech cestách v nápovědě; kapitola „Instalace jako
  aplikace" popisuje landing a volbu cesty.
