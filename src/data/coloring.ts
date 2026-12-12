export interface ColoringShape {
  id: string;
  kind: "path" | "circle" | "rect" | "polygon" | "ellipse";
  d?: string;
  cx?: number; cy?: number; r?: number; rx?: number; ry?: number;
  x?: number; y?: number; width?: number; height?: number; points?: string;
  label: string;
}
export interface ColoringPage { id: string; title: string; shapes: ColoringShape[] }

export const COLORING_PALETTE = [
  "#e63946", "#f4842c", "#ffd23f", "#7bc950", "#1f7a68", "#3e7fb8",
  "#7b5ea7", "#ef7aa5", "#8a5a33", "#9ad0ec", "#c0c8cc", "#18332e", "#ffffff",
];

export const COLORING_PAGES: ColoringPage[] = [
  { id: "sam", title: "Sam", shapes: [
    { id: "ear-l", kind: "ellipse", cx: 95, cy: 150, rx: 55, ry: 85, label: "Ucho" },
    { id: "ear-r", kind: "ellipse", cx: 305, cy: 150, rx: 55, ry: 85, label: "Ucho" },
    { id: "head", kind: "circle", cx: 200, cy: 165, r: 105, label: "Hlava" },
    { id: "muzzle", kind: "ellipse", cx: 200, cy: 215, rx: 55, ry: 42, label: "Čumáček" },
    { id: "nose", kind: "ellipse", cx: 200, cy: 198, rx: 24, ry: 17, label: "Nos" },
    { id: "collar", kind: "path", d: "M95 300 Q200 345 305 300 L320 345 Q200 395 80 345 Z", label: "Obojek" },
    { id: "tag", kind: "circle", cx: 200, cy: 335, r: 28, label: "Známka" },
  ]},
  { id: "stromecek", title: "Sam u stromečku", shapes: [
    { id: "star", kind: "polygon", points: "200,25 215,62 254,62 223,85 235,122 200,99 165,122 177,85 146,62 185,62", label: "Hvězda" },
    { id: "tree1", kind: "polygon", points: "200,80 270,175 130,175", label: "Stromeček" },
    { id: "tree2", kind: "polygon", points: "200,140 300,255 100,255", label: "Stromeček" },
    { id: "tree3", kind: "polygon", points: "200,210 330,340 70,340", label: "Stromeček" },
    { id: "trunk", kind: "rect", x: 178, y: 340, width: 44, height: 45, label: "Kmen" },
    { id: "ball1", kind: "circle", cx: 175, cy: 200, r: 17, label: "Ozdoba" },
    { id: "ball2", kind: "circle", cx: 240, cy: 265, r: 17, label: "Ozdoba" },
    { id: "ball3", kind: "circle", cx: 150, cy: 305, r: 17, label: "Ozdoba" },
    { id: "ground", kind: "rect", x: 30, y: 385, width: 340, height: 30, label: "Sníh" },
  ]},
  { id: "snehulak", title: "Sam a sněhulák", shapes: [
    { id: "body", kind: "circle", cx: 200, cy: 310, r: 95, label: "Tělo sněhuláka" },
    { id: "head", kind: "circle", cx: 200, cy: 155, r: 68, label: "Hlava sněhuláka" },
    { id: "hat", kind: "path", d: "M145 105 L255 105 L245 40 L155 40 Z", label: "Klobouk" },
    { id: "brim", kind: "rect", x: 125, y: 100, width: 150, height: 20, label: "Okraj klobouku" },
    { id: "nose", kind: "polygon", points: "200,150 275,165 200,178", label: "Mrkev" },
    { id: "scarf", kind: "path", d: "M140 205 Q200 235 260 205 L260 240 Q200 270 140 240 Z", label: "Šála" },
    { id: "scarf2", kind: "rect", x: 235, y: 230, width: 36, height: 85, label: "Šála" },
    { id: "ground", kind: "rect", x: 30, y: 400, width: 340, height: 25, label: "Sníh" },
  ]},
  { id: "darky", title: "Vánoční dárky", shapes: [
    { id: "box1", kind: "rect", x: 55, y: 230, width: 140, height: 140, label: "Dárek" },
    { id: "lid1", kind: "rect", x: 45, y: 205, width: 160, height: 35, label: "Víko" },
    { id: "ribbon1", kind: "rect", x: 112, y: 205, width: 26, height: 165, label: "Stuha" },
    { id: "box2", kind: "rect", x: 225, y: 270, width: 120, height: 100, label: "Dárek" },
    { id: "lid2", kind: "rect", x: 215, y: 248, width: 140, height: 32, label: "Víko" },
    { id: "ribbon2", kind: "rect", x: 272, y: 248, width: 26, height: 122, label: "Stuha" },
    { id: "bow1", kind: "ellipse", cx: 100, cy: 175, rx: 38, ry: 24, label: "Mašle" },
    { id: "bow2", kind: "ellipse", cx: 155, cy: 175, rx: 38, ry: 24, label: "Mašle" },
    { id: "star", kind: "polygon", points: "300,70 312,100 344,100 318,119 328,150 300,131 272,150 282,119 256,100 288,100", label: "Hvězda" },
  ]},
  { id: "sanky", title: "Sam na sáňkách", shapes: [
    { id: "head", kind: "circle", cx: 150, cy: 150, r: 62, label: "Hlava Sama" },
    { id: "ear", kind: "ellipse", cx: 95, cy: 145, rx: 28, ry: 48, label: "Ucho" },
    { id: "muzzle", kind: "ellipse", cx: 165, cy: 175, rx: 34, ry: 26, label: "Čumáček" },
    { id: "scarf", kind: "path", d: "M100 205 Q155 232 210 205 L215 238 Q155 265 95 238 Z", label: "Šála" },
    { id: "sled", kind: "path", d: "M70 300 L330 300 L300 345 L100 345 Z", label: "Sáňky" },
    { id: "runner", kind: "path", d: "M55 375 Q200 395 355 360 L360 385 Q200 425 60 400 Z", label: "Lyžiny" },
    { id: "snow", kind: "rect", x: 25, y: 405, width: 350, height: 25, label: "Sníh" },
    { id: "tree", kind: "polygon", points: "325,90 365,190 285,190", label: "Strom" },
  ]},
  { id: "hvezda", title: "Vánoční hvězda", shapes: [
    { id: "star", kind: "polygon", points: "200,35 238,140 348,142 260,208 292,315 200,252 108,315 140,208 52,142 162,140", label: "Hvězda" },
    { id: "moon", kind: "path", d: "M320 320 A55 55 0 1 0 320 420 A42 42 0 1 1 320 320 Z", label: "Měsíc" },
    { id: "house", kind: "rect", x: 55, y: 345, width: 110, height: 80, label: "Domek" },
    { id: "roof", kind: "polygon", points: "40,350 110,295 180,350", label: "Střecha" },
    { id: "window", kind: "rect", x: 88, y: 368, width: 42, height: 42, label: "Okno" },
  ]},
];
