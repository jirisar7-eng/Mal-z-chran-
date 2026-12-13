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
