#!/usr/bin/env python3
"""Generuje odlišné ikony PWA a APK pro Bezpečně se Samem (1.20.0).

Obě ikony nesou Sama (hlava + ramena podle public/avatars/sam.svg:
modrá uniforma a čepice dispečera, sluchátka, červený kříž), ale
na ploše telefonu se nesmí plést (duplicitní ikony, 14. 12. 2026):

- PWA/web: světlé pozadí #E3EEF9, zelený odznak „WEB",
  manifest short_name „Se Samem Web".
- APK/Android: výrazné tmavě modré pozadí (gradient #1E4E7E →
  #2B6CB0), oranžový odznak „APK", launcher label „Se Samem APK".

Skript zapisuje všechny kopie, které v pracovním stromu existují:
PWA i plain public/icons, prezentační web (všechny kopie) a
Android launcher ikony ve všech hustotách vč. adaptive foreground.
Kreslí se ve 4× supersamplingu a zmenšuje Lanczosem.
"""
from PIL import Image, ImageDraw, ImageFont
import os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SS = 4  # supersampling

NAVY = (30, 78, 126, 255)       # #1E4E7E
BLUE = (43, 108, 176, 255)      # #2B6CB0
LIGHT = (227, 238, 249, 255)    # #E3EEF9
SKIN = (255, 217, 179, 255)     # #FFD9B3
ORANGE = (233, 161, 59, 255)    # #E9A13B
RED = (214, 69, 69, 255)        # #D64545
TEAL = (31, 122, 104, 255)      # #1F7A68
WHITE = (255, 255, 255, 255)


def _lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(4))


def rr(d, box, radius, **kw):
    """rounded_rectangle s poloměrem oříznutým na velikost boxu
    (malé ikony 16 px by jinak v PIL padaly)."""
    w = box[2] - box[0]
    h = box[3] - box[1]
    r = int(min(radius, w / 2 - 1, h / 2 - 1))
    if r < 1:
        d.rectangle(box, fill=kw.get("fill"))
    else:
        d.rounded_rectangle(box, radius=r, **kw)


def draw_sam(d, cx, cy, r):
    """Sam (hlava + ramena) se středem hlavy (cx, cy), poloměr hlavy r."""
    u = r / 44.0  # avatar viewBox: hlava r=44

    def X(v):
        return cx + (v - 100) * u

    def Y(v):
        return cy + (v - 92) * u

    outline = max(2, int(5 * u))
    # ramena — modrá uniforma
    rr(d, [X(40), Y(140), X(160), Y(196)], radius=int(26 * u),
                        fill=BLUE, outline=NAVY, width=outline)
    # bílý kruh s červeným křížem na uniformě
    d.ellipse([X(86), Y(154), X(114), Y(182)], fill=WHITE)
    w = max(2, int(6 * u))
    d.line([X(100), Y(159), X(100), Y(177)], fill=RED, width=w)
    d.line([X(91), Y(168), X(109), Y(168)], fill=RED, width=w)
    # hlava
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=SKIN,
              outline=NAVY, width=outline)
    # čepice dispečera (horní část hlavy) + kšilt + oranžový knoflík
    d.pieslice([cx - r, cy - r, cx + r, cy + r], start=180, end=360, fill=BLUE)
    d.chord([cx - r, cy - r, cx + r, cy + r], start=180, end=360,
            outline=NAVY, width=outline)
    d.rectangle([X(54), Y(80), X(146), Y(90)], fill=NAVY)
    d.ellipse([X(93), Y(47), X(107), Y(61)], fill=ORANGE, outline=NAVY,
              width=max(2, int(4 * u)))
    # sluchátka
    d.arc([X(58), Y(50), X(142), Y(134)], start=180, end=360,
          fill=NAVY, width=max(2, int(6 * u)))
    rr(d, [X(50), Y(84), X(66), Y(112)], radius=int(7 * u),
                        fill=BLUE, outline=NAVY, width=outline)
    rr(d, [X(134), Y(84), X(150), Y(112)], radius=int(7 * u),
                        fill=BLUE, outline=NAVY, width=outline)
    # oči, tváře, úsměv, mikrofon
    for ex in (84, 116):
        d.ellipse([X(ex - 4), Y(96), X(ex + 4), Y(106)], fill=NAVY)
    for cheek in (72, 128):
        d.ellipse([X(cheek - 7), Y(108), X(cheek + 7), Y(118)],
                   fill=(244, 168, 140, 255))
    d.arc([X(86), Y(104), X(114), Y(126)], start=15, end=165,
          fill=NAVY, width=max(2, int(5 * u)))
    d.line([X(142), Y(110), X(142), Y(122), X(126), Y(126)],
           fill=NAVY, width=max(2, int(4 * u)), joint="curve")
    d.ellipse([X(119), Y(121), X(131), Y(133)], fill=NAVY)


def draw_badge(d, cx, cy, text, fill, fg, scale):
    font = ImageFont.truetype(FONT, int(56 * scale))
    bbox = d.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    pad_x, pad_y = int(34 * scale), int(16 * scale)
    box = [cx - tw / 2 - pad_x, cy - th / 2 - pad_y,
           cx + tw / 2 + pad_x, cy + th / 2 + pad_y]
    rr(d, box, int((th / 2 + pad_y)), fill=fill,
                        outline=WHITE, width=max(2, int(7 * scale)))
    d.text((cx - tw / 2 - bbox[0], cy - th / 2 - bbox[1]), text,
           font=font, fill=fg)


