/**
 * Rate limit v paměti procesu (P2): klíče (IP / uživatel) se
 * po vypršení okna mažou a odmítnutý požadavek se do seznamu
 * nepřidává. Dřív seznam rostl i nad limit (každý odmítnutý
 * požadavek posunul okno a seznam rostl bez omezení) a klíče
 * v Map nikdy nezanikaly, takže paměť rostla s počtem IP.
 * IP se nikam neukládá ani neloguje; po restartu je vše pryč.
 */
export const RATE_LIMIT_WINDOW_MS = 60_000;
const lastPruneByMap = new WeakMap();

/** Smaže z mapy klíče, jejichž všechny záznamy jsou mimo okno. */
export function pruneRateLimitHits(map, now, windowMs = RATE_LIMIT_WINDOW_MS) {
  for (const [key, list] of map) {
    const kept = list.filter((t) => now - t < windowMs);
    if (kept.length) map.set(key, kept);
    else map.delete(key);
  }
  lastPruneByMap.set(map, now);
}

/**
 * Zaznamená požadavek pro klíč. Vrací true, když je v limitu
 * (max. `limit` požadavků za okno), jinak false a nic nepřidá.
 * Celá mapa se promaže nejvýš jednou za okno, aby prošlé klíče
 * nezůstávaly v paměti navždy.
 */
export function rateLimitHit(map, key, limit, now = Date.now(), windowMs = RATE_LIMIT_WINDOW_MS) {
  const lastPrune = lastPruneByMap.get(map);
  if (lastPrune === undefined) lastPruneByMap.set(map, now);
  else if (now - lastPrune >= windowMs) pruneRateLimitHits(map, now, windowMs);
  const list = (map.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    if (list.length) map.set(key, list);
    else map.delete(key);
    return false;
  }
  list.push(now);
  map.set(key, list);
  return true;
}
