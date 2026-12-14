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
  { key: "freeCall", name: "Volný hovor s AI dispečerem", description: "Volná konverzace s AI dispečerem mimo připravené scénáře. Citlivé: bez ověření Controlu fail-closed vypnuté (P0 14. 12. 2026).", defaultEnabled: false, sensitive: true },
  { key: "serverAi", name: "Serverová cesta AI", description: "AI dispečer přes server aplikace pro ověřené účty se souhlasem rodiče.", defaultEnabled: true, sensitive: true },
  { key: "sync", name: "Synchronizace mezi zařízeními", description: "Synchronizace dat rodičovského účtu mezi zařízeními po souhlasu rodiče.", defaultEnabled: true, sensitive: false },
  { key: "feedback", name: "Podněty rodičů", description: "Odesílání podnětů a připomínek rodičů z aplikace.", defaultEnabled: true, sensitive: false },
  { key: "registration", name: "Registrace účtů rodičů", description: "Zakládání nových rodičovských účtů. Vypnutí neblokuje přihlášení existujících účtů.", defaultEnabled: true, sensitive: true },
  { key: "vault", name: "E2E trezor (API klíče a záznamy hovorů)", description: "Šifrovaný trezor rodiče na serveru (1.20.0). Citlivé, výchozí vypnuté, bez ověření Controlu fail-closed vypnuté. Zapnutí navíc vyžaduje souhlas vault_storage rodiče.", defaultEnabled: false, sensitive: true },
  { key: "extendedSync", name: "Rozšířená synchronizace (omalovánky, stav UI)", description: "Dokumenty coloring a ui_state v synchronizaci (1.20.0). Citlivé, výchozí vypnuté, bez ověření Controlu fail-closed vypnuté.", defaultEnabled: false, sensitive: true },
];
/**
 * Klíče, které starší Control ještě nezná: chybějící hodnota
 * v odpovědi Controlu znamená vypnuto (fail closed pro novou
 * funkci), ne neplatnou odpověď — jinak by nasazení backendu
 * před aktualizací Controlu shodilo všechny citlivé funkce.
 * Přítomná ne-boolean hodnota je dál chyba odpovědi.
 */
const OPTIONAL_CONTROL_KEYS = new Set(["vault", "extendedSync"]);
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
export function setFeatureFlag(db, key, enabled, actor, confirm = false, expectedEnabled = undefined) {
  const f = byKey.get(key);
  if (!f) return null;
  const current = isFeatureEnabled(db, key);
  // Souběžný admin (QA-001/002): kdo vycházel ze zastaralého
  // stavu, dostane konflikt s potvrzeným stavem, ne tichý přepis.
  if (typeof expectedEnabled === "boolean" && expectedEnabled !== current) {
    return { conflict: true, key, enabled: current };
  }
  if (f.sensitive && confirm !== true) return { confirmationRequired: true, key, enabled: current };
  db.prepare(`INSERT INTO feature_flags (key, enabled, updated_at, updated_by)
    VALUES (?, ?, datetime('now'), ?)
    ON CONFLICT(key) DO UPDATE SET enabled=excluded.enabled,
      updated_at=excluded.updated_at, updated_by=excluded.updated_by`)
    .run(key, enabled ? 1 : 0, actor ?? null);
  return listFeatureFlags(db).find((x) => x.key === key);
}

