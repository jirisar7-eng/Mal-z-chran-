#!/usr/bin/env python3
"""Jednotná sada ilustrací, avatarů a odznaků Bezpečně se Samem (1.20.0).

Všechny obrázky v aplikaci/PWA kreslí tento skript v jednom stylu
navazujícím na Sama: ploché tvary, tlusté obrysy #1E4E7E, paleta
modrá #2B6CB0 / světlá #E3EEF9 / oranžová #E9A13B / červená
#D64545 / zelená #1F7A68, klidné pozadí, žádná blikání ani
děsivé detaily. Každá ilustrace scénáře nese velký srozumitelný
symbol situace (plamen, kapka, auto, dveře…), avatary se liší
čepicí/příslušenstvím postavy, odznaky symbolem úspěchu.
Každý soubor má role="img" a český aria-label; v aplikaci je
obrázek vždy doplněk k textu, nikdy jediný nosič informace.
Zapisuje kopie do PWA i plain stromu.
"""
import os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
NAVY = "#1E4E7E"; BLUE = "#2B6CB0"; LIGHT = "#E3EEF9"; SKIN = "#FFD9B3"
ORANGE = "#E9A13B"; RED = "#D64545"; TEAL = "#1F7A68"; WHITE = "#FFFFFF"
SKY = "#BFE3F2"; SAND = "#F6D9A8"; GREEN = "#7FB069"; GREY = "#8FA6B8"


def person(x, y, s=1.0, shirt=BLUE, skin=SKIN, hair=NAVY):
    """Jednoduchá postava: hlava, tělo, ruce. (x,y)=střed hlavy."""
    return f"""
    <circle cx="{x}" cy="{y}" r="{17*s}" fill="{skin}"/>
    <path d="M{x-17*s} {y-4*s} A{17*s} {17*s} 0 0 1 {x+17*s} {y-4*s} Z" fill="{hair}"/>
    <circle cx="{x-6*s}" cy="{y+3*s}" r="{2.2*s}" fill="{NAVY}" stroke="none"/>
    <circle cx="{x+6*s}" cy="{y+3*s}" r="{2.2*s}" fill="{NAVY}" stroke="none"/>
    <path d="M{x-6*s} {y+9*s} Q{x} {y+14*s} {x+6*s} {y+9*s}" fill="none" stroke-width="{3*s}"/>
    <path d="M{x-20*s} {y+52*s} Q{x-20*s} {y+24*s} {x} {y+24*s} Q{x+20*s} {y+24*s} {x+20*s} {y+52*s} Z" fill="{shirt}"/>
    <path d="M{x-18*s} {y+34*s} L{x-30*s} {y+48*s} M{x+18*s} {y+34*s} L{x+30*s} {y+48*s}" fill="none" stroke-width="{7*s}"/>"""


def house(x=120, y=96, w=120, h=84, roof=RED, wall=WHITE):
    return f"""
    <rect x="{x-w/2}" y="{y-h/2+14}" width="{w}" height="{h-14}" rx="8" fill="{wall}"/>
    <path d="M{x-w/2-12} {y-h/2+18} L{x} {y-h/2-22} L{x+w/2+12} {y-h/2+18} Z" fill="{roof}"/>
    <rect x="{x-14}" y="{y+6}" width="28" height="{h/2-6}" rx="6" fill="{BLUE}"/>
    <circle cx="{x+8}" cy="{y+26}" r="3.5" fill="{ORANGE}" stroke="none"/>
    <rect x="{x-w/2+14}" y="{y-16}" width="26" height="26" rx="6" fill="{SKY}"/>
    <rect x="{x+w/2-40}" y="{y-16}" width="26" height="26" rx="6" fill="{SKY}"/>"""


