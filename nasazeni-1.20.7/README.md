# Balíčky nasazení 1.20.7

Backend, Synthesis Control a web 1.20.7; aplikace a APK
zůstávají 1.20.4/12008. Schéma backendu 16 (migrace
14→16: layout Puck editoru + admin override přepínačů,
idempotentní CREATE TABLE IF NOT EXISTS při startu).

Soubory `.tar.gz.b64` jsou base64 balíčky (konektor neumí
binární soubory ani release assets; plný web 45 MB se do
limitu snapshotu nevejde, proto je tu webový delta balíček
s 56 změněnými soubory proti webu 1.20.6 — plný web je
v Muse úložišti). Po dekódování ověřit `sha256sum -c
SHA256SUMS.txt` (řádka plného webu platí pro plný balíček
z Muse úložiště, delta má vlastní řádku).

Testy lokálně 15. 12. 2026: backend 352/352, Control
76/76, klient plain i PWA 140/140 souborů. Volný hovor,
safetyExit a sofieChat výchozí vypnuté. Odborná a právní
revize stále čekají, verdikt pro veřejnou betu BLOCKED.

Žádná tajemství ani údaje o serveru tu nejsou; .env a data
v balíčkách nejsou.
