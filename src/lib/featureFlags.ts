/**
 * Vzdálené přepínače funkcí (1.19.0) — klientská vrstva.
 * Server je autorita stavu; bez spojení platí bezpečné výchozí
 * hodnoty (SAFETY_EXIT vypnuté) a poslední známý stav z mezipaměti.
 */
import { fetchOrNetworkError, getSessionToken } from "./serverAi";

export type FeatureFlagKey = "safetyExit" | "freeCall" | "serverAi" | "sync" | "feedback" | "registration";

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

export const DEFAULT_FEATURE_FLAGS: Record<FeatureFlagKey, boolean> = {
  safetyExit: false,
  freeCall: true,
  serverAi: true,
  sync: true,
  feedback: true,
  registration: true,
};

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

export function cachedFeatureFlags(): Record<FeatureFlagKey, boolean> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? normalizeFeatureFlags(JSON.parse(raw)) : { ...DEFAULT_FEATURE_FLAGS };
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
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ flags })); } catch { /* mezipaměť není povinná */ }
    return flags;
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
  const data = (await res.json().catch(() => ({ ok: false, error: "Neplatná odpověď serveru." }))) as T & { ok?: boolean; error?: string };
  if (!res.ok || data.ok === false) throw new Error(data.error ?? "Požadavek se nezdařil.");
  return data;
}

export async function fetchAdminFeatureFlags(apiBase: string): Promise<{ flags: FeatureFlag[]; audit: FeatureFlagAuditEntry[] }> {
  const data = await adminFlagsFetch<{ features: FeatureFlag[]; audit?: FeatureFlagAuditEntry[] }>(apiBase, "/api/admin/features");
  return { flags: data.features, audit: data.audit ?? [] };
}

export async function setAdminFeatureFlag(
  apiBase: string,
  key: FeatureFlagKey,
  enabled: boolean,
  confirm = false,
): Promise<FeatureFlag> {
  const data = await adminFlagsFetch<{ feature: FeatureFlag }>(apiBase, `/api/admin/features/${key}`, {
    method: "POST",
    body: { enabled, confirm },
  });
  return data.feature;
}
