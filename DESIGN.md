# Malý záchranář (PWA) — design systém

Světlý, klidný design pro děti, především s PAS a ADHD. Stejné tokeny jako původní web i (později) Android aplikace.

Malý záchranář je práce studia Synthesis, součást projektu Táta má právo.

Vývoj probíhá s pomocí umělé inteligence — Muse (Sofie), ChatGPT a Google Gemini; Jiří každou verzi sám kontroluje, zkouší a rozhoduje, co se vydá.

## Trvalé pravidlo (Jiří, 10. 12. 2026)

**Web, PWA i APK musí být totožné — stejný obsah a funkce všude.**
Mění se jen rozložení podle zařízení: desktop, telefon a tablet,
a ještě rozdělení na výšku a šířku podle rozlišení. Aplikace pro iOS
nebude — zařízení Apple používají webovou verzi (Safari, případně
„Přidat na plochu" jako zástupce webu).

## Paleta

| Token | Hex | Použití |
| --- | --- | --- |
| `--bg` | #EEF6F3 | pozadí stránky |
| `--surface` | #FFFFFF | karty, tlačítka |
| `--surface-soft` | #F4FAF7 | moje bublina, jemné plochy |
| `--ink` | #18332E | text (tmavá zelená, ne čistá černá) |
| `--muted` | #5A726B | vedlejší text |
| `--border` | #D9E8E2 | ohraničení |
| `--blue` | #1F7A68 | hlavní lesní zelená (tlačítka, logo, aktivní krok) |
| `--blue-dark` | #14594C | tmavší zelená (aktivní stavy, hotové kroky) |
| `--blue-soft` | #DFF2EC | bublina dispečera, nápovědy |
| `--sky` / `--sky-soft` | #3E7FB8 / #E1EEF9 | klidná modrá (info, policie 158) |
| `--coral` / `--coral-soft` | #D96A4E / #FDEBE6 | měkká korálová (hasiči 150) |
| `--accent` | #E9A820 | sluneční žlutá — jen hvězdičky a pochvaly, s tmavým textem #18332E |
| `--accent-soft` | #FEF3D3 | jemné žluté plochy |
| `--lilac` / `--lilac-soft` | #7A6FC2 / #EBE8FA | lila (doplňková) |
| `--warn-bg` / `--warn-ink` | #FEF3D3 / #7A5800 | upozornění „jen trénink", špatné číslo |
| `--danger` | #C23B4E | červená JEN varování a „Ukončit test", nikde jinde |

Stálé barvy linek (1.18.0, `LINE_COLORS` v `src/lib/theme.ts`): 112 #18332E, 150 #D96A4E, 155 #C23B4E, 158 #3E7FB8 — stejné v tréninku, taháku i profilech. Tmavý režim (1.18.0): pozadí #0F1F1B, karty #162A25, primární teal zesvětlený na #4FBFA5 pro kontrast bílého textu na tlačítku.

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
  GitHubu, žádné reklamy, žádná osobní data dítěte — pokrok, nastavení
  i krizová karta zůstávají jen v zařízení; výjimky: AI dispečer jen
  když ho rodič zapne, hlasový vstup přes Web Speech API a anonymní
  statistiky — viz 1.15.4), návod na instalaci krok za krokem (včetně
  povolení instalace z neznámých zdrojů) a co dělat, když telefon
  varuje. Klidný tón, bez strašení, stejný design jako zbytek aplikace.
  Poznámka (1.15.4): původní věta „žádná data, nic neodesílá" byla
  nepravdivá — aplikace data odesílá (AI → Gemini, statistiky, podněty),
  jen žádná osobní. Opraveno v textech i tady.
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

## Verze 1.15.6 beta (volný hovor s AI dispečerem)

- Nový samostatný režim vedle scénářového tréninku (ne místo něj):
  `src/components/FreeCallScreen.tsx` — chat (psaní + hlas přes
  `VoiceAnswer`, stejný STT jako ve scénáři), AI dispečer Operátor Sam
  (112). Vstup z domova (tréninková záložka): když je AI zapnutá
  a klíč vložený, tlačítko „Volný hovor s AI dispečerem"; jinak box
  s nabídkou zapnutí v nastavení AI. Spodní menu je během volného
  hovoru schované jako během scénářového; StepsBar ukazuje krok 2.