/**
 * Feature Resolver (1.19.1, oprava QA-001 v 1.19.2): backend je
 * autorita účinného stavu. Funkce platí, jen když ji povolují
 * místní přepínače I Synthesis Control (AND). Vypnutí v Controlu
 * tak vynutí i přímé API (403 feature_disabled), ne jen klient.
 *
 * Adresy: výchozí je nejdřív INTERNÍ adresa kontejneru
 * http://synthesis-control:8787 (stejná Docker síť jako backend)
 * a teprve jako záloha veřejná https://control.tatovacesta.cz.
 * Dřív backend volal jen veřejnou adresu z vlastní sítě (hairpin
 * přes reverzní proxy); když to selhalo, tiše platily místní
 * přepínače a vypnutí v Controlu se na serveru neprojevilo.
 * Env CONTROL_BASE_URL adresy přepíše (jedna, nebo více
 * oddělených čárkou v pořadí zkoušení); prázdná hodnota
 * konzultaci výslovně vypne (lokální vývoj/testy bez Controlu,
 * režim "local-only"). V produkci (NODE_ENV=production) prázdná
 * hodnota local-only NEZNAMENÁ: citlivé funkce jsou fail-closed
 * vypnuté a při startu / prvním vyhodnocení se zaloguje varování,
 * aby omylem prázdná proměnná tiše neotevřela registraci ani
 * serverovou AI bez dohledu Controlu.
 *
 * Výpadek Controlu (fail-closed pro citlivé, QA-001):
 * - odpověď se přijme, jen když je úplná (všechny známé klíče
 *   boolean, ok=true, shodný productId); částečná/neplatná
 *   odpověď je chyba a zkouší se další adresa,
 * - poslední OVĚŘENÁ konfigurace platí po dobu TTL
 *   (CONTROL_STALE_TTL_MS, výchozí 5 minut) a její stáří je
 *   viditelné v /api/features (resolver.verifiedAt/ageSeconds),
 * - po expiraci TTL, nebo když se Control nikdy nepodařilo
 *   ověřit, jsou CITLIVÉ funkce (safetyExit, serverAi,
 *   registration) vypnuté bez ohledu na místní stav,
 * - necitlivé funkce po expiraci drží vypnutí z poslední
 *   ověřené konfigurace (kill switch se výpadkem nezruší),
 *   jinak platí místní přepínače,
 * - SAFETY_EXIT je účinně vypnutý vždy (v kódu neaktivní).
 * Čerstvá odpověď se drží v cache CONTROL_CACHE_MS (30 s);
 * po neúspěšném pokusu se další zkouší nejdřív za stejnou dobu,
 * aby výpadek Controlu nezatěžoval každý požadavek.
 */
