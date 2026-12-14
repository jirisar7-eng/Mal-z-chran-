#!/usr/bin/env bash
# Optimalizace písniček pro menší APK a rychlejší stažení (14. 12. 2026).
#
# Původní MP3 ze Suno: ~192 kb/s CBR stereo 48 kHz + vložený obal
# 360x360, celkem 40 905 264 B (90 % velikosti APK 1.20.2).
# Překódování: LAME VBR -q:a 5 (~131 kb/s), bez obalu (-vn),
# ID3 metadata včetně komentáře o původu zachovaná (-map_metadata 0).
# Výsledek: 28 736 697 B (-29,7 %), délky skladeb beze změny.
# Původní soubory zůstávají v nasazovacím balíčku / Release 1.20.2
# (dist tarball a APK), kdyby bylo potřeba se vrátit ke kvalitě 192 kb/s.
#
# Použití: scripts/optimalizuj-audio.sh [adresář-s-mp3]
# Překóduje jen soubory s bitrate nad 150 kb/s, ostatní přeskočí,
# takže opakované spuštění kvalitu dál nesnižuje.
set -euo pipefail
DIR="${1:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/public/audio}"
for f in "$DIR"/*.mp3; do
  br=$(ffprobe -v error -show_entries format=bit_rate -of csv=p=0 "$f")
  if [ "$br" -le 150000 ]; then
    echo "přeskakuji $f ($br b/s)"
    continue
  fi
  tmp="$f.q5.mp3"
  ffmpeg -v error -y -i "$f" -vn -map_metadata 0 -codec:a libmp3lame -q:a 5 "$tmp"
  mv "$tmp" "$f"
  echo "hotovo $f"
done
du -sb "$DIR"
