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
