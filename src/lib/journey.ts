/**
 * Cesta pokroku (oprava 1.18.23): pozice 23 zastávek přeměřené podle
 * skutečných kamenů denní ilustrace a hvězd noční ilustrace.
 * Souřadnice v procentech obrázku, pořadí od startu k cíli.
 * Denní obrázek (světlý vzhled) je na šířku, noční (tmavý/OLED)
 * na výšku — proto dvě sady pozic pro tytéž zastávky.
 */
export const JOURNEY_DAY: ReadonlyArray<readonly [number, number]> = [
  [7, 94], [20, 91], [34, 89], [58, 81], [63, 76], [64, 71],
  [60, 66], [46, 61], [39, 60], [34, 57], [34, 53], [49, 52],
  [57, 53], [65, 52], [69, 49], [66, 46], [53, 44], [51, 42],
  [55, 40], [61, 40], [71, 38], [75, 37], [78, 36],
];
export const JOURNEY_NIGHT: ReadonlyArray<readonly [number, number]> = [
  [53, 81], [82, 75], [64, 72], [19, 66], [35, 64], [58, 62],
  [80, 58], [49, 55], [22, 52], [48, 43], [20, 40], [34, 39],
  [47, 38], [71, 35], [22, 31], [37, 29], [48, 29], [66, 26],
  [54, 25], [44, 24], [37, 21], [46, 20], [62, 20],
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
