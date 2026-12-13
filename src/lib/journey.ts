/**
 * Cesta pokroku (1.18.22): pozice 23 zastávek nad ilustrací.
 * Souřadnice v procentech obrázku, pořadí od startu k cíli.
 * Denní obrázek (světlý vzhled) je na šířku, noční (tmavý/OLED)
 * na výšku — proto dvě sady pozic pro tytéž zastávky.
 */
export const JOURNEY_DAY: ReadonlyArray<readonly [number, number]> = [
  [4, 94], [15, 91], [26, 88], [37, 85], [50, 81], [61, 76],
  [67, 71], [64, 65], [58, 61], [49, 58], [40, 56], [34, 53],
  [41, 51], [50, 51], [58, 50], [66, 48], [69, 43], [63, 39],
  [55, 36], [47, 34], [54, 29], [64, 27], [74, 24],
];
export const JOURNEY_NIGHT: ReadonlyArray<readonly [number, number]> = [
  [53, 84], [82, 76], [64, 71], [37, 67], [20, 64], [46, 58],
  [28, 54], [80, 52], [44, 49], [20, 43], [35, 41], [57, 40],
  [78, 38], [54, 35], [36, 33], [21, 30], [45, 28], [66, 26],
  [27, 23], [38, 21], [50, 19], [62, 17], [74, 15],
];

/** Pozice zastávky i pro jiný počet situací než 23 (vlastní situace):
 *  rovnoměrné vzorkování podél cesty, vždy uvnitř obrázku. */
export function journeyPoint(
  points: ReadonlyArray<readonly [number, number]>,
  index: number,
  total: number,
): readonly [number, number] {
  if (total <= points.length) return points[index];
  const t = total === 1 ? 0 : index / (total - 1);
  const pos = t * (points.length - 1);
  const lo = Math.floor(pos);
  const hi = Math.min(points.length - 1, lo + 1);
  const f = pos - lo;
  return [
    points[lo][0] + (points[hi][0] - points[lo][0]) * f,
    points[lo][1] + (points[hi][1] - points[lo][1]) * f,
  ];
}
