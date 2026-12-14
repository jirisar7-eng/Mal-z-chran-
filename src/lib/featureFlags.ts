/**
 * Vzdálené přepínače funkcí (1.19.0, QA-001 v 1.19.2) —
 * klientská vrstva. Backend Feature Resolver je autorita
 * účinného stavu (místní přepínače AND Synthesis Control).
 * Bez čerstvého ověření platí fail-closed pro citlivé funkce:
 * SAFETY_EXIT, serverová AI a registrace jsou výchozí vypnuté
 * a z mezipaměti platí jen po dobu TTL; necitlivé funkce drží
 * poslední známý stav (vypnutí se offline nezruší).
 */
import { fetchOrNetworkError, getSessionToken } from "./serverAi";

export type FeatureFlagKey =
  | "safetyExit"
  | "freeCall"
  | "serverAi"
  | "sync"
  | "feedback"
  | "registration"
  // Plná synchronizace 1.20.0: E2E trezor a rozšířené dokumenty
  // (coloring/ui_state). Citlivé, výchozí vypnuté, fail closed —
  // bez čerstvého ověření ze serveru/Controlu se nezapnou.
  | "vault"
  | "extendedSync";

export interface FeatureFlag {
  key: FeatureFlagKey;
  name: string;
  description: string;
  defaultEnabled: boolean;
  sensitive: boolean;
  enabled: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface FeatureFlagAuditEntry {
  id: number;
  actor: string;
  action: string;
  target: string | null;
  detail: string | null;
  createdAt: string;
}

// Volný hovor je citlivý (P0 14. 12. 2026): bez čerstvého
// ověření ze serveru/Controlu je vypnutý, stejně jako serverAi.
export const SENSITIVE_FEATURE_KEYS: FeatureFlagKey[] = ["safetyExit", "freeCall", "serverAi", "registration", "vault", "extendedSync"];

/**
 * Jednotná hláška vypnuté funkce (1.19.3, Jiří 13. 12. 2026):
 * když správce funkci vypne, její vstupní pole zešedne a hned
 * u něj stojí tahle věta — uživatel se to nedozví až po kliknutí.
 * Slovenský překlad je ve slovníku frází (lib/i18n.ts).
 */
export const FEATURE_DISABLED_MESSAGE = "Dočasně vypnuté — probíhá údržba. Zkuste to prosím později.";
/** CSS třída zešednutí vypnuté funkce (styles.css). */
export const FEATURE_DISABLED_CLASS = "feature-disabled";
/** Třída zešednutí, nebo prázdný řetězec pro zapnutou funkci. */
export function featureDisabledClassName(enabled: boolean): string {
  return enabled ? "" : FEATURE_DISABLED_CLASS;
}
/** Jak dlouho smí klient věřit uložené konfiguraci pro citlivé funkce. */
export const FEATURE_FLAGS_STALE_TTL_MS = 5 * 60 * 1000;

export const DEFAULT_FEATURE_FLAGS: Record<FeatureFlagKey, boolean> = {
  safetyExit: false,
  // Citlivé funkce fail-closed: bez ověření ze serveru vypnuté.
  freeCall: false,
  serverAi: false,
  sync: true,
  feedback: true,
  registration: false,
  // Trezor a rozšířená synchronizace fail-closed (1.20.0).
  vault: false,
  extendedSync: false,
};

export interface FeatureResolverMeta {
  mode: "control" | "last-verified" | "fail-closed" | "local-only" | string;
  source: string | null;
  verifiedAt: string | null;
  ageSeconds: number | null;
  stale: boolean;
  cacheSeconds?: number;
  ttlSeconds?: number;
  bases?: string[];
  lastError?: string | null;
  lastAttemptAt?: string | null;
}

/** Po expiraci TTL citlivé funkce zavřít, necitlivé ponechat. */
export function expireSensitiveFlags(
  flags: Record<FeatureFlagKey, boolean>,
  fetchedAtMs: number | null,
  nowMs: number = Date.now(),
): Record<FeatureFlagKey, boolean> {
  if (fetchedAtMs !== null && nowMs - fetchedAtMs <= FEATURE_FLAGS_STALE_TTL_MS) {
    return { ...flags, safetyExit: false };
  }
  const out = { ...flags, safetyExit: false };
  for (const key of SENSITIVE_FEATURE_KEYS) out[key] = false;
  return out;
}

/**
 * Počáteční stav před ověřením přepínačů (P0 14. 12. 2026):
 * volný hovor je zakázaný, dokud čerstvá odpověď backendu
 * a Controlu nepotvrdí zapnutí — ani čerstvá mezipaměť sama
 * tlačítko při startu neaktivuje.
 */
export function initialFeatureFlags(
  cached: Record<FeatureFlagKey, boolean>,
  control: Record<FeatureFlagKey, boolean> | null,
): Record<FeatureFlagKey, boolean> {
  // Stejně jako volný hovor: trezor ani rozšířená synchronizace se
  // při startu neaktivují z mezipaměti, až čerstvou odpovědí serveru.
  return { ...mergeFeatureFlags(cached, control), freeCall: false, vault: false, extendedSync: false };
}

const CACHE_KEY = "mz_feature_flags";

export function normalizeFeatureFlags(value: unknown): Record<FeatureFlagKey, boolean> {
  const out = { ...DEFAULT_FEATURE_FLAGS };
  const flags = (value as { flags?: unknown } | null)?.flags;
  if (Array.isArray(flags)) {
    for (const item of flags) {
      const f = item as { key?: unknown; enabled?: unknown };
      if (typeof f.key === "string" && f.key in out && typeof f.enabled === "boolean") {
        out[f.key as FeatureFlagKey] = f.enabled;
      }
    }
  } else if (flags && typeof flags === "object") {
    for (const [key, enabled] of Object.entries(flags as Record<string, unknown>)) {
      if (key in out && typeof enabled === "boolean") out[key as FeatureFlagKey] = enabled;
    }
  }
  return out;
}

/**
 * Sloučení přepínačů backendu a Synthesis Controlu (1.19.1):
 * funkce je zapnutá, jen když ji povolují OBA zdroje. Vypnutí
 * v Controlu tak platí hned, i když backend hlásí zapnuto —
 * a naopak. null = zdroj teď nerozhoduje (offline/nenasazený).
 */
export function mergeFeatureFlags(
  a: Record<FeatureFlagKey, boolean> | null,
  b: Record<FeatureFlagKey, boolean> | null,
): Record<FeatureFlagKey, boolean> {
  const out = { ...DEFAULT_FEATURE_FLAGS };
  for (const key of Object.keys(out) as FeatureFlagKey[]) {
    out[key] = (a ? a[key] : true) && (b ? b[key] : true);
    if (!a && !b) out[key] = DEFAULT_FEATURE_FLAGS[key];
  }
  out.safetyExit = false; // SAFETY_EXIT je v kódu neaktivní vždy.
  return out;
}

export function cachedFeatureFlags(nowMs: number = Date.now()): Record<FeatureFlagKey, boolean> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return { ...DEFAULT_FEATURE_FLAGS };
    const parsed = JSON.parse(raw) as { fetchedAt?: unknown } | null;
    const fetchedAtMs =
      typeof parsed?.fetchedAt === "string" ? Date.parse(parsed.fetchedAt) : null;
    // Stará mezipaměť bez času = neověřená: citlivé funkce zavřít.
    return expireSensitiveFlags(
      normalizeFeatureFlags(parsed),
      fetchedAtMs !== null && Number.isNaN(fetchedAtMs) ? null : fetchedAtMs,
      nowMs,
    );
  } catch {
    return { ...DEFAULT_FEATURE_FLAGS };
  }
}