- Logika v `src/lib/freeCall.ts`: `canStartFreeCall` (brána),
  `buildFreeCallSystemPrompt` (NOVÝ prompt, oddělený od scénářového —
  scénářový protokol a jeho testy se nemění), `summarizeFreeCall`
  (souhrn jen z toho, co dítě opravdu řeklo; bez hvězdiček),
  `FREE_CALL_FALLBACK_REPLY` („Zůstaň na lince, řekni mi, co se stalo.")
  a `FREE_CALL_TRAINING_NOTE` („Jen trénink — nikomu se doopravdy
  nevolá." — vidět na začátku i na konci hovoru).
- Validace `validateFreeCallReply` v `src/lib/aiSafety.ts` (nová,
  vedle `validateAiReply`): stejné zakázané vzory jako ve scénáři
  (simulace volání včetně „už jedou/jede" a „pomoc na cestě",
  zdravotnický pokyn, žádost o osobní údaje, redakční token,
  zlehčování, prompt injection), navíc zákaz jakéhokoli jiného čísla
  než 112/150/155/158 a jakékoli nové akce (nebezpečné sloveso).
  Redakce celého payloadu jako ve scénáři (privacyGuard): jméno,
  telefon a e-mail vždy, adresa jen při zapnutém AI.
- Nápověda (`HelpAi`, kotva `volny-hovor`), nastavení AI
  (`SettingsAi`) i podmínky užití (`TermsScreen`, bod 8.5) popisují
  volný hovor a upozorňují, že AI může chybovat.
- Verze 1.15.6 beta: `package.json`, `src/data/changelog.ts`,
  `CHANGELOG.md`, `DESIGN.md`, patička (přes `APP_VERSION_LABEL`).
  APK zůstává 1.15.5 (versionCode 12) — APK 1.15.6 zatím není
  postavená, takže `APK_VERSION` v `DownloadApkScreen` ani kořenový
  `version.json` se nezvedají; zvednou se až s ověřeným buildem APK
  (SHA-256 + versionCode se pak přepíšou z reálného souboru).

## Verze 1.15.5 beta (rozdělení stránek, redesign landingu a menu, aktualizace)

- Trvalé pravidlo (Jiří 10. 12. 2026): na žádné stránce nesmí být příliš
  moc informací — vše roztřídit podle kategorií, na stránce jen to, co
  tam patří, žádné dlouhé rolování. Každá stránka nastavení = právě
  jedno téma. Platí od této verze pro nastavení, nápovědu i landing.
- Nastavení pro rodiče: rozcestník `SettingsScreen.tsx` + pět podstránek
  v `src/components/settings/` (AI, Adresa a tahák, Vzhled, Zvuk a hovor,
  Soukromí a data); Profily vedou na stávající obrazovku profilů.
  Každá podstránka drží jen svůj kousek stavu a ukládá celé nastavení
  jako dřív — nic se neztratilo ani nerozbilo (AI stav a ověření klíče,
  krizová karta, motiv s náhledem, vypínač statistik). Přímý vstup
  z menu Více a z landingu (`section: "ai"`) otevře rovnou AI podstránku.
- Nápověda: rozcestník `HelpScreen.tsx` + šest kategorií
  v `src/components/help/` (Začínáme, Trénink, Pro rodiče, AI dispečer,
  Soukromí, Aplikace). Obsah se jen přeskládal z jedné dlouhé stránky;
  podmínky užití (`TermsScreen.tsx`) zůstávají samostatně s odkazem
  z rozcestníku i z kategorie Aplikace. Přímý vstup `gemini-key`
  otevře kategorii AI rovnou na návodu na klíč; nový vstup `privacy`
  otevře kategorii Soukromí (landing).
- Landing: hero se Samem (120 px) a jednou výzvou „Začít trénovat",
  tři velké karty tří cest (`.choice-card`) s novými SVG ilustracemi
  `public/illustrations/landing-{web,pwa,apk}.svg`, krátké upoutávky
  „Zjistit víc" s odkazem na detailní stránky `LandingInfo.tsx`
  (Co je Záchranář, Pro koho, Jak to funguje, Pro rodiče — ta vede
  i na přehled pokroku), soukromí na jeden řádek s odkazem na podmínky
  užití a na nápovědu. Volba tří cest a `mz_entry_choice` beze změny.
- Spodní menu: plné (vyplněné) ikony 32 px místo obrysových 28 px,
  aktivní položka s plnou výplní pozadí (`--blue-soft`), min. výška
  76 px, popisky 15 px.
- Ilustrace situací: 112 × 84 px (poměr 4:3 jako viewBox), rámeček
  2 px v barvě kategorie, tahy v SVG zesíleny z 5 na 6; náhradní ikona
  kategorie u vlastních situací 56 px. Ověřeno i načtením všech 10 SVG
  z buildu (jsdom-check).
- Automatické aktualizace: `src/lib/updateManager.ts` — `parseVersionJson`,
  `isNewerVersion`, `checkVersionJson` (fetch `/version.json` s
  `cache: "no-store"`, při jakémkoli problému false) a
  `resolveUpdateAvailable` (service worker NEBO version.json). Vite
  plugin `version-json` ve `vite.config.ts` generuje `dist/version.json`
  z package.json (verze z `npm_package_version`, čas buildu) přes
  `generateBundle` + `emitFile`; v Gitu není (dist/ je ignorovaný),
  service worker ho neprecachuje (není v `globPatterns`). App kontroluje
  při startu; banner se ukáže jen na domově — zjištění během tréninku
  se jen odloží. Plain web bez service workeru používá jen version.json.
  Zdrojový `version.json` v kořeni repa (verze, versionCode, apkUrl,
  changelog) je pro kontrolu aktualizací v Androidu z Gitu
  (raw.githubusercontent.com) — dist/version.json se do Gitu nedostane,
  proto existuje zvlášť; verze v něm sleduje nabízenou APK
  (`APK_VERSION` v `DownloadApkScreen`), ne web — při vydání nové APK
  se zvedne spolu s ní (kontroluje test v `tests/structure155.test.ts`).
  Od 1.15.6: web je 1.15.6, ale APK (a s ní version.json) zůstává
  1.15.5, dokud se APK 1.15.6 nepostaví a neověří.
- Poctivé texty: `DownloadApkScreen` (řádka „Neobsahuje reklamy a
  nesbírá žádná data o dítěti" → „Osobní údaje dítěte zůstávají jen
  v telefonu — s výjimkami v dalším bodě"), `SupportScreen`,
  `LandingInfo` a nápověda (AI: adresa se ve free tieru může předat,
  jen když je AI zapnuté) — žádná „bez sběru osobních údajů" ani
  „nic neodesílá".
- Verze 1.15.5 beta: `package.json`, `src/data/changelog.ts`,
  `CHANGELOG.md`, `DESIGN.md`, patička (přes `APP_VERSION_LABEL`).

## Verze 1.15.4 beta (bezpečnostní a soukromý hotfix podle auditu 1.15.1)

- Audit (ChatGPT, Notion kniha projektu, kapitola 51, audit verze
  1.15.1, HEAD 76e8909e, 16 nálezů). P0 ověřeny přímo v kódu a opraveny;
  P1 opraveny; P2 zapracovány v rozsahu zadání.
- P0 — redakce AI payloadu: `buildSystemPrompt` se stavěl z dat scénáře
  bez redakce (redigovala se jen historie). Teď se rediguje CELÝ
  payload: system prompt, metadata scénáře, schválená odpověď,
  texty osobnosti i historie (`src/lib/ai.ts`, `src/lib/privacyGuard.ts`).
  `PrivacySettings.allowAddress`: adresa smí k Gemini jen když je AI
  zapnuté (rozhodnutí Jiřího 10. 12. 2026); jméno, telefon a e-mail se
  redigují vždy a všude. `CallScreen` používá `aiPrivacy`
  (allowAddress jen když `isAiReady`), `askGemini` rediguje i system
  prompt (obrana do hloubky).
- P0 — AI Safety Guard: kontrola byla jen jedno sdílené slovo. Teď
  `holdsApprovedMeaning` (`src/lib/aiSafety.ts`): aspoň polovina
  obsahových slov schválené odpovědi musí zůstat, nová obsahová slova
  (mimo allowlist zdvořilostních slov) nejvýš o 2 víc než sdílených,
  žádná negace schváleného pokynu, žádné nové číslo, žádné nové
  nebezpečné sloveso; nové zakázané vzory pro prompt injection.
  Při jakékoli nejistotě tichý fallback na schválený text.
- P1 — backend: `trust proxy` jen pro důvěryhodnou proxy (funkce:
  loopback a privátní sítě, tj. Caddy); retence a mazání podnětů
  (admin DELETE, kontakt se po vyřízení smaže, schválený 1 rok,
  zamítnutý 30 dnů, události 2 roky, admin purge); záloha přes SQLite
  online backup (`scripts/backup.mjs` + test obnovy); Caddy upstream
  opraven na sdílenou Docker síť (`zachranar-api:3001`, viz DEPLOY.md);
  pravdivé texty o datech (DESIGN.md, README, nápověda, landing,
  DownloadApkScreen, prezentační web, podmínky); CI workflow lokálně
  + návod na ruční přidání přes GitHub web (CI-NAVOD.md); vypínač
  statistik v nastavení s ověřením, že fronta po vypnutí nic neodešle;
  APK_VERSION = 1.15.3 s původem (SHA-256 souboru i certifikátu,
  versionCode 10, commit) v `APK_PROVENANCE` a CHANGELOG.md.
- Podmínky užití v aplikaci: nová obrazovka `TermsScreen.tsx` (jen ke
  čtení, text podle podminky.html včetně 8.3 a 9.8), odkaz z nápovědy
  a z patičky menu Více; nová obrazovka `terms` ve `Screen`.
- P2 — testy přes celý tok (vlastní scénář → redakce → payload →
  validace → fallback; statistiky a feedback přes backend → SQLite;
  offline/online fronta; migrace a obnova DB); přístupnost (aria-live
  v hovoru, fokus po změně obrazovky, `:focus-visible`,
  `prefers-reduced-motion`); hlasový vstup popsán v nápovědě
  (poskytovatel Web Speech API, potvrzení přepisu, nerozpoznaná věta
  se nikdy nebere jako odpověď); PWA update manager: logika vyčleněna
  do `src/lib/updateManager.ts` (`shouldShowUpdateBanner` — jen domov),
  otestována.
- Verze 1.15.4 beta: `package.json`, `src/data/changelog.ts`,
  `CHANGELOG.md`, patička a landing (verze s „beta").
- Parita pro příští Android port: redakce celého payloadu s výjimkou
  adresy při zapnutém AI, zpřísněný Safety Guard, podmínky užití,
  vypínač statistik, retence podnětů a APK provenance patří do
  paritního seznamu web / PWA / APK.

## Verze 1.15.3 beta (poctivý stav AI dispečera a diagnostika testu)

- Problém (Jiří 10. 12. 2026, screenshot nastavení AI): stavový řádek
  tvrdil, že dispečer odpovídá živě, přestože test připojení vzápětí
  selhal — stav se odvozoval jen z toho, že je AI zapnuté a klíč
  vyplněný, ne z reálného připojení. (Klíč na screenshotu nezačínal
  na „AIza", šlo nejspíš o klíč z jiné služby; nikam se neopisuje
  ani neukládá.)
- Nový malý modul `src/lib/aiConnection.ts`: typ `GeminiTestResult`
  (`ok | invalid-key | forbidden | quota | network | timeout | empty |
  unknown`), mapa rad `GEMINI_TEST_ADVICE` s přesnými zněními,
  `formatVerifiedTime` (HH:MM v Europe/Prague) a
  `geminiTestResultFromError` (httpStatus 400/403/429, AbortError,
  TypeError ze sítě).
- `src/lib/ai.ts`: `testGeminiConnection` vrací důvod místo boolean;
  `askGemini` (hovor) beze změny. `AiSettings` má nové volitelné
  `lastVerifiedAt?: number | null` (epoch ms); `validateAi` v
  `src/lib/storageValidator.ts` ho propouští jen jako konečné kladné
  číslo, jinak null.
- `SettingsScreen.tsx`: stavový řádek ukazuje jen ověřenou
  skutečnost (Vypnuto / Zapnuto, klíč není vložený / Klíč vložený,
  připojení zatím neověřeno / Připojení ověřeno (naposledy HH:MM) /
  Připojení se nezdařilo — viz důvod níže). Úspěšný test si pamatuje
  klíč i čas; při Uložit se čas zapíše jen když se ukládaný klíč
  shoduje s ověřeným, jinak se vynuluje. Neúspěšný test ruší i
  starší ověření. Klíčové pole zůstává password se Skrýt/Zobrazit,
  klíč jen v hlavičce, nikdy v URL.
- Testy: nový `tests/aiConnection.test.ts` (mapování důvodů, rady,
  formát času, validace lastVerifiedAt, statické kontroly znění)
  a rozšířený `scripts/jsdom-check.mjs` (mock fetch: prázdný klíč,
  HTTP 400, úspěch s časem, vynulování po změně klíče).
- Verze 1.15.3 beta: `package.json`, `src/data/changelog.ts`
  (`APP_VERSION` + `APP_VERSION_LABEL = "1.15.3 beta"`),
  `CHANGELOG.md`, patička a landing (verze s „beta").
- Parita pro příští Android port: poctivý stav AI a diagnostika
  testu (důvody + rady + čas ověření) patří do paritního seznamu
  web / PWA / APK.

## Verze 1.15.2 beta (designový průchod podle screenshotů z telefonu)

- Problém (Jiří 10. 12. 2026, screenshoty domova/tréninku): vzhled
  působil ploše a nudně — bílé obdélníky s malým šedým číslem
  v kroužku, emoji místo ilustrací kategorií, tenké drobné ikony
  v menu, hodně světle modro-šedé, Sam na domově skoro nevidět.
- Nové malé moduly: `src/components/CategoryIcon.tsx` (SVG ikony
  kategorií + paleta + `categoryKey`), `src/components/UiIcons.tsx`
  (kostka, výstražný trojúhelník), `src/styles/scenarios.css`
  (všechny styly 1.15.2; načítá se z `main.tsx` mezi `styles.css`
  a `responsive.css`, aby pravidla pro šířku/orientaci pořád platila).
- `ScenarioList.tsx`: karta má barevný proužek vlevo podle kategorie
  (Požár `#C2410C`, Zdraví `#2E7D4F`, Bezpečnost `#2B6CB0`,
  Jiné `#6B5B95` — klidné syté tóny), větší ilustraci 84×64
  (bylo 64×48) s podkladem v barvě kategorie, chip s ikonou
  a názvem kategorie, číslo malé vedle názvu (`1.`). Šedý kroužek
  `.path-dot` a obal `.path-step` jsou pryč. Vlastní situace bez
  obrázku má velkou ikonu kategorie místo emoji (`s.icon` se
  už nevykresluje). Kostka u „Náhodné situace" a trojúhelník
  v upozornění jsou SVG. Texty a pořadí beze změny; emoji v textu
  dispečera a v obsahu scénářů zůstávají.
- `BottomNav.tsx`: ikony 26 → 28 px, tah 2 → 2.5, popisky 13 → 14 px,
  výška tlačítka 64 → 68 px; aktivní položka má plnou výplň
  (`--blue-soft`) a proužek nahoře.
- Domov teplejší: Sam 72 → 96 px u pozdravu s teplým podkladem
  (`--accent-soft`), víc vzduchu (hlavička, upozornění, karty),
  jemný teplý nádech pozadí — `--gradient-top` světlé palety
  `#EAF3FB` → `#FBEEDC` (synchronně `styles.css` i `LIGHT_COLORS`
  v `src/lib/theme.ts`; vlastní motivy si odvozují přechod samy).
- `SafetyCard.tsx`: štít v nadpisu „Nejdřív bezpečí" je SVG
  (ikona kategorie Bezpečnost) místo 🛡️. `CustomList.tsx` (jen PWA):
  nadpis bez ✏️ a vlastní situace s ilustrací nebo ikonou kategorie.
- Kontrast (WCAG, ověřeno výpočtem v `tests/design1152.test.ts`):
  text chipu na jeho podkladu 6,94–8,60 (světlý motiv) a 10,7–12,2
  (tmavý), akcent na bílé kartě ≥ 5,05 — vše nad 4,5:1.
- Pravidla PAS/ADHD beze změny: žádné nové animace, přechody
  max. 0,15 s, klidný režim je vypne úplně, jedna otázka najednou,
  max. 3 odpovědi, text min. 17 px, tlačítka min. 56 px.
  Responzivita z 1.14.0 zůstává (dvousloupcové seznamy, telefon
  na šířku). Nic z 1.10.1–1.15.1 se neměnilo.
- Verze 1.15.2 beta: `package.json`, `src/data/changelog.ts`
  (`APP_VERSION` + `APP_VERSION_LABEL = "1.15.2 beta"`),
  `CHANGELOG.md`, patička a landing (verze s „beta").
- **Otevřené (na vizuální kontrolu Jiřím na reálném zařízení):**
  jak karty s proužkem a větší ilustrací, menu a teplejší domov
  vypadají na jeho telefonu — jsdom neumí skutečný layout, barvy
  a proporce se dají posoudit jen naživo. Vizuální kontrola
  na reálném zařízení dosud neproběhla.
- Parita pro příští Android port: design 1.15.2 (akcenty kategorií,
  větší ilustrace, výraznější menu, teplejší domov, SVG místo emoji)
  patří do paritního seznamu web / PWA / APK.

## Verze 1.15.1 beta (AI dispečer je vidět)

- Problém: napojení na Gemini v kódu bylo, ale schované — Nastavení pro
  rodiče → dlouhé scrollování dolů, návod skoro na konci dlouhé
  nápovědy, landing o AI mlčel. Rodiče ho nenašli.
- Nový malý modul `src/lib/scrollTo.ts` (`scrollToId`) — posun na prvek
  s daným id; používá se pro přímý vstup do sekcí.
- `src/types.ts`: Screen `settings` má volitelné `section?: "ai"`,
  Screen `help` volitelné `section?: "gemini-key"`.
- `MoreScreen.tsx`: v sekci Pro rodiče přímá položka „🤖 AI dispečer
  (Gemini)" s podtextem „Živé odpovědi místo předpřipravených — klíč
  zdarma" (prop `onAiSettings`) — otevře Nastavení rovnou na sekci AI.
- `LandingScreen.tsx`: v sekci Pro rodiče odkaz „Jak získat klíč →"
  (prop `onAiSettings`) — uloží volbu „web" a otevře Nastavení na
  sekci AI.
- `HelpScreen.tsx`: hned nahoře box „AI dispečer (Gemini): zapnutí
  a klíč zdarma" s odkazem na návod (scroll na `gemini-key-guide`)
  a do Nastavení/AI (prop `onAiSettings`). Sekce „AI dispečer
  (Gemini)" (`ai-dispecer-help`) a „Jak získat Gemini API klíč zdarma"
  (`gemini-key-guide`) dostaly id a zůstaly na místě. Prop
  `initialSection?: "gemini-key"` otevře nápovědu rovnou na návodu.
- `SettingsScreen.tsx`: sekce AI je hned za adresou a krizovou kartou,
  před vzhledem a ostatními volbami; nadpis má id `ai-dispecer`, pod
  ním je stav (zapnuto/vypnuto, klíč vložen/nevložen). Prop
  `initialSection?: "ai"` při mountu scrolluje na sekci. Tlačítko
  „Jak získat klíč zdarma" otevírá nápovědu rovnou na návodu
  (`onHelp("gemini-key")`).
- `App.tsx`: propojení — `settings`/`help` předávají `section`,
  landing ukládá volbu „web" a otevírá Nastavení/AI.
- Verze 1.15.1 beta: `package.json`, `src/data/changelog.ts`
  (`APP_VERSION` + `APP_VERSION_LABEL = "1.15.1 beta"`),
  `CHANGELOG.md`, patička a landing (verze s „beta"). Texty o Gemini
  beze změny: free tier, klíč jen v zařízení, fallback na
  předpřipraveného dispečera. Nic z 1.10.1–1.15.0 se neměnilo.

## Verze 1.15.0 beta (tipy, anonymní statistiky, podněty)

- Nové malé moduly: `src/data/tips.ts` (tipy ke scénářům),
  `src/lib/stats.ts` (lokální počítadlo + odesílání anonymních událostí
  na backend + fronta), `src/lib/feedback.ts` (validace a odeslání
  podnětů + schválené podněty), `src/components/StatsScreen.tsx`,
  `src/components/FeedbackScreen.tsx`.
- Tipy (2–4 na scénář) vycházejí jen z toho, co už je ve scénářích
  (bezpečnostní kroky a protokol hovoru) — žádné nové lékařské postupy.
  Zdravotnické scénáře (plyn, bezvědomí, krvácení, popálenina, úraz)
  mají tipy označené `medical: true` a na ScoreScreen se u nich ukazuje
  „Čeká na odborné schválení". Zdravotnický obsah zatím nebyl odborně
  revidován — beta ho nesmí označovat za schválený.
- Anonymní statistiky: lokální počítadlo `mz_local_stats` (návštěvy,
  tréninky podle situace), události `visit` / `training_started` /
  `training_completed` / `apk_download` na `POST /api/stats/event`
  (timeout 5 s, AbortController). Bez backendu se událost uloží do
  fronty `mz_stats_queue` (max. 50) a odešle při příští návštěvě.
  Žádná jména, adresy ani sledování jednotlivce; aplikace funguje dál
  bez chyby uživateli.
- Statistiky v menu Více: souhrn ze všech zařízení z
  `GET /api/stats/summary`, bez backendu lokální počítadla s poctivou
  poznámkou „Zatím jen z tohoto zařízení".
- Podněty v menu Více: formulář (text 10–1000 znaků, nepovinný kontakt
  max. 120 znaků, povinný souhlas se zveřejněním — bez něj se podnět
  neodesílá), `POST /api/feedback`; bez backendu koncept
  `mz_feedback_draft` + „Zkusit odeslat znovu". Veřejný seznam
  schválených podnětů z `GET /api/feedback`, text escapovaný Reactem.
- Beta: verze 1.15.0 se ukazuje jako „1.15.0 beta" (patička, landing,
  nápověda, Co je nového). První veřejná verze pro testery ve skupině
  Jdeme autistům naproti.
- Parita pro příští Android port: tipy, statistiky i podněty patří do
  paritního seznamu web / PWA / APK (stejný obsah a funkce všude).

## Verze 1.14.0 (responzivní rozložení)

- Nový malý modul `src/styles/responsive.css`, naimportovaný z `main.tsx`
  hned po `styles.css`. Základ v `styles.css` je mobilní na výšku
  (< 600 px) a zůstává beze změny; responzivní soubor jen přidává
  větší šířky a orientaci.
- Breakpointy: **< 600 px** telefon na výšku (jeden sloupec, spodní
  navigace, karty pod sebou); **600–900 px** telefon na šířku / malý
  tablet (situace ve 2 sloupcích, avatar picker 4 vedle sebe);
  **900–1200 px** tablet (obsah max. 720 px na výšku; na šířku max.
  1080 px, landing karty a volba tří cest ve 2 sloupcích);
  **> 1200 px** desktop (obsah centrovaný, max. 960 px, landing karty
  i volba tří cest ve 3 sloupcích vedle sebe).
- Orientace: `@media (orientation: landscape) and (max-width: 899px)`
  zmenšuje na telefonu na šířku jen hlavičku, okraje a mezery —
  hovor a číselník chtějí méně rolování. Dotykové cíle (min. 56 px)
  se nikde nemění.
- Trénink zůstává ve všech šířkách v jednom centrovaném sloupci
  (dětská aplikace — žádný roztažený text přes celou obrazovku).
  Dvousloupcové jsou jen seznamy. Skutečný master-detail layout
  (seznam vlevo, detail vpravo) aplikace nemá, protože žádná
  obrazovka neukazuje seznam a detail zároveň — proto se
  dvousloupcovost týká seznamů situací, voleb a karet landingu.
- Žádné horizontální rolování: `overflow-x: hidden` na html/body,
  `max-width: 100%` na obrázky; žádný pevný `width` v px nad 360 px
  (ověřeno programově nad sestaveným CSS v `dist/`, viz testy).
- iOS: na landingu (`LandingScreen.tsx`) a v návodu na instalaci PWA
  (`InstallPwaScreen.tsx`) je jasně napsané, že aplikace pro iOS
  nebude a zařízení Apple používají webovou verzi.
- Branding (doplnění Jiřího 10. 12. 2026 08:11, platí pro všechny
  další verze): textová zmínka „Malý záchranář je práce studia
  Synthesis, součást projektu Táta má právo." — patička pod verzí
  (`MoreScreen.tsx`, `HelpScreen.tsx`), landing, nápověda (kapitola
  „O aplikaci"), `README.md` a tento soubor. Bez loga, jen text.

### Co je ověřeno a co zůstává na vizuální kontrolu (1.14.0)

- Ověřeno staticky nad sestaveným CSS v `dist/`: breakpointy 600 /
  900 / 1200 px i `orientation: landscape` existují; žádný pevný
  `width` v px nad 360 px; dotykové cíle min. 56 px
  (`.btn`, `.scen`, `.opt`, `.key`, `.menu-row`).
- Ověřeno v jsdom nad skutečným buildem (`scripts/jsdom-check.mjs`):
  všechny obrazovky se vykreslí, spodní navigace přepíná Trénink /
  Můj tahák / Profily / Více a volba tří cest na landingu funguje.
- Na vizuální kontrolu v reálném zařízení zůstává: jak dvousloupcové
  seznamy a landing vypadají na tabletu na šířku a na desktopu,
  jestli se na telefonu na šířku hovor opravdu vejde bez zbytečného
  rolování a jestli nic nepřekrývá spodní navigaci (jsdom neumí
  skutečný layout — šířky a překryvy se dají ověřit jen naživo).

## Parita web / PWA / APK — kontrolní seznam pro příští Android port

Porovnáno 10. 12. 2026: web/PWA 1.14.0 proti Androidu 1.12.0
(`maly-zachranar-android`, jen čteno). Shoda je ověřená přímo
v kódu, ne odhadem.

### Shoda (ověřeno)

- 10 vestavěných scénářů se stejnými id a čísly linek; vlastní
  situace rodičů (vytvořit / upravit / smazat) na obou stranách.
- 4 cvičné osobnosti (Hasič Tom 150, Zdravotnice Lucka 155,
  Policistka Ema 158, Operátor Sam 112) včetně mapování podle čísla.
- 6 odznaků za odvahu se stejnými id (`first-training`,
  `three-trainings`, `all-situations`, `no-mistakes`, `calm-head`,
  `knows-address`), per profil.
- Tahák (krizová karta), profily dětí s avatary, STT (opt-in,
  potvrzení přepisu), tmavý režim + vlastní barvy per profil,
  velikost textu, podpora (IBAN), spodní menu (Trénink / Můj tahák /
  Profily / Více), číselník, hovor, hodnocení, kvíz na adresu
  včetně „Najdi a řekni", denní tip pro rodiče, záchranná brzda,
  bezpečnostní kroky, klidný režim, varianty kluk / holka / dospělý.
- Bezpečnost 1.10.1 na obou stranách: PrivacyGuard, AiSafety,
  validátory scénářů a úložiště, Gemini klíč přes hlavičku,
  pravdivé texty o soukromí.
- Nápověda: stejné kapitoly (co je, jak hrát, menu, čísla, situace,
  tahák, brzda, bezpečnost, přehled, odznaky, kvíz, nastavení,
  vzhled, profily, varianty, hlas, piktogramy, ukončit, podpora,
  soukromí, osobnosti, AI dispečer, získání klíče).

### Očekávané rozdíly podle platformy (zachovat, ne „opravovat")

- Web 1.13.0: landing + volba tří cest + návod na instalaci PWA —
  Android nemá a nemá mít (nativní aplikace, vstup je rovnou domov).
- Tisk taháku: web `window.print` + `@media print`; Android sdílení
  přes Sharesheet („Sdílet tahák").
- PWA update banner: jen web. Obrazovka „Stáhnout APK": na webu
  odkaz ke stažení, v Androidu jen informace („už máte
  nainstalováno") + odkaz na web.
- Nápověda na webu má navíc kapitoly „Tři cesty", „Instalace jako
  aplikace", „Aplikace pro Android (APK)" a „Tisk karty" — v Androidu
  správně nejsou.
- STT/TTS: web Web Speech API, Android SpeechRecognizer / TTS —
  chování stejné (opt-in, potvrzení, nic se neukládá).

### K dodělání při příštím Android portu (1.13.0–1.15.3)

- [ ] AI dispečer 1.15.3: poctivý stav (jen ověřené), diagnostika
      testu s důvodem a radou, čas ověření s vynulováním po změně
      klíče.

- [ ] Zmínka „Práce studia Synthesis, součást projektu Táta má
      právo." do patičky (MoreScreen) a nápovědy (kapitola O aplikaci)
      v Androidu + do Android README.
- [ ] Responzivita: ověřit, jak se Android aplikace chová na tabletu
      a na šířku (Compose je zatím jeden sloupec); případně přidat
      dvousloupcové seznamy situací podle webu. Trénink i tam jeden
      sloupec.
- [ ] Sjednotit umístění „Ukončit test": web vpravo nahoře, Android
      dole — rozhodnout jedno místo pro obě platformy.
- [ ] Verze: po portu sjednotit `APP_VERSION` (Android 1.12.0 → 1.15.0)
      a changelog.
- [ ] Drobnost (jen web, ne parita): třídy `.profile-chip` a
      `.badges-row` v `styles.css` se nikde nepoužívají — profily
      a odznaky se otevírají ze spodního menu. Při úklidu smazat.
- [ ] Design 1.15.2: barevné akcenty karet podle kategorie, větší
      ilustrace situací, výraznější ikony spodního menu s plnou
      výplní aktivní položky, teplejší domov s větším Samem,
      SVG ikony kategorií místo emoji.

## Verze 1.18.0 beta (nový vzhled, úvodní obrazovka, rodičovský PIN)

- Nový vzhled podle schváleného návrhu (Jiří 10. 12. 2026 18:58): design
  tokeny v `src/lib/theme.ts` (`DESIGN_TOKENS_180`, `LINE_COLORS` — text
  min. 17 px, tlačítka min. 56 px, radius 22 px, přechody max. 0,15 s),
  paleta v `src/styles.css`, písmo Nunito + Nunito Sans (Google Fonts
  v `index.html`, fallback system-ui). Tmavý režim v nové paletě,
  vlastní barvy rodiče fungují dál (nová paleta je výchozí, ne náhrada).
- Sam jako SVG symbol z návrhu (`src/components/SamMascot.tsx`, přesný
  markup) na landingu a na úvodní obrazovce; starý maskot
  (`public/mascot.svg`) zůstává tam, kde byl. Ikony v rozcestnících,
  taháku a brzdách hovoru jsou vlastní SVG (`src/components/MenuIcons.tsx`)
  místo emoji. Texty, pravidla o „už jede", pojistky AI ani logika se
  nemění — mění se jen vzhled.
- Trénink: `StepsBar` jako proužek kroků, odpovědi s písmeny A / B / C
  (`.opt-key`), „✕ Ukončit test" jako viditelný pilulkový knoflík vpravo
  nahoře. Tahák: dlaždice čísel (`.number-tiles`) se stálými barvami
  linek. Profily: cesta pokroku (`.profile-journey`) z reálného pokroku,
  dětský režim (jen přepnutí) vs. rodičovský režim (správa). Nastavení:
  klidný režim první v rozcestníku (přepínač rovnou v hubu).
- Úvodní obrazovka (`src/components/IntroScreen.tsx`, `src/lib/intro.ts`,
  klíč `mz_intro_acknowledged` s verzí 1.18.0): jen při prvním spuštění,
  bez potvrzení se dál nejde; potvrzení jen lokálně (backend nemá vhodný
  mechanismus pro poznámku k účtu — při přihlášení jinde se ukáže znovu);
  znovu v nápovědě (Začínáme → „Úvodní informace").
- Rodičovský PIN (`src/lib/parentPin.ts`, `src/components/ParentPinScreen.tsx`):
  „Více" a vše pod ním je za PINem (4 číslice, SHA-256 + sůl, jen
  v zařízení); po 5 špatných pokusech pauza 30 s; odemčení jen do zavření
  aplikace (sessionStorage); zapomenutý PIN jen přes přihlášení
  k rodičovskému účtu (ověření přes `GET /api/auth/me`), bez účtu jen
  vymazání dat aplikace. Trénink, tahák a profily v dětském režimu bez PINu.
- Verze 1.18.0 beta: `package.json`, `src/data/changelog.ts`,
  `CHANGELOG.md`, `DESIGN.md`, `version.json` (APK 1.18.0, versionCode 16).
  APK 1.18.0 zatím není postavená — `APK_PROVENANCE.fileSha256` je prázdný
  a doplní se po buildu; stránka APK to říká na rovinu. Nasazení na VPS
  se nedělá — čeká se na 1.18.0, pak se nasadí 1.17.0 + 1.18.0 najednou
  (viz `DEPLOY-1.18.0.md`).

## Verze 1.17.0 beta (BYOAI endpoint, všichni free poskytovatelé, tabulka modelů)

- Kanonický katalog `src/lib/aiProviderCatalog.ts` — jediný zdroj pravdy
  pro nastavení, nápovědu i podmínky: poskytovatel, modely, base URL,
  trénuje (ano / ne / záleží na modelu / neověřeno), vhodnost pro běžné
  používání, limity zdarma, karta. „Neověřeno" se nikdy netváří jako
  „netrénuje". Stejná data vykresluje komponenta `AiProviderTable`
  v nastavení AI (pod volbou poskytovatele), v nápovědě (kategorie AI
  dispečer) i v podmínkách (bod 8.7).
- `AiProvider` rozšířen: gemini / groq / cloudflare / openrouter / zai /
  sambanova / nvidia / cohere / ovh / custom / off. Výchozí zdarma jen
  Groq a Cloudflare (oba netrénují). `AiSettings`: klíče a modely pro
  každého poskytovatele, `cloudflareAccountId`, `customBaseUrl` /
  `customApiKey` / `customModel`, `trainingAckProviders` (potvrzení
  rodiče u poskytovatele, který může trénovat). `validateAi`
  v `storageValidator.ts` nová pole propouští, neznámého poskytovatele
  vrátí na gemini.
- Dispatcher `askAi()` v `aiProviders.ts`: Groq a OpenRouter beze změny;
  nově Cloudflare (base URL s ID účtu, náhradní model při 404),
  předvolby Z.ai / SambaNova / NVIDIA / Cohere / OVHcloud přes obecnou
  OpenAI-kompatibilní cestu a `askCustom()` pro libovolný endpoint
  (base_url + klíč + model, klíč jen v zařízení, nikdy na server).
  OVHcloud jde i bez klíče (anonymně, hlavička Authorization se pak
  neposílá). Redakce, validace odpovědi i tichý fallback beze změny.
- `SettingsAi.tsx`: poskytovatelé ve dvou skupinách (výchozí zdarma /
  volitelné), tabulka modelů přímo pod volbou, karta vybraného
  poskytovatele s trénováním / použitím / limity a potvrzením rodiče
  (bez něj nejde test ani zapnutí), pole ID účtu Cloudflare, adresa
  + klíč + model vlastního endpointu, model jde přepsat u každého
  poskytovatele. Serverová volba: nově cloudflare a nvidia; u gemini /
  nvidia / openrouter varování, že můžou trénovat a běží jen se souhlasem.
- Nápověda (`HelpAi`): tabulka modelů, návody Cloudflare (ID účtu +
  token) a vlastní endpoint, ostatní volitelní poskytovatelé shrnutí
  s odkazem na tabulku. Podmínky (`TermsScreen` 8.1–8.2, 8.6–8.8):
  výchozí Groq/Cloudflare, tabulka modelů, text o čtení dat a zvážení
  rodiče, bez free tieru OpenAI/Claude/Grok/DeepSeek/Mistral.
- Backend 1.17.0: `server/aiServer.mjs` — nově Cloudflare (model
  `@cf/openai/gpt-oss-20b`, náhradní `@cf/meta/llama-3.1-8b-instruct-fp8`,
  klíč `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`) a NVIDIA
  (model `nvidia/nemotron-3.5-lightning-30b-a3b`, klíč `NVIDIA_API_KEY`,
  jen prototypování, trénuje — serverová cesta jen se souhlasem).
  `server.mjs`: `AI_PROVIDERS` rozšířeno o cloudflare a nvidia.
  `DEPLOY-1.16.0.md` přejmenován na `DEPLOY-1.17.0.md` (nové env názvy,
  bez hodnot). Nasazení na VPS se nedělá — čeká na Jiřího.
- Verze 1.17.0 beta: `package.json`, `src/data/changelog.ts`,
  `CHANGELOG.md`, `DESIGN.md`, `version.json` (APK 1.17.0, versionCode 15).
  APK 1.17.0 zatím není postavená — `APK_PROVENANCE.fileSha256` je prázdný
  a doplní se po buildu; stránka APK to říká na rovinu.

## Verze 1.16.0 beta (Groq, OpenRouter, serverová cesta AI)

- Přímá cesta: nový modul `src/lib/aiProviders.ts` — `askAi()` dispatcher
  nad Gemini (`askGemini` v `ai.ts` beze změny), Groq a OpenRouter
  (OpenAI-kompatibilní chat completions, klíč v `Authorization: Bearer`,
  nikdy v URL). Groq: primární `openai/gpt-oss-20b`, při 404 náhradní
  `openai/gpt-oss-120b` (oba Production, ověřeno z oficiálního katalogu
  10. 12. 2026; `qwen/qwen3-32b` v katalogu není a nepoužívá se).
  OpenRouter: `openrouter/free` (router vybere free model) + hlavičky
  `HTTP-Referer` a `X-Title`. Timeout 10 s jako u Gemini; mapování chyb
  400/403/429 stejné (`aiTestResultFromError` v `aiConnection.ts`).
- `AiSettings` rozšířeno: `provider` gemini/groq/openrouter/off,
  `groqApiKey`/`openRouterApiKey`, `groqModel`/`openRouterModel`,
  `lastVerifiedProvider`, serverová pole `serverMode`/`serverProvider`/
  `apiBase`/`serverConsent`/`chatgptConnected`. `validateAi`
  v `storageValidator.ts` nová pole propouští, neznámého poskytovatele
  vrátí na gemini (zpětná kompatibilita s 1.15.6).
- `SettingsAi.tsx`: výběr poskytovatele (tlačítka se stavem klíče),
  klíč + test připojení s důvodem pro aktivního poskytovatele, stav
  ukazuje aktivního poskytovatele a model. Serverová sekce: adresa
  backendu, přepínač serverového dispečera, volba serverového
  poskytovatele (groq/openrouter/gemini/chatgpt), účet rodiče
  (registrace/přihlášení/odhlášení/reset — poctivě: e-mail zatím neběží),
  souhlas zákonného zástupce, výmaz účtu a dat ze serveru, připojení/
  odpojení ChatGPT účtu.
- Hovory (`CallScreen`, `FreeCallScreen`) jdou přes `askAiSmart`
  (`src/lib/serverAi.ts`): když je serverová cesta použitelná (zapnutá
  + souhlas + session), zkusí nejdřív server, jinak přímou cestu;
  při selhání čehokoli tichý fallback na předpřipraveného dispečera.
  `canStartFreeCall` pouští i serverovou cestu.
- Nápověda (`HelpAi`): návody na klíč Groq i OpenRouter s poctivými
  limity, serverová cesta, ChatGPT (jen Plus/Pro, limited trial)
  a Claude (přes účet nejde). Podmínky (`TermsScreen` 8.1–8.6, 9.2):
  tři poskytovatelé, serverová cesta, registrace dobrovolná, reset
  hesla e-mailem zatím neběží.
- Backend 1.16.0: `server/auth.mjs` (scrypt hash, session token —
  v DB jen SHA-256, reset token 1 h), `server/aiServer.mjs` (serverová
  redakce + validace, volání Groq/OpenRouter/Gemini/ChatGPT Responses
  API s `store:false, stream:true`), `server/chatgpt.mjs` (SIWC:
  authorize `auth.openai.com/api/accounts/authorize`, token
  `…/api/accounts/oauth/token`, scope včetně
  `chatgpt.tokens.use.direct`, `dynamic_agent_client` + vydané
  `client_id`, JWKS ověření ID tokenu, tokeny šifrované AES-256-GCM
  když je `CHATGPT_TOKEN_KEY`). Endpointy: `/api/auth/*`, `/api/consent`,
  `/api/account/delete`, `/api/ai/chat` (401/403/429), `/api/oauth/chatgpt/*`.
- SIWC odchylka (ověřeno živě z oficiálních docs 10. 12. 2026):
  open-source postup počítá s loopback callbackem na 127.0.0.1, ne
  s hostovaným callbackem — hostovaná cesta je limited trial a vyžaduje
  schválení OpenAI. Kód hostovaný callback implementuje, ale dokud
  OpenAI hostovaný redirect nepotvrdí, připojení ChatGPT účtu nemusí
  fungovat. Živý test SIWC s reálným účtem neproběhl (není účet
  ani schválení).
- Verze 1.16.0 beta: `package.json`, `src/data/changelog.ts`,
  `CHANGELOG.md`, `DESIGN.md`, `version.json` (APK 1.16.0, versionCode 14).
  APK 1.16.0 zatím není postavená — `APK_PROVENANCE.fileSha256` je prázdný
  a doplní se po buildu; stránka APK to říká na rovinu.
