/**
 * Jednoduchá klidná SVG schémata pro scény „Najdi nebezpečí" (1.18.5).
 *
 * Jedno schéma na prostředí (ne na každou scénu zvlášť) — klidné tvary
 * v paletě aplikace, žádné emoji. `variant` se odvodí z prostředí scény;
 * popis ilustrace ze zdroje je v `aria-label`.
 */

const GREEN = "#1F7A68";
const BLUE = "#3E7FB8";
const CORAL = "#D96A4E";
const YELLOW = "#E9A820";
const LILAC = "#7A6FC2";
const INK = "#33505E";

export function artVariantFor(environment: string): string {
  const e = environment.toLowerCase();
  if (e.includes("zim") || e.includes("led")) return "winter";
  if (e.includes("kuchy")) return "kitchen";
  if (e.includes("koupel")) return "bathroom";
  if (e.includes("obýv")) return "living";
  if (e.includes("pokoj")) return "bedroom";
  if (e.includes("zahrad")) return "garden";
  if (e.includes("hřišt")) return "playground";
  if (e.includes("park")) return "park";
  if (e.includes("ulic") || e.includes("přechod")) return "street";
  if (e.includes("les")) return "forest";
  if (e.includes("škol")) return "school";
  if (e.includes("sklep") || e.includes("garáž")) return "cellar";
  if (e.includes("rybník") || e.includes("koupališ")) return "water";
  if (e.includes("nádraž") || e.includes("zastávk")) return "station";
  if (e.includes("obchod")) return "shop";
  return "house";
}

function Kitchen() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <rect x="20" y="70" width="160" height="34" rx="6" fill="#EAF3F0" />
      <rect x="34" y="44" width="70" height="26" rx="6" fill="#DCEAF5" />
      <path d="M52 34 q4 -8 0 -14 M66 34 q4 -8 0 -14" stroke={BLUE} />
      <rect x="128" y="52" width="34" height="18" rx="4" fill="#FDF3D7" />
      <circle cx="145" cy="40" r="8" fill="#FDF3D7" />
    </g>
  );
}

function Bathroom() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <rect x="60" y="18" width="80" height="46" rx="8" fill="#DCEAF5" />
      <path d="M100 64 v10" stroke={BLUE} />
      <path d="M78 78 h44 a14 14 0 0 1 -14 14 h-16 a14 14 0 0 1 -14 -14" fill="#EAF3F0" />
      <path d="M40 100 h120" stroke={BLUE} />
      <path d="M52 100 q6 8 0 12 M68 100 q6 8 0 12" stroke={BLUE} />
    </g>
  );
}

function Living() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <rect x="30" y="66" width="140" height="30" rx="10" fill="#EAF3F0" />
      <rect x="30" y="52" width="34" height="18" rx="6" fill="#EAF3F0" />
      <rect x="136" y="52" width="34" height="18" rx="6" fill="#EAF3F0" />
      <rect x="86" y="34" width="28" height="26" rx="4" fill="#FDF3D7" />
      <path d="M100 34 q5 -8 0 -14" stroke={YELLOW} />
      <circle cx="100" cy="16" r="4" fill={YELLOW} stroke="none" />
    </g>
  );
}

function Bedroom() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <rect x="24" y="30" width="60" height="56" rx="6" fill="#DCEAF5" />
      <path d="M54 30 v56 M24 58 h60" stroke={BLUE} />
      <rect x="104" y="70" width="72" height="26" rx="8" fill="#EAF3F0" />
      <rect x="104" y="56" width="30" height="16" rx="6" fill="#FDF3D7" />
      <circle cx="160" cy="40" r="10" fill={YELLOW} stroke="none" />
    </g>
  );
}

function Garden() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <circle cx="60" cy="44" r="24" fill="#D8EEDF" stroke={GREEN} />
      <path d="M60 68 v30" stroke={GREEN} />
      <circle cx="150" cy="52" r="16" fill="#F6D9D2" stroke={CORAL} />
      <path d="M150 68 v28" stroke={GREEN} />
      <path d="M20 100 h160" stroke={GREEN} />
    </g>
  );
}

function Playground() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M50 20 v66 M110 20 v66 M50 20 h60" stroke={BLUE} />
      <path d="M65 20 v34 M95 20 v34" stroke={BLUE} />
      <rect x="58" y="54" width="44" height="10" rx="5" fill="#FDF3D7" />
      <path d="M140 40 q26 10 12 44 q-8 18 -26 12" stroke={CORAL} />
    </g>
  );
}

function Park() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <circle cx="58" cy="42" r="22" fill="#D8EEDF" stroke={GREEN} />
      <path d="M58 64 v32" stroke={GREEN} />
      <circle cx="140" cy="50" r="18" fill="#D8EEDF" stroke={GREEN} />
      <path d="M140 68 v28" stroke={GREEN} />
      <path d="M20 100 h160" stroke={GREEN} />
      <circle cx="104" cy="26" r="7" fill={YELLOW} stroke="none" />
    </g>
  );
}