def car(x=120, y=112, body=ORANGE):
    return f"""
    <path d="M{x-62} {y+18} L{x-48} {y-16} Q{x-44} {y-26} {x-30} {y-26} L{x+30} {y-26} Q{x+44} {y-26} {x+48} {y-16} L{x+62} {y+18} Z" fill="{body}"/>
    <rect x="{x-70}" y="{y+14}" width="140" height="26" rx="12" fill="{body}"/>
    <rect x="{x-36}" y="{y-20}" width="30" height="24" rx="6" fill="{SKY}"/>
    <rect x="{x+6}" y="{y-20}" width="30" height="24" rx="6" fill="{SKY}"/>
    <circle cx="{x-42}" cy="{y+42}" r="13" fill="{NAVY}"/><circle cx="{x+42}" cy="{y+42}" r="13" fill="{NAVY}"/>
    <circle cx="{x-42}" cy="{y+42}" r="5" fill="{WHITE}" stroke="none"/><circle cx="{x+42}" cy="{y+42}" r="5" fill="{WHITE}" stroke="none"/>
    <circle cx="{x-58}" cy="{y+24}" r="6" fill="#FFE9A8" stroke="none"/><circle cx="{x+58}" cy="{y+24}" r="6" fill="#FFE9A8" stroke="none"/>"""


def flame(x, y, s=1.0):
    return f"""
    <path d="M{x} {y-52*s} C{x+8*s} {y-30*s} {x+34*s} {y-22*s} {x+34*s} {y+8*s} A{34*s} {34*s} 0 1 1 {x-34*s} {y+8*s} C{x-34*s} {y-16*s} {x-14*s} {y-24*s} {x-10*s} {y-42*s} C{x-2*s} {y-32*s} {x+4*s} {y-30*s} {x+6*s} {y-38*s} C{x+8*s} {y-44*s} {x+4*s} {y-48*s} {x} {y-52*s} Z" fill="{ORANGE}"/>
    <path d="M{x} {y-14*s} C{x+14*s} {y} {x+18*s} {y+8*s} {x+18*s} {y+18*s} A{18*s} {18*s} 0 1 1 {x-18*s} {y+18*s} C{x-18*s} {y+4*s} {x-6*s} {y-4*s} {x} {y-14*s} Z" fill="{RED}"/>"""


def drop(x, y, s=1.0, color=RED):
    return f'<path d="M{x} {y-46*s} C{x+24*s} {y-12*s} {x+36*s} {y+6*s} {x+36*s} {y+22*s} A{36*s} {36*s} 0 1 1 {x-36*s} {y+22*s} C{x-36*s} {y+6*s} {x-24*s} {y-12*s} {x} {y-46*s} Z" fill="{color}"/><path d="M{x-16*s} {y+22*s} A{18*s} {18*s} 0 0 0 {x-2*s} {y+40*s}" fill="none" stroke="{WHITE}" stroke-width="{6*s}"/>'

def phone(x, y, s=1.0, badge=None, badge_color=TEAL):
    b = ""
    if badge:
        b = f'<rect x="{x-34*s}" y="{y+18*s}" width="{68*s}" height="{30*s}" rx="{15*s}" fill="{badge_color}"/><text x="{x}" y="{y+40*s}" font-family="DejaVu Sans, sans-serif" font-size="{20*s}" font-weight="bold" fill="{WHITE}" text-anchor="middle" stroke="none">{badge}</text>'
    return f"""
    <rect x="{x-36*s}" y="{y-58*s}" width="{72*s}" height="{116*s}" rx="{14*s}" fill="{NAVY}"/>
    <rect x="{x-28*s}" y="{y-44*s}" width="{56*s}" height="{82*s}" rx="{8*s}" fill="{WHITE}"/>
    <circle cx="{x}" cy="{y-18*s}" r="{16*s}" fill="{SKIN}"/>
    <path d="M{x-16*s} {y-22*s} A{16*s} {16*s} 0 0 1 {x+16*s} {y-22*s} Z" fill="{BLUE}"/>
    <path d="M{x-18*s} {y+16*s} Q{x} {y-2*s} {x+18*s} {y+16*s} Z" fill="{BLUE}"/>
    {b}"""


