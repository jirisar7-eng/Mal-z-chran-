/**
 * Omalovánky (1.18.22) — 39 linkových obrázků v 8 kategoriích:
 * Sam, hasiči, zdravotníci, policie, bezpečí doma/venku, zvířata
 * a Vánoce. Obrázky jsou čistá černá linka na bílém (PNG v
 * public/omalovanky/, celkem 668 kB) schválené Jiřím 13. 12. 2026
 * místo dřívějších geometrických SVG tvarů. Editor vybarvuje
 * flood fill ťuknutím do plochy ohraničené černou linkou.
 * Binární PNG nejsou v repozitáři (snapshot push je neumí) —
 * viz binarni-soubory-mimo-repo.txt.
 */
export interface ColoringPage {
  id: string;
  title: string;
  category: string;
  /** Cesta v public/ bez úvodního lomítka, skládá se přes assetUrl. */
  src: string;
  width: number;
  height: number;
}

export const COLORING_CATEGORIES = [
  "Sam", "Hasiči", "Zdravotníci", "Policie",
  "Bezpečí doma", "Bezpečí venku", "Zvířata", "Vánoce",
] as const;

/** Paleta s názvy (CZ) — název se ukazuje i čtečce. */
export const COLORING_PALETTE: { value: string; name: string }[] = [
  { value: "#e63946", name: "Červená" },
  { value: "#f4842c", name: "Oranžová" },
  { value: "#ffd23f", name: "Žlutá" },
  { value: "#7bc950", name: "Světle zelená" },
  { value: "#1f7a68", name: "Zelená" },
  { value: "#3e7fb8", name: "Modrá" },
  { value: "#9ad0ec", name: "Světle modrá" },
  { value: "#7b5ea7", name: "Fialová" },
  { value: "#ef7aa5", name: "Růžová" },
  { value: "#8a5a33", name: "Hnědá" },
  { value: "#c0c8cc", name: "Šedá" },
  { value: "#18332e", name: "Černá" },
  { value: "#ffffff", name: "Bílá" },
];

/** Vlastní barva z výběru barev zařízení (input type="color"). */
export const COLORING_CUSTOM_COLOR_NAME = "Vlastní barva";