function Street() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <rect x="20" y="86" width="160" height="14" fill="#EAF3F0" />
      <path d="M40 86 v14 M70 86 v14 M100 86 v14 M130 86 v14 M160 86 v14" stroke="#fff" />
      <rect x="150" y="22" width="22" height="44" rx="6" fill="#33505E" />
      <circle cx="161" cy="32" r="4" fill={CORAL} stroke="none" />
      <circle cx="161" cy="44" r="4" fill={YELLOW} stroke="none" />
      <circle cx="161" cy="56" r="4" fill={GREEN} stroke="none" />
      <circle cx="52" cy="34" r="10" fill={YELLOW} stroke="none" />
    </g>
  );
}

function Forest() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M50 18 l22 34 h-12 l18 26 h-56 l18 -26 h-12 z" fill="#D8EEDF" stroke={GREEN} />
      <path d="M50 78 v22" stroke={GREEN} />
      <path d="M140 30 l18 28 h-10 l15 22 h-46 l15 -22 h-10 z" fill="#D8EEDF" stroke={GREEN} />
      <path d="M140 80 v20" stroke={GREEN} />
      <path d="M20 100 h160" stroke={GREEN} />
    </g>
  );
}

function School() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M30 96 h30 v-14 h30 v-14 h30 v-14 h30 v-14 h30" stroke={BLUE} />
      <path d="M30 96 v-14 M60 82 v-14 M90 68 v-14 M120 54 v-14" stroke={BLUE} />
      <rect x="140" y="14" width="40" height="26" rx="6" fill="#FDF3D7" />
      <path d="M140 40 h-8 M180 40 h8" stroke={YELLOW} />
    </g>
  );
}

function Cellar() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M30 30 h140 M30 62 h140 M30 94 h140" stroke={BLUE} />
      <rect x="44" y="12" width="20" height="18" rx="3" fill="#F6D9D2" />
      <rect x="84" y="12" width="20" height="18" rx="3" fill="#DCEAF5" />
      <rect x="124" y="12" width="20" height="18" rx="3" fill="#FDF3D7" />
      <rect x="60" y="44" width="20" height="18" rx="3" fill="#DCEAF5" />
      <rect x="110" y="44" width="20" height="18" rx="3" fill="#F6D9D2" />
      <rect x="44" y="76" width="20" height="18" rx="3" fill="#FDF3D7" />
    </g>
  );
}

function Water() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M20 84 q15 -12 30 0 t30 0 t30 0 t30 0 t30 0" stroke={BLUE} />
      <path d="M20 98 q15 -12 30 0 t30 0 t30 0 t30 0 t30 0" stroke={BLUE} />
      <circle cx="160" cy="30" r="12" fill={YELLOW} stroke="none" />
      <path d="M30 60 q14 -14 28 0 q14 14 28 0" stroke={GREEN} />
    </g>
  );
}

function Station() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <rect x="40" y="40" width="120" height="42" rx="10" fill="#DCEAF5" />
      <rect x="56" y="52" width="24" height="16" rx="4" fill="#fff" />
      <rect x="92" y="52" width="24" height="16" rx="4" fill="#fff" />
      <rect x="128" y="52" width="16" height="16" rx="4" fill="#fff" />
      <circle cx="66" cy="88" r="7" fill={INK} stroke="none" />
      <circle cx="134" cy="88" r="7" fill={INK} stroke="none" />
      <path d="M20 100 h160" stroke={BLUE} />
    </g>
  );
}

function Shop() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M30 92 h24 v-12 h24 v-12 h24 v-12 h24 v-12 h24" stroke={BLUE} />
      <path d="M30 92 v-12 M54 80 v-12 M78 68 v-12 M102 56 v-12 M126 44 v-12" stroke={BLUE} />
      <rect x="140" y="14" width="34" height="18" rx="4" fill="#FDF3D7" />
      <circle cx="52" cy="24" r="9" fill={LILAC} stroke="none" />
    </g>
  );
}

function Winter() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M100 22 v64 M68 40 l64 28 M132 40 l-64 28" stroke={BLUE} />
      <circle cx="100" cy="54" r="26" fill="#DCEAF5" />
      <path d="M20 100 h160" stroke={BLUE} />
      <path d="M40 84 l6 6 M160 84 l-6 6" stroke={BLUE} />
    </g>
  );
}

function House() {
  return (
    <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M40 62 l60 -36 l60 36" stroke={CORAL} />
      <rect x="52" y="62" width="96" height="40" rx="6" fill="#EAF3F0" />
      <rect x="88" y="74" width="24" height="28" rx="4" fill="#FDF3D7" />
    </g>
  );
}

const VARIANTS: Record<string, () => React.ReactElement> = {
  kitchen: Kitchen,
  bathroom: Bathroom,
  living: Living,
  bedroom: Bedroom,
  garden: Garden,
  playground: Playground,
  park: Park,
  street: Street,
  forest: Forest,
  school: School,
  cellar: Cellar,
  water: Water,
  station: Station,
  shop: Shop,
  winter: Winter,
  house: House,
};

interface Props {
  /** Prostředí scény — z něj se odvodí schéma. */
  environment: string;
  /** Popis ilustrace ze zdroje — přístupný popisek obrázku. */
  description: string;
  /** Velké zobrazení v detailu (jinak náhled v seznamu). */
  large?: boolean;
}

export default function SpotDangerArt({ environment, description, large }: Props) {
  const Art = VARIANTS[artVariantFor(environment)] ?? House;
  return (
    <svg
      className={large ? "learning-art large" : "learning-art"}
      viewBox="0 0 200 120"
      role="img"
      aria-label={description}
    >
      <Art />
    </svg>
  );
}