SCENES = {
    "fire.svg": ("Požár v kuchyni", f"""
        <rect x="34" y="96" width="172" height="52" rx="10" fill="{WHITE}"/>
        <rect x="72" y="84" width="96" height="16" rx="6" fill="{NAVY}"/>
        <path d="M84 58 L84 84 L156 84 L156 58 Z" fill="{GREY}"/>
        {flame(120, 40, 0.72)}"""),
    "gas.svg": ("Zápach plynu — sporák a otevřené okno", f"""
        <rect x="140" y="24" width="72" height="72" rx="10" fill="{SKY}"/>
        <path d="M176 24 L176 96 M140 60 L212 60" fill="none" stroke-width="5"/>
        <rect x="30" y="104" width="110" height="48" rx="10" fill="{WHITE}"/>
        <circle cx="58" cy="122" r="11" fill="{NAVY}"/><circle cx="104" cy="122" r="11" fill="{NAVY}"/>
        <path d="M52 92 C44 78 60 70 52 54 M86 92 C78 78 94 70 86 54 M118 92 C110 78 126 70 118 54" fill="none" stroke="{TEAL}" stroke-width="7"/>"""),
    "bourka.svg": ("Bouřka a voda u domu", f"""
        {house(84, 104, 104, 76)}
        <path d="M150 30 a30 24 0 1 1 34 22 a24 20 0 1 1 -14 34 L138 86 a24 20 0 0 1 12-56z" fill="{GREY}"/>
        <path d="M168 84 L146 122 L166 122 L150 152" fill="{ORANGE}"/>
        <path d="M16 160 C44 148 72 172 100 160 C128 148 156 172 184 160 C200 153 216 158 228 164" fill="none" stroke="{BLUE}" stroke-width="8"/>"""),
    "injury.svg": ("Úraz kamaráda", f"""
        {person(120, 62, 1.25)}
        <rect x="90" y="36" width="60" height="18" rx="9" fill="{SAND}" transform="rotate(-8 120 45)"/>
        <circle cx="112" cy="44" r="3.5" fill="{RED}" stroke="none"/><circle cx="128" cy="42" r="3.5" fill="{RED}" stroke="none"/>"""),
    "accident.svg": ("Dopravní nehoda", f"""
        {car(104, 100, ORANGE)}
        <path d="M196 44 L182 66 M208 58 L190 72 M184 32 L176 54" stroke="{RED}" stroke-width="7" fill="none"/>
        <circle cx="200" cy="96" r="17" fill="{RED}"/><path d="M192 88 L208 104 M208 88 L192 104" stroke="{WHITE}" stroke-width="6" fill="none"/>"""),
    "burn.svg": ("Popálenina — ruka pod studenou vodou", f"""
        <path d="M70 30 L70 62 Q70 74 84 74 L150 74" fill="none" stroke="{GREY}" stroke-width="16"/>
        <path d="M138 74 L138 92" stroke="{SKY}" stroke-width="10" fill="none"/>
        <path d="M96 148 Q92 112 118 104 L168 92 Q182 90 182 104 Q182 128 150 140 L118 152 Q100 156 96 148Z" fill="{SKIN}"/>
        <circle cx="150" cy="112" r="13" fill="{RED}" opacity="0.55" stroke="none"/>
        {drop(138, 116, 0.42, BLUE)}"""),
    "bleeding.svg": ("Silné krvácení — kapesník na ráně", f"""
        {drop(84, 88, 1.0)}
        <rect x="132" y="66" width="76" height="62" rx="14" fill="{WHITE}" transform="rotate(8 170 97)"/>
        <path d="M170 80 L170 112 M154 96 L186 96" stroke="{RED}" stroke-width="9" fill="none"/>"""),
    "choking.svg": ("Člověk se dusí a kašle", f"""
        {person(104, 66, 1.3)}
        <path d="M150 44 C166 36 178 44 184 58 M146 70 C164 66 178 74 186 88" fill="none" stroke="{TEAL}" stroke-width="7"/>
        <circle cx="192" cy="118" r="20" fill="{ORANGE}"/><path d="M192 106 L192 124 M184 116 L192 126 L200 116" stroke="{WHITE}" stroke-width="6" fill="none"/>"""),
    "drowning.svg": ("Člověk ve vodě u břehu", f"""
        <circle cx="120" cy="62" r="24" fill="{SKIN}"/>
        <path d="M96 58 A24 24 0 0 1 144 58 Z" fill="{NAVY}"/>
        <path d="M84 108 Q66 84 84 66 M156 108 Q174 84 156 66" fill="none" stroke-width="11"/>
        <path d="M8 116 C36 102 64 130 92 116 C120 102 148 130 176 116 C196 106 216 112 232 120 L232 172 L8 172 Z" fill="{BLUE}" opacity="0.85"/>
        <path d="M8 142 C36 130 64 154 92 142 C120 130 148 154 176 142 C196 134 216 140 232 146" fill="none" stroke="{WHITE}" stroke-width="6"/>
        <circle cx="196" cy="70" r="24" fill="{WHITE}"/><path d="M180 54 A24 24 0 0 1 212 54 L204 66 A14 14 0 0 0 188 66Z M180 86 A24 24 0 0 0 212 86 L204 74 A14 14 0 0 1 188 74Z" fill="{RED}"/>"""),
    "allergy.svg": ("Červené skvrny na tváři", f"""
        {person(96, 68, 1.35)}
        <circle cx="78" cy="82" r="8" fill="{RED}" opacity="0.6" stroke="none"/>
        <circle cx="114" cy="78" r="6" fill="{RED}" opacity="0.6" stroke="none"/>
        <g fill="{ORANGE}"><circle cx="186" cy="44" r="15"/><circle cx="162" cy="62" r="15"/><circle cx="210" cy="62" r="15"/><circle cx="172" cy="86" r="15"/><circle cx="200" cy="86" r="15"/></g>
        <circle cx="186" cy="66" r="13" fill="#FFE9A8"/>
        <path d="M186 96 L186 150" stroke="{GREEN}" stroke-width="8" fill="none"/>"""),
    "fracture.svg": ("Člověk spadl ze žebříku", f"""
        <path d="M52 24 L52 156 M96 24 L96 156 M52 52 L96 52 M52 84 L96 84 M52 116 L96 116" fill="none" stroke="{GREY}" stroke-width="9"/>
        {person(162, 78, 1.05)}
        <path d="M138 140 L196 140" stroke="{RED}" stroke-width="8" fill="none"/>
        <path d="M196 128 L208 140 L196 152" fill="none" stroke="{RED}" stroke-width="7"/>"""),
    "seizure.svg": ("Člověk leží na zemi", f"""
        <ellipse cx="116" cy="132" rx="76" ry="20" fill="{SKY}"/>
        <circle cx="58" cy="118" r="20" fill="{SKIN}"/>
        <path d="M76 126 L168 126 L186 146" fill="none" stroke="{BLUE}" stroke-width="20"/>
        <path d="M132 30 L104 78 L128 78 L106 118" fill="{ORANGE}"/>"""),
    "poisoning.svg": ("Láhev čisticího prostředku na stole", f"""
        <rect x="34" y="138" width="172" height="14" rx="7" fill="{SAND}"/>
        <path d="M102 34 L138 34 L138 58 L156 82 L156 138 L84 138 L84 82 L102 58 Z" fill="{TEAL}"/>
        <rect x="98" y="20" width="44" height="18" rx="6" fill="{RED}"/>
        <circle cx="120" cy="104" r="24" fill="{WHITE}"/>
        <path d="M108 92 L132 116 M132 92 L108 116" stroke="{RED}" stroke-width="8" fill="none"/>"""),
    "bite.svg": ("Pes opodál, člověk sedí", f"""
        <ellipse cx="82" cy="104" rx="46" ry="32" fill="{SAND}"/>
        <circle cx="128" cy="80" r="26" fill="{SAND}"/>
        <path d="M112 62 Q100 34 122 40 Q134 52 128 70 M146 62 Q158 36 140 40" fill="{ORANGE}"/>
        <circle cx="136" cy="78" r="4" fill="{NAVY}" stroke="none"/>
        <ellipse cx="150" cy="90" rx="9" ry="7" fill="{NAVY}"/>
        <path d="M42 92 Q18 78 28 56" fill="none" stroke-width="10"/>
        <path d="M58 130 L58 154 M104 130 L104 154" stroke-width="11" fill="none"/>
        {person(196, 72, 0.85, TEAL)}"""),
    "cut.svg": ("Pořezaný prst a kapesník", f"""
        <rect x="52" y="70" width="136" height="52" rx="26" fill="{SAND}" transform="rotate(-18 120 96)"/>
        <rect x="96" y="58" width="52" height="76" rx="16" fill="{WHITE}" transform="rotate(-18 122 96)"/>
        <circle cx="112" cy="88" r="5" fill="{RED}" stroke="none"/><circle cx="132" cy="104" r="5" fill="{RED}" stroke="none"/>
        {drop(196, 52, 0.5)}"""),
    "lost.svg": ("Ztratil jsem se", f"""
        <path d="M120 24 L120 158" stroke="{GREY}" stroke-width="12" fill="none"/>
        <path d="M120 38 L196 38 L184 56 L196 74 L120 74Z" fill="{TEAL}"/>
        <path d="M120 84 L52 84 L64 100 L52 116 L120 116Z" fill="{ORANGE}"/>
        <text x="152" y="64" font-family="DejaVu Sans, sans-serif" font-size="26" font-weight="bold" fill="{WHITE}" text-anchor="middle" stroke="none">?</text>
        {person(196, 116, 0.72)}"""),
    "stranger.svg": ("Cizí člověk", f"""
        {person(84, 70, 1.2, GREY)}
        <rect x="64" y="66" width="40" height="13" rx="6" fill="{NAVY}"/>
        {person(176, 92, 0.9, TEAL)}
        <path d="M126 62 L146 62" stroke="{RED}" stroke-width="8" fill="none"/>
        <circle cx="136" cy="62" r="17" fill="none" stroke="{RED}" stroke-width="7"/>
        <path d="M124 50 L148 74" stroke="{RED}" stroke-width="7" fill="none"/>"""),
    "vloupani.svg": ("Dům s pootevřenými dveřmi", f"""
        {house(112, 100, 132, 92)}
        <path d="M104 106 L140 96 L140 152 L104 152Z" fill="{NAVY}"/>
        <circle cx="196" cy="52" r="24" fill="{ORANGE}"/>
        <path d="M196 36 L196 58 M186 50 L206 50" stroke="{WHITE}" stroke-width="7" fill="none"/>
        <path d="M176 30 Q166 52 176 74 M216 30 Q226 52 216 74" fill="none" stroke="{ORANGE}" stroke-width="6"/>"""),
    "cizinec-odvoz.svg": ("Auto u chodníku, dítě dál od auta", f"""
        {car(96, 104, BLUE)}
        {person(204, 92, 0.82, TEAL)}
        <circle cx="176" cy="48" r="20" fill="{RED}"/>
        <path d="M164 48 L188 48" stroke="{WHITE}" stroke-width="8" fill="none"/>"""),
    "sikana.svg": ("Dítě mluví s dospělým u hřiště", f"""
        <path d="M120 22 L178 42 L178 92 C178 128 152 150 120 162 C88 150 62 128 62 92 L62 42Z" fill="{TEAL}"/>
        <path d="M92 92 L112 114 L152 66" fill="none" stroke="{WHITE}" stroke-width="13"/>
        {person(42, 108, 0.72)} {person(202, 108, 0.72, ORANGE)}"""),
    "alone.svg": ("Rodič není doma — dítě u rozbité trubky s vodou", f"""
        {house(76, 92, 104, 80)}
        <path d="M168 36 L168 96 Q168 110 182 110 L214 110" fill="none" stroke="{GREY}" stroke-width="15"/>
        <path d="M182 110 L182 136 M196 110 L196 128" stroke="{BLUE}" stroke-width="8" fill="none"/>
        <ellipse cx="190" cy="152" rx="40" ry="10" fill="{SKY}"/>"""),
    "dite-samo-doma.svg": ("Dítě doma u dveří", f"""
        {house(120, 96, 140, 96)}
        {person(120, 104, 0.78, TEAL)}"""),
    "linka-bezpeci.svg": ("Telefon a srdce", f"""
        <path d="M66 44 h26 l8 26 -16 12 a58 58 0 0 0 28 28 l12-16 26 8 v26 a12 12 0 0 1-12 12 A92 92 0 0 1 54 56 a12 12 0 0 1 12-12z" fill="{TEAL}"/>
        <path d="M168 118 C150 96 122 108 122 130 C122 150 146 160 168 180 C190 160 214 150 214 130 C214 108 186 96 168 118Z" fill="{RED}" transform="translate(-18 -34) scale(0.92)"/>"""),
    "unresponsive.svg": ("Někdo nereaguje", f"""
        <ellipse cx="112" cy="134" rx="78" ry="20" fill="{SKY}"/>
        <circle cx="54" cy="120" r="20" fill="{SKIN}"/>
        <path d="M72 128 L166 128 L188 148" fill="none" stroke="{BLUE}" stroke-width="20"/>
        <path d="M188 34 A34 34 0 1 0 188 102 A27 27 0 1 1 188 34Z" fill="{ORANGE}"/>
        <path d="M146 42 l3 8 8 3 -8 3 -3 8 -3-8 -8-3 8-3z" fill="{ORANGE}"/>"""),
    "landing-web.svg": ("Učit se přímo na webu — okno prohlížeče s tréninkem", f"""
        <rect x="28" y="30" width="184" height="124" rx="16" fill="{WHITE}"/>
        <path d="M28 62 L212 62" stroke-width="6" fill="none"/>
        <circle cx="48" cy="46" r="6" fill="{RED}" stroke="none"/><circle cx="70" cy="46" r="6" fill="{ORANGE}" stroke="none"/><circle cx="92" cy="46" r="6" fill="{TEAL}" stroke="none"/>
        {person(120, 94, 0.82)}
        <rect x="82" y="132" width="76" height="24" rx="12" fill="{TEAL}"/>
        <text x="120" y="150" font-family="DejaVu Sans, sans-serif" font-size="17" font-weight="bold" fill="{WHITE}" text-anchor="middle" stroke="none">WEB</text>"""),
    "landing-pwa.svg": ("Nainstalovat jako aplikaci — telefon s ikonou na ploše", f"""
        {phone(120, 92, 1.05, "WEB", TEAL)}"""),
    "landing-apk.svg": ("Stáhnout APK pro Android — telefon se šipkou ke stažení", f"""
        {phone(104, 92, 1.05, "APK", ORANGE)}
        <circle cx="188" cy="58" r="27" fill="{TEAL}"/>
        <path d="M188 42 L188 68 M176 58 L188 72 L200 58" fill="none" stroke="{WHITE}" stroke-width="8"/>"""),
}