export const COLORING_PAGES: ColoringPage[] = [
  { id: "sam-hlava", title: "Sam", category: "Sam", src: "omalovanky/sam-hlava.png", width: 1000, height: 1000 },
  { id: "sam-cely", title: "Sam na procházce", category: "Sam", src: "omalovanky/sam-cely.png", width: 1000, height: 667 },
  { id: "sam-micek", title: "Sam a míček", category: "Sam", src: "omalovanky/sam-micek.png", width: 1000, height: 667 },
  { id: "sam-telefon", title: "Sam volá pomoc", category: "Sam", src: "omalovanky/sam-telefon.png", width: 1000, height: 1000 },
  { id: "sam-bouda", title: "Samova bouda", category: "Sam", src: "omalovanky/sam-bouda.png", width: 1000, height: 667 },
  { id: "hasicske-auto", title: "Hasičské auto", category: "Hasiči", src: "omalovanky/hasicske-auto.png", width: 1000, height: 667 },
  { id: "hasic", title: "Hasič Tom", category: "Hasiči", src: "omalovanky/hasic.png", width: 500, height: 1000 },
  { id: "hasic-helma", title: "Hasičská helma", category: "Hasiči", src: "omalovanky/hasic-helma.png", width: 1000, height: 1000 },
  { id: "hydrant", title: "Požární hydrant", category: "Hasiči", src: "omalovanky/hydrant.png", width: 1000, height: 667 },
  { id: "hasici-dum", title: "Hasiči u domu", category: "Hasiči", src: "omalovanky/hasici-dum.png", width: 1000, height: 667 },
  { id: "sanitka", title: "Sanitka", category: "Zdravotníci", src: "omalovanky/sanitka.png", width: 1000, height: 667 },
  { id: "zdravotnice", title: "Zdravotnice Lucka", category: "Zdravotníci", src: "omalovanky/zdravotnice.png", width: 1000, height: 1000 },
  { id: "lekarnicka", title: "Lékárnička", category: "Zdravotníci", src: "omalovanky/lekarnicka.png", width: 1000, height: 667 },
  { id: "naplast", title: "Náplast a srdíčko", category: "Zdravotníci", src: "omalovanky/naplast.png", width: 1000, height: 667 },
  { id: "stetoskop", title: "Stetoskop", category: "Zdravotníci", src: "omalovanky/stetoskop.png", width: 1000, height: 1000 },
  { id: "policejni-auto", title: "Policejní auto", category: "Policie", src: "omalovanky/policejni-auto.png", width: 1000, height: 667 },
  { id: "policistka", title: "Policistka Ema", category: "Policie", src: "omalovanky/policistka.png", width: 500, height: 1000 },
  { id: "policejni-odznak", title: "Policejní odznak", category: "Policie", src: "omalovanky/policejni-odznak.png", width: 1000, height: 667 },
  { id: "semafor", title: "Semafor", category: "Policie", src: "omalovanky/semafor.png", width: 1000, height: 667 },
  { id: "dum", title: "Náš dům", category: "Bezpečí doma", src: "omalovanky/dum.png", width: 1000, height: 667 },
  { id: "hasici-pristroj", title: "Hasicí přístroj", category: "Bezpečí doma", src: "omalovanky/hasici-pristroj.png", width: 1000, height: 667 },
  { id: "kuchyne", title: "Bezpečně v kuchyni", category: "Bezpečí doma", src: "omalovanky/kuchyne.png", width: 1000, height: 667 },
  { id: "telefon112", title: "Telefon 112", category: "Bezpečí doma", src: "omalovanky/telefon112.png", width: 750, height: 1000 },
  { id: "detektor", title: "Hlásič kouře", category: "Bezpečí doma", src: "omalovanky/detektor.png", width: 1000, height: 667 },
  { id: "prechod", title: "Přechod pro chodce", category: "Bezpečí venku", src: "omalovanky/prechod.png", width: 1000, height: 667 },
  { id: "kolo-helma", title: "Kolo a helma", category: "Bezpečí venku", src: "omalovanky/kolo-helma.png", width: 1000, height: 667 },
  { id: "autobus", title: "Autobus", category: "Bezpečí venku", src: "omalovanky/autobus.png", width: 1000, height: 667 },
  { id: "hriste", title: "Skluzavka na hřišti", category: "Bezpečí venku", src: "omalovanky/hriste.png", width: 1000, height: 667 },
  { id: "kocka", title: "Kočka", category: "Zvířata", src: "omalovanky/kocka.png", width: 1000, height: 667 },
  { id: "sova", title: "Sova", category: "Zvířata", src: "omalovanky/sova.png", width: 1000, height: 1000 },
  { id: "liska", title: "Liška", category: "Zvířata", src: "omalovanky/liska.png", width: 1000, height: 667 },
  { id: "ryba", title: "Ryba", category: "Zvířata", src: "omalovanky/ryba.png", width: 1000, height: 667 },
  { id: "motyl", title: "Motýl", category: "Zvířata", src: "omalovanky/motyl.png", width: 1000, height: 667 },
  { id: "kun", title: "Kůň", category: "Zvířata", src: "omalovanky/kun.png", width: 1000, height: 667 },
  { id: "stromek", title: "Sam u stromečku", category: "Vánoce", src: "omalovanky/stromek.png", width: 1000, height: 667 },
  { id: "snehulak", title: "Sněhulák", category: "Vánoce", src: "omalovanky/snehulak.png", width: 1000, height: 667 },
  { id: "darky", title: "Vánoční dárky", category: "Vánoce", src: "omalovanky/darky.png", width: 1000, height: 1000 },
  { id: "sanky", title: "Sam na sáňkách", category: "Vánoce", src: "omalovanky/sanky.png", width: 1000, height: 667 },
  { id: "zvonek", title: "Vánoční zvonek", category: "Vánoce", src: "omalovanky/zvonek.png", width: 1000, height: 667 },
];
