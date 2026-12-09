#!/usr/bin/env python3
"""Generuje ikony PWA pro Malého záchranáře: modré pozadí (#2B6CB0),
bílý znak s červeným křížem a číslo 112. Maskable verze má obsah
v bezpečné zóně (středových 80 %)."""
from PIL import Image, ImageDraw, ImageFont
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "icons")
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
BLUE = (43, 108, 176, 255)
WHITE = (255, 255, 255, 255)
RED = (192, 57, 43, 255)


def draw_icon(size, maskable=False):
    img = Image.new("RGBA", (size, size), BLUE)
    d = ImageDraw.Draw(img)
    # obsah: bílý zaoblený čtverec uprostřed, v něm červený kříž, pod ním 112
    scale = size / 512.0
    margin = 0.20 if maskable else 0.12  # maskable: větší okraj = safe zone
    box = int(size * margin)
    side = size - 2 * box
    d.rounded_rectangle([box, box, box + side, box + side], radius=int(48 * scale), fill=WHITE)
    # červený kříž ve vrchní části bílého čtverce
    cx = size // 2
    cy = box + int(side * 0.32)
    arm = int(26 * scale)
    thick = int(52 * scale)
    d.rectangle([cx - arm, cy - thick, cx + arm, cy + thick], fill=RED)
    d.rectangle([cx - thick, cy - arm, cx + thick, cy + arm], fill=RED)
    # text 112
    font = ImageFont.truetype(FONT, int(92 * scale))
    text = "112"
    bbox = d.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text((cx - tw / 2 - bbox[0], box + side * 0.58), text, font=font, fill=BLUE)
    return img


for name, size, maskable in [
    ("icon-192.png", 192, False),
    ("icon-512.png", 512, False),
    ("icon-512-maskable.png", 512, True),
    ("apple-touch-icon.png", 180, False),
]:
    draw_icon(size, maskable).convert("RGB").save(os.path.join(OUT, name), "PNG")
    print("wrote", name, size)