export const CONTROL_DEFAULT_BASE_URLS = [
  "http://synthesis-control:8787",
  "https://control.tatovacesta.cz",
];
export const CONTROL_PRODUCT_ID = "BEZPECNE_SE_SAMEM";
function envMs(env, name, fallback) {
  const raw = env?.[name];
  if (raw === undefined || raw === "") return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.trunc(n) : fallback;
}
export function controlCacheMs(env = process.env) {
  return envMs(env, "CONTROL_CACHE_MS", 30_000);
}
export function controlStaleTtlMs(env = process.env) {
  return envMs(env, "CONTROL_STALE_TTL_MS", 300_000);
}
export function controlBaseUrls(env = process.env) {
  const raw = env.CONTROL_BASE_URL;
  if (raw === undefined) return [...CONTROL_DEFAULT_BASE_URLS];
  return raw.split(",").map((s) => s.trim().replace(/\/+$/, "")).filter(Boolean);
}
function sourceKind(base) {
  if (base === CONTROL_DEFAULT_BASE_URLS[0]) return "internal";
  if (base === CONTROL_DEFAULT_BASE_URLS[1]) return "public";
  return "custom";
}
let resolverState = { verified: null, lastAttemptAt: 0, lastError: null, inflight: null };
let productionWithoutControlWarned = false;
export function resetControlFlagsCache() {
  resolverState = { verified: null, lastAttemptAt: 0, lastError: null, inflight: null };
  productionWithoutControlWarned = false;
}
/** Produkce bez adres Controlu (prázdné CONTROL_BASE_URL). */
export function isProductionWithoutControl(env = process.env) {
  return env.NODE_ENV === "production" && controlBaseUrls(env).length === 0;
}
/** Jednorázové varování do logu; vrací true, když varovalo. */
export function warnIfProductionWithoutControl(env = process.env) {
  if (productionWithoutControlWarned || !isProductionWithoutControl(env)) return false;
  productionWithoutControlWarned = true;
  console.warn(
    "[control] VAROVÁNÍ: NODE_ENV=production a CONTROL_BASE_URL je prázdné — " +
    "Synthesis Control se nekonzultuje a citlivé funkce (registrace, serverová AI, " +
    "SAFETY_EXIT) jsou vypnuté (fail-closed). Nastav CONTROL_BASE_URL, nebo proměnnou " +
    "úplně odstraň (výchozí adresy); prázdná hodnota patří jen do testů a vývoje.",
  );
  return true;
}
function parseControlFlags(data) {
  if (!data || typeof data !== "object" || data.ok !== true) return null;
  if (data.productId !== undefined && data.productId !== CONTROL_PRODUCT_ID) return null;
  const features = data.features;
  if (!features || typeof features !== "object" || Array.isArray(features)) return null;
  const flags = {};
  for (const f of FEATURE_FLAGS) {
    if (typeof features[f.key] !== "boolean") {
      if (features[f.key] === undefined && OPTIONAL_CONTROL_KEYS.has(f.key)) {
        flags[f.key] = false;
        continue;
      }
      return null;
    }
    flags[f.key] = features[f.key];
  }
  return flags;
}
async function refreshControl(fetchImpl, nowMs) {
  const bases = controlBaseUrls();
  resolverState.lastAttemptAt = nowMs;
  let lastError = null;
  for (const base of bases) {
    try {
      const res = await fetchImpl(`${base}/v1/products/${CONTROL_PRODUCT_ID}/features`, {
        signal: AbortSignal.timeout(3000),
        headers: { accept: "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const flags = parseControlFlags(await res.json());
      if (!flags) throw new Error("neplatná nebo neúplná odpověď");
      resolverState.verified = { flags, at: nowMs, source: sourceKind(base) };
      resolverState.lastError = null;
      return true;
    } catch (err) {
      lastError = `${sourceKind(base)}: ${err?.cause?.code ?? err?.name ?? "chyba"}: ${err?.message ?? err}`;
      console.warn(`[control] přepínače z ${base} nedostupné (${lastError})`);
    }
  }
  resolverState.lastError = lastError;
  const v = resolverState.verified;
  console.warn(
    v
      ? `[control] Synthesis Control neodpovídá; platí poslední ověřená konfigurace z ${new Date(v.at).toISOString()} (TTL ${Math.round(controlStaleTtlMs() / 1000)} s, pak fail-closed pro citlivé funkce)`
      : "[control] Synthesis Control neodpovídá a žádná ověřená konfigurace není; citlivé funkce jsou vypnuté (fail-closed)",
  );
  return false;
}
function normalizeOptions(options) {
  if (typeof options === "function") return { fetchImpl: options, nowMs: Date.now() };
  const now = options?.now;
  return {
    fetchImpl: options?.fetchImpl ?? fetch,
    nowMs: now instanceof Date ? now.getTime() : typeof now === "number" ? now : Date.now(),
  };
}
/**
 * Účinné přepínače + metadata resolveru. Veřejná metadata
 * neobsahují adresy ani text chyby; detail pro admina přidá
 * volající z resolverAdminMeta().
 */
export async function resolveFeatureFlags(db, options) {
  const { fetchImpl, nowMs } = normalizeOptions(options);
  const local = getFeatureFlags(db);
  const bases = controlBaseUrls();
  const cacheMs = controlCacheMs();
  const ttlMs = controlStaleTtlMs();
  if (!bases.length) {
    if (isProductionWithoutControl()) {
      warnIfProductionWithoutControl();
      const flags = {};
      for (const f of FEATURE_FLAGS) flags[f.key] = f.sensitive ? false : local[f.key];
      flags.safetyExit = false;
      return {
        flags,
        resolver: {
          mode: "fail-closed", source: null, verifiedAt: null,
          ageSeconds: null, stale: false,
          cacheSeconds: Math.round(cacheMs / 1000), ttlSeconds: Math.round(ttlMs / 1000),
        },
      };
    }
    return {
      flags: { ...local, safetyExit: false },
      resolver: {
        mode: "local-only", source: null, verifiedAt: null,
        ageSeconds: null, stale: false,
        cacheSeconds: Math.round(cacheMs / 1000), ttlSeconds: Math.round(ttlMs / 1000),
      },
    };
  }
  const freshEnough =
    resolverState.verified && nowMs - resolverState.verified.at < cacheMs;
  const attemptedRecently =
    resolverState.lastAttemptAt > 0 && nowMs - resolverState.lastAttemptAt < cacheMs;
  let refreshedOk = false;
  if (resolverState.inflight) {
    // Souběžný dotaz během refresh musí počkat na jeho výsledek,
    // jinak by viděl prázdnou/zastaralou konfiguraci.
    refreshedOk = await resolverState.inflight;
  } else if (!freshEnough && !attemptedRecently) {
    resolverState.inflight = refreshControl(fetchImpl, nowMs)
      .catch(() => false /* refreshControl chyby loguje sám */)
      .finally(() => { resolverState.inflight = null; });
    refreshedOk = await resolverState.inflight;
  }
  const v = resolverState.verified;
  const ageMs = v ? Math.max(0, nowMs - v.at) : null;
  const withinTtl = v !== null && ageMs <= ttlMs;
  const flags = {};
  for (const f of FEATURE_FLAGS) {
    if (withinTtl) flags[f.key] = local[f.key] && v.flags[f.key];
    else if (f.sensitive) flags[f.key] = false;
    else flags[f.key] = local[f.key] && (v ? v.flags[f.key] : true);
  }
  flags.safetyExit = false;
  const mode = !withinTtl
    ? "fail-closed"
    : refreshedOk || (ageMs < cacheMs && !resolverState.lastError)
      ? "control"
      : "last-verified";
  return {
    flags,
    resolver: {
      mode,
      source: v?.source ?? null,
      verifiedAt: v ? new Date(v.at).toISOString() : null,
      ageSeconds: ageMs === null ? null : Math.floor(ageMs / 1000),
      stale: v !== null && !refreshedOk && ageMs >= cacheMs,
      cacheSeconds: Math.round(cacheMs / 1000),
      ttlSeconds: Math.round(ttlMs / 1000),
    },
  };
}
/** Detail resolveru jen pro administrátora (adresy, chyba). */
export function resolverAdminMeta() {
  return {
    bases: controlBaseUrls(),
    lastError: resolverState.lastError,
    lastAttemptAt: resolverState.lastAttemptAt
      ? new Date(resolverState.lastAttemptAt).toISOString()
      : null,
  };
}
export async function fetchControlFlags(fetchImpl = fetch) {
  const bases = controlBaseUrls();
  if (!bases.length) return null;
  const nowMs = Date.now();
  const cacheMs = controlCacheMs();
  if (
    !(resolverState.verified && nowMs - resolverState.verified.at < cacheMs) &&
    !(resolverState.lastAttemptAt > 0 && nowMs - resolverState.lastAttemptAt < cacheMs)
  ) {
    await refreshControl(fetchImpl, nowMs);
  }
  const v = resolverState.verified;
  return v && nowMs - v.at <= controlStaleTtlMs() ? v.flags : null;
}
export async function getEffectiveFeatureFlags(db, options) {
  return (await resolveFeatureFlags(db, options)).flags;
}
export async function isFeatureEnabledEffective(db, key, options) {
  if (!byKey.has(key)) return false;
  const { flags } = await resolveFeatureFlags(db, options);
  return flags[key] === true;
}
