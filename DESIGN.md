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