def make_icon(size, variant, maskable=False, transparent_bg=False):
    """variant: 'pwa' (světlá + WEB) nebo 'apk' (tmavá + APK)."""
    S = size * SS
    if transparent_bg:
        img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    elif variant == "pwa":
        img = Image.new("RGBA", (S, S), LIGHT)
    else:
        img = Image.new("RGBA", (S, S), NAVY)
        px = img.load()
        for y in range(S):
            color = _lerp(NAVY, BLUE, y / max(1, S - 1))
            for x in range(0, S, 8):
                for dx in range(8):
                    if x + dx < S:
                        px[x + dx, y] = color
    d = ImageDraw.Draw(img)
    # obsah: maskable/adaptive drží bezpečnou zónu (střed ~80 %)
    content = 0.78 if maskable else 0.94
    if transparent_bg:
        # Adaptive foreground (QA C-20261214-03): celá kompozice
        # vč. odznaku musí být v bezpečné zóně 66/108, jinak ji
        # maska launcheru (kruh/čtverec MIUI) ořízne.
        content = 0.72
    scale = S / 512.0 * content
    cx = S / 2
    # světlý/tmavý kruh za Samem
    if not transparent_bg:
        halo_r = int(178 * scale)
        halo = WHITE if variant == "pwa" else (255, 255, 255, 46)
        overlay = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        od = ImageDraw.Draw(overlay)
        od.ellipse([cx - halo_r, S * 0.40 - halo_r, cx + halo_r, S * 0.40 + halo_r],
                   fill=halo)
        img.alpha_composite(overlay)
        d = ImageDraw.Draw(img)
    # Adaptive foreground: Sam výš a odznak nad spodní hranou
    # bezpečné zóny (dřív odznak na 0,885 ořezávala maska).
    draw_sam(d, cx, S * 0.36, int(100 * scale))
    badge_y = S * (0.75 if transparent_bg else 0.885)
    badge_scale = scale * (0.85 if transparent_bg else 1)
    if variant == "pwa":
        draw_badge(d, cx, badge_y, "WEB", TEAL, WHITE, badge_scale)
    else:
        draw_badge(d, cx, badge_y, "APK", ORANGE, NAVY, badge_scale)
    return img.resize((size, size), Image.LANCZOS)


def round_crop(img):
    size = img.width
    mask = Image.new("L", (size * SS, size * SS), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, size * SS, size * SS], fill=255)
    mask = mask.resize((size, size), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out


def save(img, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, "PNG")
    print("wrote", os.path.relpath(path, ROOT), img.width)


def main():
    pwa_icons = {
        "icon-192.png": make_icon(192, "pwa"),
        "icon-512.png": make_icon(512, "pwa"),
        "icon-512-maskable.png": make_icon(512, "pwa", maskable=True),
        "apple-touch-icon.png": make_icon(180, "pwa"),
    }
    for tree in ("maly-zachranar-pwa", "maly-zachranar"):
        base = os.path.join(ROOT, tree, "public", "icons")
        if os.path.isdir(os.path.join(ROOT, tree)):
            for name, img in pwa_icons.items():
                save(img.convert("RGB"), os.path.join(base, name))

    prezentace_icons = {
        "android-chrome-192x192.png": make_icon(192, "pwa"),
        "android-chrome-512x512.png": make_icon(512, "pwa"),
        "maskable-192x192.png": make_icon(192, "pwa", maskable=True),
        "maskable-512x512.png": make_icon(512, "pwa", maskable=True),
        "apple-touch-icon.png": make_icon(180, "pwa"),
        "favicon-16x16.png": make_icon(16, "pwa"),
        "favicon-32x32.png": make_icon(32, "pwa"),
    }
    for tree in ("maly-zachranar-pwa/prezentace", "maly-zachranar/prezentace",
                 "maly-zachranar-prezentace"):
        base = os.path.join(ROOT, tree)
        if os.path.isdir(base):
            for name, img in prezentace_icons.items():
                save(img.convert("RGB"), os.path.join(base, name))
            make_icon(48, "pwa").convert("RGB").save(
                os.path.join(base, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])
            print("wrote", os.path.join(tree, "favicon.ico"))

    # Android launcher: všechny hustoty + adaptive foreground.
    res = os.path.join(ROOT, "bezpecne-se-samem-android", "app", "src", "main", "res")
    if os.path.isdir(res):
        for density, size in (("mdpi", 48), ("hdpi", 72), ("xhdpi", 96),
                              ("xxhdpi", 144), ("xxxhdpi", 192)):
            icon = make_icon(size, "apk")
            save(icon.convert("RGB"),
                 os.path.join(res, f"mipmap-{density}", "ic_launcher.png"))
            save(round_crop(icon),
                 os.path.join(res, f"mipmap-{density}", "ic_launcher_round.png"))
        # Adaptive icon foreground ve VŠECH hustotách (108dp):
        # jen xxxhdpi na tabletu s density 320 (xhdpi) MIUI
        # launcher vykreslil jako prázdný bílý čtverec
        # (QA C-20261214-03, FAIL-1). Průhledné pozadí — barvu
        # pozadí drží values/ic_launcher_background.
        for density, size in (("mdpi", 108), ("hdpi", 162), ("xhdpi", 216),
                              ("xxhdpi", 324), ("xxxhdpi", 432)):
            save(make_icon(size, "apk", transparent_bg=True),
                 os.path.join(res, f"mipmap-{density}",
                              "ic_launcher_foreground.png"))


if __name__ == "__main__":
    main()
