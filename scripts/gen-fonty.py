#!/usr/bin/env python3
"""Regenerace self-hostovaných písem Nunito + Nunito Sans.

Zdroj: oficiální repozitář google/fonts, připnutý commit níže
(ofl/nunito, ofl/nunitosans). Licence SIL OFL 1.1 — texty se
stáhnou do public/fonts/OFL-*.txt a metadata o copyrightu/licenci
zůstanou i ve woff2. Výstup: variabilní woff2 subsety
(latin + latin-ext, wght 400-900) do src/assets/fonts/.

Použití: python3 scripts/gen-fonty.py   (potřebuje fontTools + brotli)
"""
import os
import subprocess
import sys
import urllib.request

COMMIT = "97b86ff6f36da243cc5de16185f9e82eebec2970"
BASE = f"https://raw.githubusercontent.com/google/fonts/{COMMIT}/ofl"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
UNICODES = (
    "U+0000-00FF,U+0100-024F,U+2000-206F,U+2070-209F,U+20A0-20BF,"
    "U+2100-214F,U+2190-21FF,U+2200-22FF,U+2300-23FF,U+2500-25FF,"
    "U+2600-27BF,U+FE00-FE0F,U+FEFF,U+FF0B,U+FFFD"
)
# (url cesta, výstup woff2, osy pro instancer, OFL zdroj, OFL výstup)
FONTS = [
    ("nunito/Nunito%5Bwght%5D.ttf", "nunito.woff2",
     {"wght": (400, 900)}, "nunito/OFL.txt", "OFL-Nunito.txt"),
    ("nunitosans/NunitoSans%5BYTLC%2Copsz%2Cwdth%2Cwght%5D.ttf",
     "nunito-sans.woff2",
     {"wght": (400, 900), "YTLC": 500, "opsz": 12, "wdth": 100},
     "nunitosans/OFL.txt", "OFL-NunitoSans.txt"),
]


def main() -> int:
    from fontTools import ttLib
    from fontTools.varLib.instancer import instantiateVariableFont

    fonts_dir = os.path.join(ROOT, "src", "assets", "fonts")
    public_fonts = os.path.join(ROOT, "public", "fonts")
    os.makedirs(fonts_dir, exist_ok=True)
    os.makedirs(public_fonts, exist_ok=True)
    for src, out_name, axes, ofl_src, ofl_out in FONTS:
        tmp_ttf = os.path.join(fonts_dir, ".tmp-" + out_name + ".ttf")
        print(f"stahuju {BASE}/{src}")
        urllib.request.urlretrieve(f"{BASE}/{src}", tmp_ttf)
        font = ttLib.TTFont(tmp_ttf)
        instantiateVariableFont(font, axes, inplace=True)
        font.save(tmp_ttf)
        out = os.path.join(fonts_dir, out_name)
        subprocess.run(
            [sys.executable, "-m", "fontTools.subset", tmp_ttf,
             f"--output-file={out}", "--flavor=woff2",
             f"--unicodes={UNICODES}",
             "--layout-features=kern,liga,clig,calt,ccmp,locl,mark,mkmk,tnum",
             "--name-IDs=*", "--notdef-outline"],
            check=True,
        )
        os.remove(tmp_ttf)
        urllib.request.urlretrieve(
            f"{BASE}/{ofl_src}", os.path.join(public_fonts, ofl_out))
        print(f"{out_name}: {os.path.getsize(out)} B, licence {ofl_out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
