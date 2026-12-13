/**
 * Sam — maskot programu Bezpečně se Samem (1.18.0).
 *
 * Přesný SVG symbol ze schváleného návrhu vzhledu 1.18.0
 * (~/workspace/ts-spaces/novy-vzhled-maleho-zachranare-navrh/),
 * jen jako samostatná komponenta. Nepřekreslovat, neměnit barvy.
 * Od 1.18.22 je Sam všude pejsek: seznam situací, hodnocení
 * a Cesta pokroku používají images/sam-cely.webp, Operátor Sam
 * 112 v hovoru images/sam-operator.webp (headset).
 */

interface Props {
  /** Šířka v px (výška se dopočítá z viewBox 200×190). */
  width?: number;
  /** Popisek pro čtečku obrazovky; prázdný = dekorativní. */
  label?: string;
}

export default function SamMascot({ width = 120, label = "Sam, maskot programu Bezpečně se Samem" }: Props) {
  return (
    <svg
      width={width}
      height={Math.round((width * 190) / 200)}
      viewBox="0 0 200 190"
      role="img"
      aria-label={label}
    >
      <ellipse cx="42" cy="78" rx="22" ry="38" fill="#8a5a33" transform="rotate(14 42 78)" />
      <ellipse cx="158" cy="78" rx="22" ry="38" fill="#8a5a33" transform="rotate(-14 158 78)" />
      <circle cx="100" cy="92" r="62" fill="#c98d54" />
      <g className="sam-hat" aria-hidden="true">
        <path d="M46 58 C50 30 74 13 103 13 C125 13 141 25 151 41 C159 29 175 31 177 44 C178 55 167 61 156 56 C124 41 76 43 52 63 Z" fill="#C23B4E" />
        <path d="M62 50 C72 30 92 21 110 24 C92 28 76 38 68 54 Z" fill="#D94F63" opacity="0.65" />
        <rect x="39" y="47" width="122" height="21" rx="10.5" fill="#FFFFFF" stroke="#d8e6df" strokeWidth="2" transform="rotate(-4 100 57)" />
        <circle cx="175" cy="49" r="12" fill="#FFFFFF" stroke="#d8e6df" strokeWidth="2" />
      </g>
      <ellipse cx="100" cy="118" rx="34" ry="26" fill="#f3ddba" />
      <ellipse cx="100" cy="106" rx="13" ry="9" fill="#263238" />
      <path
        d="M100 115 v10 M100 125 q-10 10 -20 4 M100 125 q10 10 20 4"
        stroke="#263238"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="76" cy="86" r="7" fill="#263238" />
      <circle cx="124" cy="86" r="7" fill="#263238" />
      <circle cx="78.5" cy="83.5" r="2.4" fill="#fff" />
      <circle cx="126.5" cy="83.5" r="2.4" fill="#fff" />
      <path d="M52 168 q48 -26 96 0 l-6 16 q-42 -18 -84 0 z" fill="#d94f30" />
      <rect x="86" y="152" width="28" height="22" rx="6" fill="#f6c945" stroke="#c9930a" strokeWidth="2" />
      <path d="M100 158 v10 M93 163 h14" stroke="#7a5800" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
