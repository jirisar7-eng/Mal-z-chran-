/**
 * Omalovánky (P2 1.18.21) — 36 vektorových obrysů v 8 kategoriích:
 * Sam, hasiči, zdravotníci, policie, bezpečí doma/venku, zvířata
 * a Vánoce. Každá stránka má velké plochy (min. ~28 px v náhledu),
 * silný obrys a pojmenované plochy pro čtečku. Scény se skládají
 * z pomocných tvarů (pes, osoba, vozidlo, dům…), aby obrázky byly
 * poznatelné a konzistentní, ne náhodné geometrické tvary.
 */
export interface ColoringShape {
  id: string;
  kind: "path" | "circle" | "rect" | "polygon" | "ellipse";
  d?: string;
  cx?: number; cy?: number; r?: number; rx?: number; ry?: number;
  x?: number; y?: number; width?: number; height?: number; points?: string;
  label: string;
}
export interface ColoringPage {
  id: string;
  title: string;
  category: string;
  shapes: ColoringShape[];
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

const c = (id: string, cx: number, cy: number, r: number, label: string): ColoringShape =>
  ({ id, kind: "circle", cx, cy, r, label });
const e = (id: string, cx: number, cy: number, rx: number, ry: number, label: string): ColoringShape =>
  ({ id, kind: "ellipse", cx, cy, rx, ry, label });
const r = (id: string, x: number, y: number, width: number, height: number, label: string): ColoringShape =>
  ({ id, kind: "rect", x, y, width, height, label });
const poly = (id: string, points: string, label: string): ColoringShape =>
  ({ id, kind: "polygon", points, label });
const path = (id: string, d: string, label: string): ColoringShape =>
  ({ id, kind: "path", d, label });

/** Hlava Sama (pejsek) se středem cx,cy a měřítkem s (1 = r 105). */
function samHead(p: string, cx: number, cy: number, s: number): ColoringShape[] {
  const u = (v: number) => Math.round(v * s);
  return [
    e(`${p}-ear-l`, cx - u(105), cy - u(15), u(52), u(88), "Ucho Sama"),
    e(`${p}-ear-r`, cx + u(105), cy - u(15), u(52), u(88), "Ucho Sama"),
    c(`${p}-head`, cx, cy, u(105), "Hlava Sama"),
    e(`${p}-patch`, cx + u(48), cy - u(38), u(34), u(30), "Skvrna u oka"),
    c(`${p}-eye-l`, cx - u(38), cy - u(28), u(13), "Oko"),
    c(`${p}-eye-r`, cx + u(48), cy - u(38), u(13), "Oko"),
    e(`${p}-muzzle`, cx, cy + u(48), u(56), u(44), "Čumáček"),
    e(`${p}-nose`, cx, cy + u(30), u(25), u(18), "Nos"),
    path(`${p}-tongue`, `M${cx - u(18)} ${cy + u(78)} Q${cx} ${cy + u(118)} ${cx + u(18)} ${cy + u(78)} Q${cx} ${cy + u(92)} ${cx - u(18)} ${cy + u(78)} Z`, "Jazyk"),
    path(`${p}-collar`, `M${cx - u(105)} ${cy + u(118)} Q${cx} ${cy + u(165)} ${cx + u(105)} ${cy + u(118)} L${cx + u(118)} ${cy + u(162)} Q${cx} ${cy + u(212)} ${cx - u(118)} ${cy + u(162)} Z`, "Obojek"),
    c(`${p}-tag`, cx, cy + u(168), u(27), "Známka na obojku"),
  ];
}

/** Celý Sam z boku, tělo se středem cx,cy. */
function samBody(p: string, cx: number, cy: number, s: number): ColoringShape[] {
  const u = (v: number) => Math.round(v * s);
  return [
    path(`${p}-tail`, `M${cx - u(120)} ${cy - u(30)} Q${cx - u(185)} ${cy - u(95)} ${cx - u(160)} ${cy - u(140)} Q${cx - u(105)} ${cy - u(105)} ${cx - u(88)} ${cy - u(55)} Z`, "Ocas"),
    e(`${p}-body`, cx, cy, u(125), u(78), "Tělo Sama"),
    e(`${p}-spot`, cx - u(35), cy - u(18), u(42), u(32), "Skvrna na těle"),
    r(`${p}-leg-fl`, cx + u(62), cy + u(55), u(34), u(88), "Přední noha"),
    r(`${p}-leg-fr`, cx + u(18), cy + u(58), u(34), u(85), "Přední noha"),
    r(`${p}-leg-bl`, cx - u(105), cy + u(55), u(34), u(88), "Zadní noha"),
    r(`${p}-leg-br`, cx - u(62), cy + u(58), u(34), u(85), "Zadní noha"),
    c(`${p}-head`, cx + u(128), cy - u(78), u(72), "Hlava Sama"),
    e(`${p}-ear`, cx + u(88), cy - u(95), u(30), u(58), "Ucho"),
    e(`${p}-muzzle`, cx + u(172), cy - u(52), u(40), u(32), "Čumáček"),
    e(`${p}-nose`, cx + u(198), cy - u(64), u(17), u(13), "Nos"),
    c(`${p}-eye`, cx + u(140), cy - u(95), u(11), "Oko"),
    path(`${p}-collar`, `M${cx + u(72)} ${cy - u(38)} Q${cx + u(112)} ${cy - u(8)} ${cx + u(152)} ${cy - u(30)} L${cx + u(160)} ${cy + u(2)} Q${cx + u(112)} ${cy + u(26)} ${cx + u(64)} ${cy - u(6)} Z`, "Obojek"),
  ];
}

/** Osoba v uniformě; hat: helma / čepice / klobouk. */
function person(p: string, cx: number, top: number, s: number, hat: "helmet" | "cap" | "none"): ColoringShape[] {
  const u = (v: number) => Math.round(v * s);
  const shapes: ColoringShape[] = [
    c(`${p}-head`, cx, top + u(52), u(46), "Hlava"),
    path(`${p}-body`, `M${cx - u(58)} ${top + u(250)} L${cx - u(48)} ${top + u(118)} Q${cx} ${top + u(92)} ${cx + u(48)} ${top + u(118)} L${cx + u(58)} ${top + u(250)} Z`, "Uniforma"),
    path(`${p}-arm-l`, `M${cx - u(48)} ${top + u(125)} L${cx - u(102)} ${top + u(215)} L${cx - u(72)} ${top + u(238)} L${cx - u(38)} ${top + u(170)} Z`, "Ruka"),
    path(`${p}-arm-r`, `M${cx + u(48)} ${top + u(125)} L${cx + u(102)} ${top + u(215)} L${cx + u(72)} ${top + u(238)} L${cx + u(38)} ${top + u(170)} Z`, "Ruka"),
    r(`${p}-belt`, cx - u(56), top + u(222), u(112), u(26), "Pásek"),
    r(`${p}-leg-l`, cx - u(54), top + u(250), u(46), u(105), "Nohavice"),
    r(`${p}-leg-r`, cx + u(8), top + u(250), u(46), u(105), "Nohavice"),
    r(`${p}-boot-l`, cx - u(58), top + u(352), u(56), u(26), "Bota"),
    r(`${p}-boot-r`, cx + u(2), top + u(352), u(56), u(26), "Bota"),
    c(`${p}-badge`, cx + u(28), top + u(158), u(15), "Odznak"),
    r(`${p}-stripe`, cx - u(48), top + u(185), u(96), u(18), "Reflexní pruh"),
  ];
  if (hat === "helmet") {
    shapes.push(
      path(`${p}-helmet`, `M${cx - u(62)} ${top + u(42)} A${u(62)} ${u(58)} 0 0 1 ${cx + u(62)} ${top + u(42)} Z`, "Helma"),
      r(`${p}-brim`, cx - u(76), top + u(38), u(152), u(18), "Okraj helmy"),
    );
  } else if (hat === "cap") {
    shapes.push(
      path(`${p}-cap`, `M${cx - u(50)} ${top + u(30)} A${u(50)} ${u(44)} 0 0 1 ${cx + u(50)} ${top + u(30)} Z`, "Čepice"),
      path(`${p}-peak`, `M${cx - u(50)} ${top + u(30)} L${cx + u(88)} ${top + u(30)} Q${cx + u(92)} ${top + u(48)} ${cx + u(50)} ${top + u(46)} L${cx - u(50)} ${top + u(46)} Z`, "Kšilt čepice"),
    );
  }
  return shapes;
}

/** Záchranářské vozidlo z boku (hasiči / sanitka / policie). */
function vehicle(p: string, kind: "fire" | "ambulance" | "police"): ColoringShape[] {
  const shapes: ColoringShape[] = [
    path(`${p}-body`, "M35 300 L35 150 Q35 132 55 132 L215 132 L262 195 L330 205 Q362 210 362 245 L362 300 L322 300 A42 42 0 0 0 238 300 L152 300 A42 42 0 0 0 68 300 Z", "Karoserie vozidla"),
    path(`${p}-window-back`, "M58 155 L128 155 L128 205 L58 205 Z", "Okno"),
    path(`${p}-window-front`, "M142 155 L205 155 L240 200 L142 200 Z", "Okno řidiče"),
    r(`${p}-stripe`, 35, 238, 327, 26, "Pruh na vozidle"),
    c(`${p}-wheel-b`, 110, 302, 40, "Kolo"),
    c(`${p}-wheel-f`, 280, 302, 40, "Kolo"),
    c(`${p}-hub-b`, 110, 302, 17, "Střed kola"),
    c(`${p}-hub-f`, 280, 302, 17, "Střed kola"),
    r(`${p}-lightbar`, 150, 108, 92, 24, "Maják"),
    e(`${p}-headlight`, 348, 232, 14, 11, "Světlo"),
  ];
  if (kind === "fire") {
    shapes.push(
      r(`${p}-ladder`, 48, 92, 190, 16, "Žebřík"),
      r(`${p}-ladder2`, 48, 70, 190, 14, "Žebřík"),
      r(`${p}-hose`, 58, 262, 120, 30, "Hadice"),
      r(`${p}-door`, 248, 212, 58, 86, "Dveře kabiny"),
    );
  } else if (kind === "ambulance") {
    shapes.push(
      path(`${p}-cross`, "M78 168 h26 v-26 h26 v26 h26 v26 h-26 v26 h-26 v-26 h-26 Z", "Kříž záchranářů"),
      r(`${p}-door`, 235, 215, 62, 82, "Dveře sanitky"),
    );
  } else {
    shapes.push(
      c(`${p}-badge`, 92, 182, 30, "Policejní odznak"),
      poly(`${p}-star`, "92,162 99,178 116,178 102,188 107,205 92,195 77,205 82,188 68,178 85,178", "Hvězda odznaku"),
      r(`${p}-door`, 235, 215, 62, 82, "Dveře auta"),
    );
  }
  return shapes;
}

function house(p: string, cx: number, base: number, s: number): ColoringShape[] {
  const u = (v: number) => Math.round(v * s);
  return [
    r(`${p}-walls`, cx - u(110), base - u(170), u(220), u(170), "Stěny domu"),
    poly(`${p}-roof`, `${cx - u(135)},${base - u(165)} ${cx},${base - u(265)} ${cx + u(135)},${base - u(165)}`, "Střecha"),
    r(`${p}-chimney`, cx + u(58), base - u(262), u(38), u(72), "Komín"),
    r(`${p}-door`, cx - u(32), base - u(112), u(64), u(112), "Dveře"),
    c(`${p}-knob`, cx + u(18), base - u(56), u(8), "Klika"),
    r(`${p}-win-l`, cx - u(92), base - u(140), u(48), u(52), "Okno"),
    r(`${p}-win-r`, cx + u(44), base - u(140), u(48), u(52), "Okno"),
    r(`${p}-path`, cx - u(28), base, u(56), u(34), "Cestička"),
  ];
}

function tree(p: string, cx: number, base: number, s: number): ColoringShape[] {
  const u = (v: number) => Math.round(v * s);
  return [
    r(`${p}-trunk`, cx - u(16), base - u(95), u(32), u(95), "Kmen stromu"),
    c(`${p}-crown`, cx, base - u(165), u(78), "Koruna stromu"),
    c(`${p}-apple1`, cx - u(38), base - u(145), u(15), "Jablko"),
    c(`${p}-apple2`, cx + u(42), base - u(185), u(15), "Jablko"),
    c(`${p}-apple3`, cx + u(8), base - u(118), u(15), "Jablko"),
  ];
}

function sunCloud(p: string): ColoringShape[] {
  return [
    c(`${p}-sun`, 322, 72, 40, "Slunce"),
    path(`${p}-cloud`, "M38 96 a34 30 0 0 1 30-28 a40 34 0 0 1 74-6 a30 28 0 0 1 26 34 Z", "Mrak"),
  ];
}

const ground = (p: string, label = "Země"): ColoringShape =>
  path(`${p}-ground`, "M15 402 Q200 378 385 402 L385 432 L15 432 Z", label);

export const COLORING_PAGES: ColoringPage[] = [
  // --- Sam ---
  { id: "sam-hlava", title: "Sam", category: "Sam", shapes: [...samHead("s", 200, 185, 1.15), ground("s")] },
  { id: "sam-cely", title: "Sam na procházce", category: "Sam", shapes: [...sunCloud("s"), ...samBody("s", 185, 265, 0.95), ground("s", "Tráva")] },
  { id: "sam-micek", title: "Sam a míček", category: "Sam", shapes: [...samBody("s", 175, 250, 0.9), c("ball", 335, 368, 42, "Míček"), path("ball-stripe", "M298 345 Q335 368 372 345 L372 368 Q335 392 298 368 Z", "Pruh na míčku"), ground("s", "Tráva")] },
  { id: "sam-telefon", title: "Sam volá pomoc", category: "Sam", shapes: [...samHead("s", 150, 170, 0.95),
    r("phone", 272, 120, 92, 185, "Telefon"), r("screen", 286, 145, 64, 105, "Obrazovka telefonu"),
    c("btn112", 318, 278, 17, "Tlačítko volání"), ground("s")] },
  { id: "sam-bouda", title: "Samova bouda", category: "Sam", shapes: [
    r("walls", 85, 215, 230, 165, "Bouda"), poly("roof", "60,220 200,105 340,220", "Střecha boudy"),
    path("door", "M155 380 L155 285 A45 45 0 0 1 245 285 L245 380 Z", "Vchod do boudy"),
    ...samHead("s", 200, 320, 0.42), e("bowl2", 320, 395, 42, 16, "Miska"), ground("s", "Tráva")] },
  // --- Hasiči ---
  { id: "hasicske-auto", title: "Hasičské auto", category: "Hasiči", shapes: [...vehicle("v", "fire"), ground("v", "Silnice")] },
  { id: "hasic", title: "Hasič Tom", category: "Hasiči", shapes: [...person("p", 170, 30, 1, "helmet"),
    path("hose", "M258 240 Q330 260 345 180 L368 190 Q350 300 262 278 Z", "Hadice"),
    path("water", "M345 180 Q320 110 250 95 Q330 80 368 150 Z", "Voda z hadice"), ground("p")] },
  { id: "hasic-helma", title: "Hasičská helma", category: "Hasiči", shapes: [
    path("helmet", "M75 255 A125 118 0 0 1 325 255 Z", "Helma"), r("brim", 45, 248, 310, 34, "Okraj helmy"),
    c("badge", 200, 175, 42, "Odznak na helmě"), poly("flame", "200,140 222,178 208,178 224,205 176,205 192,178 178,178", "Plamínek"),
    r("strap", 150, 282, 100, 60, "Pásek helmy"), c("rivet-l", 105, 232, 13, "Nýt"), c("rivet-r", 295, 232, 13, "Nýt"), ground("h")] },
  { id: "hydrant", title: "Požární hydrant", category: "Hasiči", shapes: [
    r("body", 155, 170, 90, 205, "Hydrant"), path("top", "M155 175 A45 48 0 0 1 245 175 Z", "Vršek hydrantu"),
    c("cap-l", 128, 245, 30, "Víčko"), c("cap-r", 272, 245, 30, "Víčko"), c("cap-c", 200, 250, 26, "Víčko"),
    r("base", 132, 372, 136, 30, "Podstavec"), ...sunCloud("h"), ground("h", "Chodník")] },
  { id: "hasici-dum", title: "Hasiči u domu", category: "Hasiči", shapes: [...house("h", 140, 385, 0.82), ...person("p", 318, 95, 0.72, "helmet"), ground("x")] },
  // --- Zdravotníci ---
  { id: "sanitka", title: "Sanitka", category: "Zdravotníci", shapes: [...vehicle("v", "ambulance"), ground("v", "Silnice")] },
  { id: "zdravotnice", title: "Zdravotnice Lucka", category: "Zdravotníci", shapes: [...person("p", 200, 30, 1, "cap"),
    path("cross", "M182 150 h14 v-14 h14 v14 h14 v14 h-14 v14 h-14 v-14 h-14 Z", "Kříž na uniformě"), ground("p")] },
  { id: "lekarnicka", title: "Lékárnička", category: "Zdravotníci", shapes: [
    r("box", 65, 175, 270, 190, "Lékárnička"), path("handle", "M145 175 L145 130 Q200 100 255 130 L255 175 L228 175 L228 142 Q200 125 172 142 L172 175 Z", "Ucho lékárničky"),
    path("cross", "M178 218 h20 v-20 h20 v20 h20 v20 h-20 v20 h-20 v-20 h-20 Z", "Kříž"),
    r("latch", 182, 330, 36, 35, "Zámek lékárničky"), r("plaster1", 88, 318, 62, 24, "Náplast"), r("plaster2", 250, 318, 62, 24, "Náplast"), ground("l")] },
  { id: "naplast", title: "Náplast a srdíčko", category: "Zdravotníci", shapes: [
    path("heart", "M200 350 C90 265 70 185 118 140 C158 105 200 132 200 168 C200 132 242 105 282 140 C330 185 310 265 200 350 Z", "Srdíčko"),
    r("plaster", 105, 215, 190, 62, "Náplast"), e("pad", 200, 246, 42, 24, "Polštářek náplasti"),
    c("dot1", 140, 246, 9, "Dírka"), c("dot2", 260, 246, 9, "Dírka"), c("dot3", 165, 246, 9, "Dírka"), ground("n")] },
  { id: "stetoskop", title: "Stetoskop", category: "Zdravotníci", shapes: [
    path("tube", "M120 90 L120 230 Q120 330 225 330 Q320 330 320 245 L320 215 L272 215 L272 245 Q272 282 225 282 Q168 282 168 230 L168 90 Z", "Hadička stetoskopu"),
    c("ear-l", 120, 78, 24, "Sluchátko"), c("ear-r", 168, 78, 24, "Sluchátko"),
    c("chest", 296, 185, 42, "Kulatá část stetoskopu"), c("chest-in", 296, 185, 22, "Střed"), r("clip", 132, 150, 24, 40, "Spona"), ground("s")] },
  // --- Policie ---
  { id: "policejni-auto", title: "Policejní auto", category: "Policie", shapes: [...vehicle("v", "police"), ground("v", "Silnice")] },
  { id: "policistka", title: "Policistka Ema", category: "Policie", shapes: [...person("p", 200, 30, 1, "cap"), ground("p")] },
  { id: "policejni-odznak", title: "Policejní odznak", category: "Policie", shapes: [
    path("shield", "M200 55 L315 95 L315 215 Q315 330 200 385 Q85 330 85 215 L85 95 Z", "Štít odznaku"),
    poly("star", "200,130 226,195 295,198 241,240 258,308 200,268 142,308 159,240 105,198 174,195", "Hvězda"),
    c("center", 200, 222, 26, "Střed odznaku"), c("rivet1", 120, 120, 12, "Nýt"), c("rivet2", 280, 120, 12, "Nýt"), r("banner", 130, 330, 140, 30, "Stuha odznaku"), ground("o")] },
  { id: "semafor", title: "Semafor", category: "Policie", shapes: [
    r("pole", 188, 300, 24, 105, "Sloupek semaforu"), r("box", 140, 55, 120, 255, "Semafor"),
    c("red", 200, 105, 36, "Červené světlo — stůj"), c("yellow", 200, 185, 36, "Žluté světlo — pozor"),
    c("green", 200, 265, 36, "Zelené světlo — můžeš jít"), ...sunCloud("s"), ground("s", "Chodník")] },
  // --- Bezpečí doma ---
  { id: "dum", title: "Náš dům", category: "Bezpečí doma", shapes: [...sunCloud("d"), ...house("h", 200, 385, 1), ground("d", "Tráva")] },
  { id: "hasici-pristroj", title: "Hasicí přístroj", category: "Bezpečí doma", shapes: [
    r("body", 150, 165, 105, 215, "Hasicí přístroj"), r("neck", 182, 128, 40, 40, "Hrdlo"),
    path("handle", "M150 128 L255 105 L262 128 L205 142 Z", "Rukojeť"),
    path("hose", "M255 118 Q330 150 322 245 L292 245 Q298 175 248 140 Z", "Hadice"),
    poly("nozzle", "292,245 322,245 335,285 280,285", "Tryska"),
    r("label", 168, 225, 70, 85, "Štítek"), ground("h")] },
  { id: "kuchyne", title: "Bezpečně v kuchyni", category: "Bezpečí doma", shapes: [
    r("stove", 70, 235, 170, 150, "Sporák"), e("pot2", 155, 215, 62, 30, "Hrnec"),
    r("pot-body", 98, 212, 114, 58, "Hrnec"), r("oven", 95, 295, 120, 70, "Trouba"),
    r("fridge", 272, 120, 95, 265, "Lednice"), r("fridge-door", 272, 215, 95, 14, "Dveře lednice"),
    c("magnet", 320, 165, 16, "Magnetka"), ground("k", "Podlaha")] },
  { id: "telefon112", title: "Telefon 112", category: "Bezpečí doma", shapes: [
    r("phone", 125, 60, 150, 320, "Telefon"), r("screen", 142, 92, 116, 190, "Obrazovka"),
    c("k1", 165, 318, 16, "Klávesa"), c("k2", 200, 318, 16, "Klávesa"), c("k3", 235, 318, 16, "Klávesa"),
    c("call", 200, 355, 18, "Tlačítko volání"),
    path("heart", "M200 225 C150 185 142 150 165 132 C185 118 200 134 200 148 C200 134 215 118 235 132 C258 150 250 185 200 225 Z", "Srdíčko na obrazovce"),
    ground("t")] },
  { id: "detektor", title: "Hlásič kouře", category: "Bezpečí doma", shapes: [
    e("body", 200, 190, 130, 95, "Hlásič kouře"), e("ring", 200, 190, 88, 60, "Kroužek hlásiče"),
    c("light", 200, 190, 26, "Kontrolka"),
    path("sound1", "M70 300 Q200 345 330 300 L330 330 Q200 375 70 330 Z", "Zvuk hlásiče"), c("dot1", 140, 160, 12, "Otvor hlásiče"), c("dot2", 260, 160, 12, "Otvor hlásiče"), c("dot3", 200, 120, 12, "Otvor hlásiče"),
    ground("d")] },
  // --- Bezpečí venku ---
  { id: "prechod", title: "Přechod pro chodce", category: "Bezpečí venku", shapes: [
    poly("sign", "200,45 285,150 115,150", "Značka přechodu"), poly("sign-in", "200,72 262,140 138,140", "Vnitřek značky"),
    r("pole", 190, 150, 20, 110, "Sloupek značky"),
    r("stripe1", 45, 300, 70, 95, "Pruh přechodu"), r("stripe2", 140, 300, 70, 95, "Pruh přechodu"),
    r("stripe3", 235, 300, 70, 95, "Pruh přechodu"), r("road", 15, 285, 370, 18, "Silnice")] },
  { id: "kolo-helma", title: "Kolo a helma", category: "Bezpečí venku", shapes: [
    c("wheel-b", 105, 320, 62, "Zadní kolo"), c("wheel-f", 300, 320, 62, "Přední kolo"),
    path("frame", "M105 320 L185 215 L300 320 L205 320 L160 245 Z", "Rám kola"),
    r("seat", 150, 195, 62, 18, "Sedlo"), path("bars", "M272 200 L318 188 L326 208 L285 222 Z", "Řídítka"),
    path("helmet", "M120 120 A72 62 0 0 1 264 120 Z", "Helma"), r("helmet-brim", 105, 114, 175, 20, "Okraj helmy"),
    ground("k", "Cesta")] },
  { id: "autobus", title: "Autobus", category: "Bezpečí venku", shapes: [
    r("body", 45, 120, 310, 185, "Autobus"), r("win1", 65, 145, 62, 58, "Okno"), r("win2", 140, 145, 62, 58, "Okno"),
    r("win3", 215, 145, 62, 58, "Okno"), r("door", 292, 145, 48, 160, "Dveře autobusu"),
    r("stripe", 45, 238, 310, 24, "Pruh autobusu"),
    c("wheel-b", 115, 310, 38, "Kolo"), c("wheel-f", 285, 310, 38, "Kolo"), ground("a", "Silnice")] },
  { id: "hriste", title: "Skluzavka na hřišti", category: "Bezpečí venku", shapes: [...sunCloud("h"),
    poly("slide", "120,150 165,150 300,360 240,360", "Skluzavka"),
    r("ladder", 92, 150, 26, 215, "Žebřík"), r("step1", 78, 200, 54, 16, "Příčka"), r("step2", 78, 262, 54, 16, "Příčka"),
    r("step3", 78, 324, 54, 16, "Příčka"), poly("roof", "70,150 145,88 220,150", "Stříška"),
    ...tree("t", 335, 400, 0.62), ground("h", "Tráva")] },
  // --- Zvířata ---
  { id: "kocka", title: "Kočka", category: "Zvířata", shapes: [
    poly("ear-l", "105,130 125,55 175,105", "Ucho kočky"), poly("ear-r", "295,130 275,55 225,105", "Ucho kočky"),
    c("head", 200, 205, 105, "Hlava kočky"), c("eye-l", 162, 190, 13, "Oko"), c("eye-r", 238, 190, 13, "Oko"),
    poly("nose", "185,228 215,228 200,248", "Nos kočky"),
    e("muzzle", 200, 262, 48, 32, "Čumáček"), path("collar", "M118 292 Q200 332 282 292 L292 326 Q200 368 108 326 Z", "Obojek"),
    c("bell", 200, 332, 20, "Rolnička"), ground("k")] },
  { id: "sova", title: "Sova", category: "Zvířata", shapes: [
    e("body", 200, 235, 105, 140, "Tělo sovy"), e("belly", 200, 285, 62, 82, "Bříško"),
    c("eye-l", 158, 165, 34, "Oko sovy"), c("eye-r", 242, 165, 34, "Oko sovy"),
    poly("beak", "182,205 218,205 200,232", "Zobák"),
    path("wing-l", "M105 200 Q55 280 110 350 Q135 280 128 215 Z", "Křídlo"),
    path("wing-r", "M295 200 Q345 280 290 350 Q265 280 272 215 Z", "Křídlo"),
    r("branch", 60, 378, 280, 24, "Větev"), ground("s")] },
  { id: "liska", title: "Liška", category: "Zvířata", shapes: [
    poly("ear-l", "100,140 115,45 180,105", "Ucho lišky"), poly("ear-r", "300,140 285,45 220,105", "Ucho lišky"),
    path("head", "M95 150 Q200 95 305 150 Q300 285 200 360 Q100 285 95 150 Z", "Hlava lišky"),
    path("cheeks", "M120 225 Q200 275 280 225 Q265 320 200 360 Q135 320 120 225 Z", "Tváře lišky"),
    c("eye-l", 155, 195, 12, "Oko"), c("eye-r", 245, 195, 12, "Oko"),
    e("nose", 200, 330, 20, 15, "Nos lišky"), ground("l", "Tráva")] },
  { id: "ryba", title: "Ryba", category: "Zvířata", shapes: [
    path("body", "M55 220 Q170 110 295 220 Q170 330 55 220 Z", "Tělo ryby"),
    poly("tail", "295,220 365,150 365,290", "Ocas ryby"),
    c("eye", 125, 200, 15, "Oko ryby"),
    path("fin", "M185 165 Q225 115 265 155 Q225 185 185 165 Z", "Ploutev"),
    path("stripe", "M185 140 Q215 220 185 300 L225 285 Q250 220 225 155 Z", "Pruh ryby"),
    c("bubble1", 85, 105, 20, "Bublina"), c("bubble2", 130, 70, 14, "Bublina"), c("bubble3", 60, 60, 11, "Bublina"),
    ground("r", "Voda")] },
  { id: "motyl", title: "Motýl", category: "Zvířata", shapes: [
    e("wing-tl", 118, 160, 82, 62, "Křídlo motýla"), e("wing-tr", 282, 160, 82, 62, "Křídlo motýla"),
    e("wing-bl", 128, 278, 68, 55, "Křídlo motýla"), e("wing-br", 272, 278, 68, 55, "Křídlo motýla"),
    e("body", 200, 225, 26, 95, "Tělo motýla"), c("head", 200, 112, 30, "Hlava motýla"),
    c("dot1", 118, 160, 20, "Tečka na křídle"), c("dot2", 282, 160, 20, "Tečka na křídle"),
    c("dot3", 128, 278, 15, "Tečka na křídle"), c("dot4", 272, 278, 15, "Tečka na křídle"),
    ground("m", "Louka")] },
  { id: "kun", title: "Kůň", category: "Zvířata", shapes: [
    e("body", 185, 255, 118, 72, "Tělo koně"),
    path("neck", "M262 215 L322 110 L362 132 L318 250 Z", "Krk koně"),
    path("head", "M318 105 L382 150 L368 192 L305 160 Z", "Hlava koně"),
    poly("ear", "318,108 330,68 350,102", "Ucho koně"),
    path("mane", "M300 100 Q255 160 262 235 L292 228 Q285 165 322 118 Z", "Hříva"),
    path("tail", "M75 215 Q30 290 55 370 L88 360 Q75 290 100 235 Z", "Ocas koně"),
    r("leg1", 95, 305, 30, 85, "Noha"), r("leg2", 140, 308, 30, 82, "Noha"),
    r("leg3", 225, 308, 30, 82, "Noha"), r("leg4", 262, 305, 30, 85, "Noha"),
    c("eye", 335, 138, 9, "Oko"), ground("k", "Louka")] },
  // --- Vánoce ---
  { id: "stromek", title: "Sam u stromečku", category: "Vánoce", shapes: [
    poly("star", "200,22 216,60 256,60 224,84 236,124 200,100 164,124 176,84 144,60 184,60", "Hvězda"),
    poly("tree1", "200,78 272,178 128,178", "Stromeček"), poly("tree2", "200,142 302,262 98,262", "Stromeček"),
    poly("tree3", "200,212 332,348 68,348", "Stromeček"), r("trunk", 178, 348, 44, 42, "Kmen"),
    c("ball1", 172, 205, 18, "Ozdoba"), c("ball2", 242, 272, 18, "Ozdoba"), c("ball3", 148, 312, 18, "Ozdoba"),
    c("ball4", 225, 165, 15, "Ozdoba"), ground("s", "Sníh")] },
  { id: "snehulak", title: "Sněhulák", category: "Vánoce", shapes: [
    c("body", 200, 318, 92, "Tělo sněhuláka"), c("head", 200, 168, 66, "Hlava sněhuláka"),
    path("hat", "M148 122 L252 122 L242 48 L158 48 Z", "Klobouk"), r("brim", 126, 116, 148, 20, "Okraj klobouku"),
    poly("nose", "200,162 278,178 200,192", "Mrkev místo nosu"),
    path("scarf", "M142 218 Q200 248 258 218 L258 252 Q200 282 142 252 Z", "Šála"),
    r("scarf2", 232, 242, 38, 88, "Šála"), c("btn1", 200, 300, 11, "Knoflík"), c("btn2", 200, 342, 11, "Knoflík"),
    ground("s", "Sníh")] },
  { id: "darky", title: "Vánoční dárky", category: "Vánoce", shapes: [
    r("box1", 50, 238, 145, 140, "Dárek"), r("lid1", 40, 210, 165, 36, "Víko dárku"),
    r("ribbon1", 110, 210, 28, 168, "Stuha"),
    r("box2", 228, 282, 122, 96, "Dárek"), r("lid2", 218, 256, 142, 34, "Víko dárku"),
    r("ribbon2", 276, 256, 26, 122, "Stuha"),
    e("bow1", 92, 178, 40, 25, "Mašle"), e("bow2", 156, 178, 40, 25, "Mašle"),
    poly("star", "305,62 318,96 354,96 325,118 336,154 305,132 274,154 285,118 256,96 292,96", "Hvězda"),
    ground("d", "Sníh")] },
  { id: "sanky", title: "Sam na sáňkách", category: "Vánoce", shapes: [
    ...samHead("s", 165, 185, 0.72),
    path("sled", "M65 315 L335 315 L302 362 L98 362 Z", "Sáňky"),
    path("runner", "M48 392 Q200 414 358 378 L364 404 Q200 442 54 418 Z", "Lyžiny sáněk"),
    poly("tree", "330,80 372,195 288,195", "Strom"), r("trunk", 320, 195, 20, 32, "Kmen"),
    c("snow1", 70, 90, 13, "Vločka"), c("snow2", 120, 55, 10, "Vločka"), c("snow3", 265, 70, 11, "Vločka")] },
  { id: "zvonek", title: "Vánoční zvonek", category: "Vánoce", shapes: [
    path("bell", "M200 95 Q285 130 285 255 L300 315 L100 315 L115 255 Q115 130 200 95 Z", "Zvonek"),
    r("band", 100, 282, 200, 33, "Pruh zvonku"), c("clapper", 200, 348, 30, "Srdce zvonku"),
    e("bow-l", 152, 82, 46, 28, "Mašle"), e("bow-r", 248, 82, 46, 28, "Mašle"), c("bow-c", 200, 82, 20, "Střed mašle"),
    poly("star", "200,165 214,202 253,202 222,226 234,264 200,240 166,264 178,226 147,202 186,202", "Hvězda na zvonku"),
    ground("z", "Sníh")] },
];
