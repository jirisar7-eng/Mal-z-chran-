/**
 * Náhodný loading obrázek Sama při každém zapnutí (1.20.1).
 *
 * Pět variant (základní, hasič, policista, zdravotník, operátor)
 * je v public/images/loading/ — v PWA precache, v APK vložené
 * v distu, takže fungují offline. Splash samotný je inline
 * v index.html (viditelný hned, ještě před Reactem); tenhle modul
 * drží stejnou logiku pro testy a skrytí po startu aplikace.
 *
 * Mimo klidný režim se přehrává loop animace varianty
 * (optimalizované mp4 bez zvuku, ~130–225 kB). Klidný režim
 * (výchozí zapnutý) i prefers-reduced-motion animaci úplně
 * vypínají — statický obrázek, video se ani nestahuje.
 */

export const LOADING_VARIANTS = [
  { id: "zakladni", file: "images/loading/sam-zakladni.webp", video: "images/loading/sam-zakladni.mp4", altCs: "Sam mává na uvítanou", altSk: "Sam máva na privítanie" },
  { id: "hasic", file: "images/loading/sam-hasic.webp", video: "images/loading/sam-hasic.mp4", altCs: "Sam jako hasič", altSk: "Sam ako hasič" },
  { id: "policista", file: "images/loading/sam-policista.webp", video: "images/loading/sam-policista.mp4", altCs: "Sam jako policista", altSk: "Sam ako policajt" },
  { id: "zdravotnik", file: "images/loading/sam-zdravotnik.webp", video: "images/loading/sam-zdravotnik.mp4", altCs: "Sam jako zdravotník", altSk: "Sam ako zdravotník" },
  { id: "operator", file: "images/loading/sam-operator.webp", video: "images/loading/sam-operator.mp4", altCs: "Sam jako operátor tísňové linky", altSk: "Sam ako operátor tiesňovej linky" },
] as const;

export type LoadingVariantId = (typeof LOADING_VARIANTS)[number]["id"];

/** Klíč poslední varianty — příště se vybere jiná, ať se Sam střídá. */
export const LOADING_LAST_KEY = "mz_loading_last";

/**
 * Náhodný výběr varianty; když je známá minulá, nikdy ji nezopakuje.
 * `random` je injektovatelné pro testy (0 ≤ r < 1).
 */
export function pickLoadingVariant(
  random: () => number = Math.random,
  lastId?: string | null,
): (typeof LOADING_VARIANTS)[number] {
  const pool = LOADING_VARIANTS.filter((v) => v.id !== lastId);
  const list = pool.length > 0 ? pool : [...LOADING_VARIANTS];
  const idx = Math.min(list.length - 1, Math.max(0, Math.floor(random() * list.length)));
  return list[idx];
}

/** Animace jen mimo klidný režim a bez reduced motion. */
export function shouldAnimateSplash(calmMode: boolean, reducedMotion: boolean): boolean {
  return !calmMode && !reducedMotion;
}

/** Minimální doba zobrazení, aby obrázek neprobliknul. */
export const SPLASH_MIN_MS = 700;
/** Animovaná varianta zůstane déle, aby šla animace vidět. */
export const SPLASH_MIN_ANIMATED_MS = 2000;

/**
 * Skryje inline splash z index.html po nastartování aplikace.
 * S animací jemně zmizí, v klidném režimu / reduced motion
 * se odstraní okamžitě bez přechodu.
 */
export function hideLoadingSplash(now: number = performance.now()): void {
  const el = document.getElementById("sam-loading");
  if (!el) return;
  const startedAt = Number(el.dataset.startedAt ?? now);
  const animate = el.dataset.animate === "1";
  const minMs = animate ? SPLASH_MIN_ANIMATED_MS : SPLASH_MIN_MS;
  const wait = Math.max(0, minMs - (now - startedAt));
  window.setTimeout(() => {
    if (animate) {
      el.style.transition = "opacity 300ms ease";
      el.style.opacity = "0";
      window.setTimeout(() => el.remove(), 320);
    } else {
      el.remove();
    }
  }, wait);
}
