# Synthesis Control — etapy 2–7, balíčky po částech (15. 12. 2026)

Stav: LOCAL_TESTED. Control testy 103/103 (ověřeno i z rozbaleného
balíčku), relevantní backend testy 44/44. Produkční chování
NOT_VERIFIED, verdikt pro veřejnou betu BLOCKED trvá. Verze
NEZVÝŠENY: Control 1.20.8, backend/web 1.20.7, aplikace/APK
1.20.4. Nasazení NENÍ schválené; žádný release/deploy/merge.
freeCall, safetyExit ani převod profilů se nezapínají.

## Balíčky
1. `backend-sam-etapy2-7.tar.gz` — delta backendu Sama pro etapy
   (server.mjs, test-control-admin.mjs, package.json,
   verze-sluzeb.json, README, MANIFEST). Overlay do stromu
   backendu 1.20.7; .env a data/ se nemění.
2. `synthesis-control-etapy2-7.tar.gz` — celý nasaditelný strom
   Controlu (src/, test/, package.json, README,
   verze-sluzeb.json, Dockerfile, .env.example,
   docker-compose.example.yml, MANIFEST). Bez .env/data/node_modules.
3. `dokumentace-screenshoty-etapy2-7.tar.gz` — souhrny etap,
   46 screenshotů (jen ukázková data), reprodukční skripty,
   MANIFEST. Nenasazuje se.

SHA-256: viz SHA256SUMS.txt (`sha256sum -c SHA256SUMS.txt`).
Žádná tajemství, údaje o VPS, osobní ani dětská data v balíčcích
(grep sken před zabalením; v README Controlu je jen ukázkový
formát proměnné klíče bez hodnoty).

## Pořadí nasazení (až po výslovném schválení Jiřího)
Backend dřív nebo společně s Controlem, pak Control (migrace DB
při prvním startu, předem záloha DB). Dokumentace se nenasazuje.