BADGES = {
    "first.svg": ("Odznak První trénink", f'<path d="M32 10 L39 25 L55 27 L43 38 L47 54 L32 45 L17 54 L21 38 L9 27 L25 25Z" fill="{ORANGE}"/>'),
    "three.svg": ("Odznak Zvládl jsem 3 tréninky", f'<text x="32" y="46" font-family="DejaVu Sans, sans-serif" font-size="34" font-weight="bold" fill="{BLUE}" text-anchor="middle" stroke="none">3</text><path d="M14 14 l2 5 5 2 -5 2 -2 5 -2-5 -5-2 5-2z M50 14 l2 5 5 2 -5 2 -2 5 -2-5 -5-2 5-2z" fill="{ORANGE}"/>'),
    "perfect.svg": ("Odznak Bez chyby", f'<circle cx="32" cy="32" r="19" fill="{TEAL}"/><path d="M22 33 L29 40 L43 24" fill="none" stroke="{WHITE}" stroke-width="6"/>'),
    "calm.svg": ("Odznak Klidná hlava", f'<circle cx="32" cy="30" r="17" fill="{SKIN}"/><path d="M15 26 A17 17 0 0 1 49 26 Z" fill="{BLUE}"/><circle cx="26" cy="32" r="2.4" fill="{NAVY}" stroke="none"/><circle cx="38" cy="32" r="2.4" fill="{NAVY}" stroke="none"/><path d="M26 40 Q32 45 38 40" fill="none" stroke-width="3"/><path d="M14 56 Q32 44 50 56" fill="none" stroke="{TEAL}" stroke-width="5"/>'),
    "address.svg": ("Odznak Zná svou adresu", f'<path d="M14 32 L32 16 L50 32 L50 52 L38 52 L38 40 L26 40 L26 52 L14 52Z" fill="{BLUE}"/><circle cx="32" cy="30" r="5" fill="{ORANGE}"/>'),
    "all.svg": ("Odznak Všechny situace", f'<circle cx="32" cy="32" r="20" fill="{ORANGE}"/><path d="M32 16 L37 27 L49 28 L40 36 L43 48 L32 41 L21 48 L24 36 L15 28 L27 27Z" fill="{WHITE}"/>'),
}


