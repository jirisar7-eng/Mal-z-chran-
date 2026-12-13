/**
 * Vzdálené přepínače funkcí (1.19.0).
 * Registr je pevný v kódu: admin mění jen stav známých funkcí,
 * nemůže přidat libovolný klíč. Veřejné čtení vrací jen stavy;
 * metadata, změnu a audit vidí výhradně administrátor.
 * SAFETY_EXIT je citlivá a výchozí vypnutá; i po zapnutí smí
 * volat jen s povolením rodiče za PINem a vždy s potvrzením.
 */
export const FEATURE_FLAGS = [
  { key: "safetyExit", name: "Je to skutečné (SAFETY_EXIT)", description: "Východ z tréninku ke skutečné pomoci. Zatím neaktivní v kódu aplikace — zapnutí tady zatím nic neudělá. Po aktivaci v kódu bude navíc potřeba povolení rodiče za PINem a potvrzení před vytočením.", defaultEnabled: false, sensitive: true },
  { key: "freeCall", name: "Volný hovor s AI dispečerem", description: "Volná konverzace s AI dispečerem mimo připravené scénáře.", defaultEnabled: true, sensitive: false },
  { key: "serverAi", name: "Serverová cesta AI", description: "AI dispečer přes server aplikace pro ověřené účty se souhlasem rodiče.", defaultEnabled: true, sensitive: true },
  { key: "sync", name: "Synchronizace mezi zařízeními", description: "Synchronizace dat rodičovského účtu mezi zařízeními po souhlasu rodiče.", defaultEnabled: true, sensitive: false },
  { key: "feedback", name: "Podněty rodičů", description: "Odesílání podnětů a připomínek rodičů z aplikace.", defaultEnabled: true, sensitive: false },
  { key: "registration", name: "Registrace účtů rodičů", description: "Zakládání nových rodičovských účtů. Vypnutí neblokuje přihlášení existujících účtů.", defaultEnabled: true, sensitive: true },
];
const byKey = new Map(FEATURE_FLAGS.map((f) => [f.key, f]));
export function createFeatureFlagTables(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS feature_flags (
    key TEXT PRIMARY KEY, enabled INTEGER NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')), updated_by TEXT);`);
  const insert = db.prepare("INSERT OR IGNORE INTO feature_flags (key, enabled, updated_at) VALUES (?, ?, NULL)");
  for (const f of FEATURE_FLAGS) insert.run(f.key, f.defaultEnabled ? 1 : 0);
}
export function listFeatureFlags(db) {
  const rows = db.prepare("SELECT key, enabled, updated_at, updated_by FROM feature_flags").all();
  const stored = new Map(rows.map((r) => [r.key, r]));
  return FEATURE_FLAGS.map((f) => {
    const row = stored.get(f.key);
    return { ...f, enabled: row ? row.enabled === 1 : f.defaultEnabled,
      updatedAt: row?.updated_at ?? null, updatedBy: row?.updated_by ?? null };
  });
}
export function getFeatureFlags(db) {
  return Object.fromEntries(listFeatureFlags(db).map((f) => [f.key, f.enabled]));
}
export function isFeatureEnabled(db, key) {
  const f = byKey.get(key);
  if (!f) return false;
  const row = db.prepare("SELECT enabled FROM feature_flags WHERE key = ?").get(key);
  return row ? row.enabled === 1 : f.defaultEnabled;
}
export const featureFlagEnabled = isFeatureEnabled;
/**
 * Změna stavu. Citlivá funkce vyžaduje confirm=true; bez něj
 * vrátí { confirmationRequired: true } a nic nezmění.
 */
export function setFeatureFlag(db, key, enabled, actor, confirm = false) {
  const f = byKey.get(key);
  if (!f) return null;
  if (f.sensitive && confirm !== true) return { confirmationRequired: true, key, enabled: isFeatureEnabled(db, key) };
  db.prepare(`INSERT INTO feature_flags (key, enabled, updated_at, updated_by)
    VALUES (?, ?, datetime('now'), ?)
    ON CONFLICT(key) DO UPDATE SET enabled=excluded.enabled,
      updated_at=excluded.updated_at, updated_by=excluded.updated_by`)
    .run(key, enabled ? 1 : 0, actor ?? null);
  return listFeatureFlags(db).find((x) => x.key === key);
}

/**
 * Přepínače ze Synthesis Controlu (1.19.1): backend se ptá
 * veřejného endpointu Controlu (cache 30 s) a funkce platí,
 * jen když ji povolují backend I Control. Vypnutí v Controlu
 * tak vynutí i server (registrace, serverová AI, sync,
 * podněty), ne jen klient. Když Control neodpovídá, platí
 * místní přepínače jako dosud (fail-open na místní stav).
 * Adresa: env CONTROL_BASE_URL, výchozí control.tatovacesta.cz;
 * prázdná hodnota konzultaci vypne (testy).
 */
let controlCache = { at: 0, flags: null };
export async function fetchControlFlags(fetchImpl = fetch) {
  const base = (process.env.CONTROL_BASE_URL ?? "https://control.tatovacesta.cz").replace(/\/+$/, "");
  if (!base) return null;
  if (Date.now() - controlCache.at < 30000) return controlCache.flags;
  try {
    const res = await fetchImpl(`${base}/v1/products/BEZPECNE_SE_SAMEM/features`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    const flags = {};
    for (const f of FEATURE_FLAGS) {
      if (typeof data?.features?.[f.key] === "boolean") flags[f.key] = data.features[f.key];
    }
    controlCache = { at: Date.now(), flags: Object.keys(flags).length ? flags : null };
  } catch {
    controlCache = { at: Date.now(), flags: null };
  }
  return controlCache.flags;
}
export async function getEffectiveFeatureFlags(db, fetchImpl) {
  const local = getFeatureFlags(db);
  const control = await fetchControlFlags(fetchImpl);
  if (!control) return local;
  const out = { ...local };
  for (const key of Object.keys(out)) {
    if (typeof control[key] === "boolean") out[key] = local[key] && control[key];
  }
  out.safetyExit = false;
  return out;
}
export async function isFeatureEnabledEffective(db, key, fetchImpl) {
  if (!isFeatureEnabled(db, key)) return false;
  const control = await fetchControlFlags(fetchImpl);
  return control && typeof control[key] === "boolean" ? control[key] : true;
}
