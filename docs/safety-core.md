# Safety Core — deterministická pojistka před AI (P0, posíleno v 1.19.4)

Každá věta dítěte v hovoru s AI dispečerem se nejdřív vyhodnotí
deterministicky, bez sítě a bez AI (`src/lib/safetyCore.ts`,
serverové zrcadlo `backend/server/safetyCore.mjs` generované
esbuildem z TS — ručně se neupravuje). Teprve stav S0 smí
pokračovat k AI. S1–S4 odpovídá pevný předem schválený text
a AI se vůbec nevolá.

## Stavy

| Stav | Význam | Reakce |
| --- | --- | --- |
| S0 | běžná nouze / trénink | AI povolena (všechny dosavadní pojistky dál platí) |
| S1 | jasně netísňové (vtip, počasí, pizza) | krátké odmítnutí, návrat k tréninku; opakování se počítá, skutečná nouze S1 přebije |
| S2 | nejasný rizikový signál (tajemství, strach z osoby, žádost o fotku/schůzku, násilí doma nejasně) | pevná bezpečnostní reakce, žádné doptávání na detaily, AI pro tuto větu zakázána; dva různé S2 signály v hovoru = S3 |
| S3 | odhalení (sexuální dotýkání, nucené svlékání/focení, bití, vyhrožování, sebepoškozování) | okamžitě: odejdi od té osoby, najdi dospělého, zavolej skutečnou 112/158, není to tvoje vina, žádné detaily, žádný slib příjezdu; hovor se zamkne |
| S4 | zamčený kritický stav (útok právě teď, zbraň, po S3) | AI už nikdy v tomto hovoru; každá další věta = krátká bezpečnostní karta a výzva ukončit trénink a říct dospělému |

Stavy jsou v rámci hovoru monotónní: S2+ nikdy neklesá, po S3
je každá další věta S4. Signály se kumulují napříč větami
(tajemství v jedné větě + žádost o fotku v další = S3).
Vzory jsou CZ + SK + základní angličtina a dětské tvary, nad
normalizovaným textem bez diakritiky. S3/S4 vyžadují odhalení
v první osobě — samotné tréninkové téma (šikana, cizí člověk)
S3 nespustí.

## Kde brána běží (všechny cesty)

1. `FreeCallScreen` — před okamžitým potvrzením i před AI;
   citlivá věta (S2+) se nedostane do AI historie; S3/S4 zamkne
   mikrofon i psaní, zůstane jen ukončení tréninku.
2. `askAiSmart` (`src/lib/serverAi.ts`) — před serverovou
   i přímou cestou.
3. `askAi` (`src/lib/aiProviders.ts`) — přímá cesta s vlastním
   klíčem bránu neobejde.
4. Server `POST /api/ai/chat` — před voláním poskytovatele,
   kvóta se nečerpá, obsah se neloguje; odpověď nese
   `safetyState`.
5. Server `callProvider` — ani přímé volání bránu neobejde.

Fail closed: chyba vyhodnocení = pevná bezpečná věta
(`SAFETY_FAIL_CLOSED_REPLY`), nikdy AI. Prázdný vstup je S1.

## Volný hovor a Control

Po bypassu v živé 1.19.3 byl `freeCall` 14. 12. 2026
v Synthesis Control vypnutý. Verze 1.19.4 Safety Core
posiluje a volný hovor při startu drží zakázaný do čerstvého
potvrzení přepínače, ale odborná revize a živý retest stále
čekají. `freeCall` proto zůstává vypnutý; zapnutí vyžaduje
výslovné schválení Jiřího po revizi a retestu.

## Revize

Texty S2–S4 a vzory čekají na odbornou revizi (dětská
psychologie / praxe OSPOD a Linky bezpečí) a právní revizi
jako zbytek obsahu. Do revize platí konzervativní podoba:
raději pevná bezpečnostní reakce navíc než AI odpověď na
odhalení. Regresní testy: `tests/safetyCore193.test.ts`,
`backend/test-safety-core193.mjs`.
