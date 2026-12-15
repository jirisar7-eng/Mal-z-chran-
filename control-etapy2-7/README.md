# Synthesis Control — etapy 2–7 (balíčky, nenasazeno)

Balíčky po částech jako base64 tar.gz (konektor neumí binární
soubory), SHA-256 viz SHA256SUMS.txt, obsah a pořadí viz
MANIFEST.md. Dokumentace je kvůli limitu velikosti rozdělená
na dvě části:

```bash
cat dokumentace-screenshoty-etapy2-7.tar.gz.b64.part1 \
    dokumentace-screenshoty-etapy2-7.tar.gz.b64.part2 \
  > dokumentace-screenshoty-etapy2-7.tar.gz.b64
base64 -d dokumentace-screenshoty-etapy2-7.tar.gz.b64 \
  > dokumentace-screenshoty-etapy2-7.tar.gz
base64 -d synthesis-control-etapy2-7.tar.gz.b64 > synthesis-control-etapy2-7.tar.gz
base64 -d backend-sam-etapy2-7.tar.gz.b64 > backend-sam-etapy2-7.tar.gz
sha256sum -c SHA256SUMS.txt
```

Stav LOCAL_TESTED (Control 103/103, backend relevantní 44/44),
produkce NOT_VERIFIED, BLOCKED trvá. Verze nezvýšeny (Control
1.20.8, backend/web 1.20.7, APK 1.20.4). Nasazení až po
výslovném schválení; pořadí backend dřív/společně, pak Control.
Žádná tajemství ani údaje o VPS tu nejsou.