export async function fetchFeatureFlags(apiBase: string): Promise<Record<FeatureFlagKey, boolean>> {
  try {
    const res = await fetchOrNetworkError(`${apiBase}/api/features`);
    const data = (await res.json().catch(() => null)) as unknown;
    if (!res.ok || !data) return cachedFeatureFlags();
    const flags = normalizeFeatureFlags(data);
    const resolver = (data as { resolver?: unknown }).resolver ?? null;
    try {
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ flags, fetchedAt: new Date().toISOString(), resolver }),
      );
    } catch { /* mezipaměť není povinná */ }
    return { ...flags, safetyExit: false };
  } catch {
    return cachedFeatureFlags();
  }
}

async function adminFlagsFetch<T>(apiBase: string, path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = getSessionToken();
  if (!token) throw new Error("Nejdřív se přihlaste.");
  const res = await fetchOrNetworkError(`${apiBase}${path}`, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = (await res.json().catch(() => ({ ok: false, error: "Neplatná odpověď serveru." }))) as T & {
    ok?: boolean; error?: string; code?: string; feature?: FeatureFlag;
  };
  if (!res.ok || data.ok === false) {
    const err = new Error(data.error ?? "Požadavek se nezdařil.") as Error & {
      code?: string; feature?: FeatureFlag; status?: number;
    };
    err.code = data.code;
    err.feature = data.feature;
    err.status = res.status;
    throw err;
  }
  return data;
}

export interface AdminFeatureFlagsState {
  flags: FeatureFlag[];
  audit: FeatureFlagAuditEntry[];
  /** Účinný stav z backend resolveru (místní AND Control). */
  effective: Record<FeatureFlagKey, boolean> | null;
  resolver: FeatureResolverMeta | null;
  serverTime: string | null;
}

export async function fetchAdminFeatureFlags(apiBase: string): Promise<AdminFeatureFlagsState> {
  const data = await adminFlagsFetch<{
    features: FeatureFlag[];
    audit?: FeatureFlagAuditEntry[];
    effective?: Record<FeatureFlagKey, boolean>;
    resolver?: FeatureResolverMeta;
    serverTime?: string;
  }>(apiBase, "/api/admin/features");
  return {
    flags: data.features,
    audit: data.audit ?? [],
    effective: data.effective ?? null,
    resolver: data.resolver ?? null,
    serverTime: data.serverTime ?? null,
  };
}

export async function setAdminFeatureFlag(
  apiBase: string,
  key: FeatureFlagKey,
  enabled: boolean,
  confirm = false,
  expectedEnabled?: boolean,
): Promise<FeatureFlag> {
  const data = await adminFlagsFetch<{ feature: FeatureFlag }>(apiBase, `/api/admin/features/${key}`, {
    method: "POST",
    body: { enabled, confirm, expectedEnabled },
  });
  return data.feature;
}