def avatar(label, bg, body):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="{label}">
  <!-- {label} — jednotná sada avatarů v paletě Sama (1.20.0). -->
  <circle cx="100" cy="100" r="96" fill="{bg}"/>
  <g stroke="{NAVY}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">{body}
  </g>
</svg>
'''


def human(shirt, cap, cap_extra="", skin=SKIN, hair=None):
    hair_svg = f'<path d="M56 92 A44 44 0 0 1 144 92 L144 78 A44 36 0 0 0 56 78Z" fill="{hair}"/>' if hair else ""
    return f"""
    <path d="M38 182 Q46 138 100 138 Q154 138 162 182 Q162 192 150 192 L50 192 Q38 192 38 182Z" fill="{shirt}"/>
    <circle cx="100" cy="168" r="14" fill="{WHITE}" stroke="none"/>
    <path d="M100 159 L100 177 M91 168 L109 168" fill="none" stroke="{RED}" stroke-width="6"/>
    <circle cx="100" cy="92" r="44" fill="{skin}"/>
    {hair_svg}
    <path d="M58 84 A44 44 0 0 1 142 84 L142 74 A44 34 0 0 0 58 74Z" fill="{cap}"/>
    <rect x="52" y="80" width="96" height="11" rx="5" fill="{NAVY}" stroke="none"/>
    {cap_extra}
    <circle cx="84" cy="100" r="4.5" fill="{NAVY}" stroke="none"/>
    <circle cx="116" cy="100" r="4.5" fill="{NAVY}" stroke="none"/>
    <ellipse cx="70" cy="112" rx="8" ry="5" fill="#F4A88C" stroke="none"/>
    <ellipse cx="130" cy="112" rx="8" ry="5" fill="#F4A88C" stroke="none"/>
    <path d="M86 114 Q100 126 114 114" fill="none" stroke-width="5"/>"""


AVATARS = {
    "sam.svg": avatar("Sam Záchranář, avatar", LIGHT, human(BLUE, BLUE,
        f'<circle cx="100" cy="52" r="8" fill="{ORANGE}"/>'
        f'<path d="M58 92 A44 44 0 0 1 142 92" fill="none" stroke-width="6"/>'
        f'<rect x="50" y="84" width="15" height="28" rx="7" fill="{BLUE}"/>'
        f'<rect x="135" y="84" width="15" height="28" rx="7" fill="{BLUE}"/>'
        f'<path d="M143 108 Q143 124 125 126" fill="none" stroke-width="4"/>'
        f'<circle cx="122" cy="126" r="5" fill="{NAVY}" stroke="none"/>')),
    "hasik.svg": avatar("Hasič Tom, avatar", "#FDEBD2", human(RED, RED,
        f'<path d="M52 78 A52 40 0 0 1 148 78 L156 88 L44 88Z" fill="{ORANGE}"/>'
        f'<circle cx="100" cy="58" r="11" fill="{WHITE}"/>'
        f'<path d="M100 50 C104 56 108 58 108 64 A8 8 0 1 1 92 64 C92 58 96 56 100 50Z" fill="{RED}" stroke="none"/>')),
    "zdravotnice.svg": avatar("Zdravotnice Lucka, avatar", "#E4F3EC", human(TEAL, WHITE,
        f'<path d="M100 52 L100 70 M91 61 L109 61" stroke="{RED}" stroke-width="7" fill="none"/>',
        hair="#8A5A2B")),
    "ema.svg": avatar("Ema Záchranářka, avatar", "#E7EAF6", human(NAVY, NAVY,
        f'<circle cx="100" cy="58" r="10" fill="{ORANGE}"/>'
        f'<path d="M100 51 L102.5 56.5 L108 57 L104 60.5 L105.5 66 L100 62.5 L94.5 66 L96 60.5 L92 57 L97.5 56.5Z" fill="{WHITE}" stroke="none"/>',
        hair="#4A3220")),
    "kocour.svg": avatar("Kocour Míca, avatar", "#FFF3D6", f"""
    <path d="M52 66 L44 26 L84 44 M148 66 L156 26 L116 44" fill="{ORANGE}"/>
    <circle cx="100" cy="104" r="58" fill="{ORANGE}"/>
    <path d="M70 58 L76 74 M100 50 L100 66 M130 58 L124 74" fill="none" stroke-width="6"/>
    <circle cx="78" cy="100" r="6" fill="{NAVY}" stroke="none"/>
    <circle cx="122" cy="100" r="6" fill="{NAVY}" stroke="none"/>
    <path d="M92 118 L108 118 L100 128Z" fill="{RED}"/>
    <path d="M100 128 Q100 140 86 140 M100 128 Q100 140 114 140" fill="none" stroke-width="4"/>
    <path d="M28 112 L58 116 M30 132 L58 126 M172 112 L142 116 M170 132 L142 126" fill="none" stroke-width="4"/>
    <circle cx="100" cy="172" r="13" fill="{TEAL}"/><path d="M100 163 L100 181 M91 172 L109 172" stroke="{WHITE}" stroke-width="5" fill="none"/>"""),
    "robot.svg": avatar("Robot Robík, avatar", "#E3EEF9", f"""
    <path d="M100 44 L100 24" fill="none" stroke-width="7"/>
    <circle cx="100" cy="18" r="9" fill="{ORANGE}"/>
    <rect x="42" y="46" width="116" height="96" rx="26" fill="{GREY}"/>
    <rect x="56" y="62" width="88" height="56" rx="18" fill="{NAVY}"/>
    <circle cx="82" cy="88" r="8" fill="{SKY}" stroke="none"/>
    <circle cx="118" cy="88" r="8" fill="{SKY}" stroke="none"/>
    <path d="M84 106 Q100 116 116 106" fill="none" stroke="{SKY}" stroke-width="5"/>
    <rect x="28" y="82" width="16" height="34" rx="8" fill="{BLUE}"/>
    <rect x="156" y="82" width="16" height="34" rx="8" fill="{BLUE}"/>
    <path d="M62 182 Q100 152 138 182 L138 196 L62 196Z" fill="{BLUE}"/>
    <circle cx="100" cy="178" r="11" fill="{WHITE}" stroke="none"/>
    <path d="M100 170 L100 186 M92 178 L108 178" stroke="{RED}" stroke-width="5" fill="none"/>"""),
}


def scene_svg(label, body):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" role="img" aria-label="{label}">
  <!-- {label} — jednotná sada ilustrací v paletě Sama (1.20.0), klidný plochý styl. -->
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#EFF6FC"/><stop offset="1" stop-color="{LIGHT}"/>
  </linearGradient></defs>
  <rect x="6" y="6" width="228" height="168" rx="22" fill="url(#bg)"/>
  <circle cx="120" cy="88" r="66" fill="{WHITE}" opacity="0.65"/>
  <ellipse cx="120" cy="162" rx="86" ry="9" fill="{BLUE}" opacity="0.16"/>
  <g stroke="{NAVY}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">{body}
  </g>
</svg>
'''


def badge_svg(label, body):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="{label}">
  <!-- {label} — jednotná sada odznaků v paletě Sama (1.20.0). -->
  <circle cx="32" cy="32" r="29" fill="{LIGHT}" stroke="{NAVY}" stroke-width="3"/>
  <g stroke="{NAVY}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">{body}</g>
</svg>
'''


def main():
    for tree in ("maly-zachranar-pwa", "maly-zachranar"):
        base = os.path.join(ROOT, tree, "public")
        if not os.path.isdir(base):
            continue
        for name, (label, body) in SCENES.items():
            path = os.path.join(base, "illustrations", name)
            with open(path, "w", encoding="utf-8") as f:
                f.write(scene_svg(label, body))
            print("wrote", os.path.relpath(path, ROOT))
        for name, svg in AVATARS.items():
            path = os.path.join(base, "avatars", name)
            with open(path, "w", encoding="utf-8") as f:
                f.write(svg)
            print("wrote", os.path.relpath(path, ROOT))
        for name, (label, body) in BADGES.items():
            path = os.path.join(base, "badges", name)
            with open(path, "w", encoding="utf-8") as f:
                f.write(badge_svg(label, body))
            print("wrote", os.path.relpath(path, ROOT))


if __name__ == "__main__":
    main()
