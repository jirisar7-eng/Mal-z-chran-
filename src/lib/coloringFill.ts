/**
 * Flood fill pro omalovánky (1.18.22) — čisté funkce bez DOM,
 * testovatelné v Node (tests/omalovanky1822.test.ts).
 *
 * Model: dvě vrstvy. Spodní barevná vrstva (canvas) drží výplně,
 * horní je linkový obrázek (černá linka na bílém) kreslený přes ni
 * v režimu multiply. Výplň se rozlévá jen po pixelech, které nejsou
 * linka — bariéra se počítá z jasu linkového obrázku (práh 128,
 * obrázky jsou dvoubarevné černá/bílá). Díky tomu jde plocha
 * přebarvit i gumovat (bílá výplň) a linka zůstane vždy navrchu.
 */

export type Rgb = [number, number, number];

/** "#rrggbb" → [r, g, b]. Neplatný vstup vrací černou. */
export function hexToRgb(hex: string): Rgb {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [0, 0, 0];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Bariéra = tmavý pixel linky (jas pod prahem). */
export function buildBarrierMask(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  threshold = 128,
): Uint8Array {
  const mask = new Uint8Array(width * height);
  for (let i = 0, p = 0; i < mask.length; i += 1, p += 4) {
    const lum = (data[p] * 299 + data[p + 1] * 587 + data[p + 2] * 114) / 1000;
    mask[i] = lum < threshold ? 1 : 0;
  }
  return mask;
}

/**
 * Tolerance ťuknutí (1.18.23): dítě často ťukne přesně na linku.
 * Když je bod na bariéře, najde nejbližší volný pixel v okolí
 * (výchozí poloměr 14 px obrázku) a vrátí ho jako začátek výplně.
 * Obrázky jsou čistě černobílé (ověřeno na všech 39 PNG), takže
 * práh jasu toleranci nemění — rozhoduje právě tahle vzdálenost.
 */
export function findFillSeed(
  barrier: Uint8Array, width: number, height: number,
  sx: number, sy: number, radius = 14,
): { x: number; y: number } | null {
  const x0 = Math.floor(sx); const y0 = Math.floor(sy);
  if (x0 < 0 || y0 < 0 || x0 >= width || y0 >= height) return null;
  if (!barrier[y0 * width + x0]) return { x: x0, y: y0 };
  let best: { x: number; y: number } | null = null;
  let bestD = Infinity;
  for (let y = Math.max(0, y0 - radius); y <= Math.min(height - 1, y0 + radius); y += 1) {
    for (let x = Math.max(0, x0 - radius); x <= Math.min(width - 1, x0 + radius); x += 1) {
      if (barrier[y * width + x]) continue;
      const d = (x - x0) ** 2 + (y - y0) ** 2;
      if (d < bestD) { bestD = d; best = { x, y }; }
    }
  }
  return best;
}

/**
 * Rozlije barvu z bodu (sx, sy) po souvislé ploše ohraničené
 * bariérou. Mění `data` (RGBA barevné vrstvy) na místě a vrací
 * počet změněných pixelů; 0 = ťuknutí na linku, mimo obrázek,
 * nebo plocha už tuhle barvu má.
 */
export function floodFillRegion(
  data: Uint8ClampedArray,
  barrier: Uint8Array,
  width: number,
  height: number,
  sx: number,
  sy: number,
  rgb: Rgb,
): number {
  const x0 = Math.floor(sx);
  const y0 = Math.floor(sy);
  if (x0 < 0 || y0 < 0 || x0 >= width || y0 >= height) return 0;
  const seed = y0 * width + x0;
  if (barrier[seed]) return 0;
  const sp = seed * 4;
  if (data[sp] === rgb[0] && data[sp + 1] === rgb[1] && data[sp + 2] === rgb[2]) return 0;

  let changed = 0;
  const seen = new Uint8Array(width * height);
  const stack: number[] = [seed];
  while (stack.length > 0) {
    const idx = stack.pop() as number;
    const y = Math.floor(idx / width);
    let x = idx - y * width;
    // Doleva na začátek řádku plochy.
    while (x > 0 && !barrier[y * width + x - 1] && !seen[y * width + x - 1]) x -= 1;
    let spanUp = false;
    let spanDown = false;
    for (; x < width; x += 1) {
      const i = y * width + x;
      if (barrier[i] || seen[i]) break;
      seen[i] = 1;
      const p = i * 4;
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
      changed += 1;
      if (y > 0) {
        const up = i - width;
        if (!barrier[up] && !seen[up]) {
          if (!spanUp) { stack.push(up); spanUp = true; }
        } else spanUp = false;
      }
      if (y < height - 1) {
        const down = i + width;
        if (!barrier[down] && !seen[down]) {
          if (!spanDown) { stack.push(down); spanDown = true; }
        } else spanDown = false;
      }
    }
  }
  return changed;
}
