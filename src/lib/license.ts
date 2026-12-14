/**
 * Bezplatné licence Bezpečně se Samem (1.19.0) — klientská vrstva.
 *
 * Všechny edice jsou zdarma. Bez licence platí COMMUNITY se
 * základními funkcemi; základní funkce se licencí nikdy neblokují.
 * GRANTED_PARTNER (školy, sponzoři, partneři) přidává entitlementy
 * navíc. Licence je podepsaný token
 * base64url(JSON).base64url(Ed25519 podpis), ověřitelný offline
 * veřejným klíčem serveru i online (server umí licenci zneplatnit).
 *
 * Pořadí bran funkce: globální přepínač administrátora →
 * entitlement licence → povolení rodiče. Přepínač je nadřazený:
 * ani platná licence funkci nezapne, když je globálně vypnutá.
 * Skutečné volání (safetyExit) navíc vyžaduje SAFETY_EXIT_ACTIVE,
 * které je zatím trvale vypnuté (viz safetyExit.ts).
 */
import { fetchOrNetworkError, getSessionToken } from "./serverAi";
import type { FeatureFlagKey } from "./featureFlags";
import { SAFETY_EXIT_ACTIVE } from "./safetyExit";
import { APP_VERSION } from "../data/changelog";
import { clientPlatform } from "./androidShell";

export const LICENSE_PRODUCT_ID = "BEZPECNE_SE_SAMEM";
export const LICENSE_GRACE_DAYS = 30;

export type LicenseEdition = "COMMUNITY" | "GRANTED_PARTNER";
/** Druh vydané licence; server může časem přidat další, klient je snese. */
export type LicenseKind = "school" | "sponsor" | "community" | (string & {});

export type Entitlement =
  | "sam.training.core"
  | "sam.school.mode"
  | "sam.print.pack"
  | "sam.safety_exit"
  | "branding.partner";

export const ALL_ENTITLEMENTS: Entitlement[] = [
  "sam.training.core",
  "sam.school.mode",
  "sam.print.pack",
  "sam.safety_exit",
  "branding.partner",
];

/** Bez licence (a po vypršení) platí jen základní funkce, zdarma. */
export const COMMUNITY_ENTITLEMENTS: Entitlement[] = ["sam.training.core"];

/** Lidské popisky entitlementů pro rodiče i administraci. */
export const ENTITLEMENT_LABELS: Record<Entitlement, string> = {
  "sam.training.core": "základní trénink",
  "sam.school.mode": "školní správa tříd a žáků (zatím se připravuje)",
  "sam.print.pack": "tiskové balíčky",
  "sam.safety_exit": "skutečné volání (zatím neaktivní)",
  "branding.partner": "logo partnera",
};

export interface LicensePayload {
  license_id: string;
  product_id: string;
  edition: LicenseEdition;
  kind: string;
  holder: string | { name?: string; email?: string } | null;
  entitlements: string[];
  issued_at: string;
  expires_at: string | null;
}

export interface ParsedLicenseToken {
  payload: LicensePayload;
  /** Podepsaná část tokenu (base64url JSON), vstup pro ověření podpisu. */
  signedPart: string;
  /** Podpis jako base64url řetězec. */
  signature: string;
}

/** Stav podle platnosti v tokenu (bez serveru; zneplatnění zná jen server). */
export type LicenseLocalStatus = "valid" | "grace" | "expired";
/** Stav ze serverového ověření. */
export type LicenseServerStatus = LicenseLocalStatus | "revoked" | "invalid";

const BASE64URL_RE = /^[A-Za-z0-9_-]+$/;

function base64UrlToBytes(value: string): Uint8Array | null {
  if (!BASE64URL_RE.test(value)) return null;
  try {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

function isParseableDate(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && !Number.isNaN(Date.parse(value));
}

/**
 * Rozebere a tvarově ověří licenční token. Nekontroluje podpis
 * (to dělá verifyLicenseTokenOffline / server). Vrací null pro
 * cokoliv, co není token tohoto produktu.
 */
export function parseLicenseToken(token: unknown): ParsedLicenseToken | null {
  if (typeof token !== "string") return null;
  const trimmed = token.trim();
  const parts = trimmed.split(".");
  if (parts.length !== 2) return null;
  const [signedPart, signature] = parts;
  if (!signedPart || !signature || !BASE64URL_RE.test(signature)) return null;
  const payloadBytes = base64UrlToBytes(signedPart);
  if (!payloadBytes) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(payloadBytes));
  } catch {
    return null;
  }
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;
  if (p.product_id !== LICENSE_PRODUCT_ID) return null;
  if (typeof p.license_id !== "string" || p.license_id.length === 0) return null;
  if (p.edition !== "COMMUNITY" && p.edition !== "GRANTED_PARTNER") return null;
  if (!Array.isArray(p.entitlements) || !p.entitlements.every((e) => typeof e === "string")) return null;
  if (!isParseableDate(p.issued_at)) return null;
  if (p.expires_at !== null && p.expires_at !== undefined && !isParseableDate(p.expires_at)) return null;
  const holder =
    typeof p.holder === "string" || (p.holder !== null && typeof p.holder === "object")
      ? (p.holder as LicensePayload["holder"])
      : null;
  return {
    signedPart,
    signature,
    payload: {
      license_id: p.license_id,
      product_id: p.product_id,
      edition: p.edition,
      kind: typeof p.kind === "string" ? p.kind : "",
      holder,
      entitlements: [...(p.entitlements as string[])],
      issued_at: p.issued_at,
      expires_at: isParseableDate(p.expires_at) ? p.expires_at : null,
    },
  };
}

/** Jméno držitele pro zobrazení (holder může být řetězec i objekt). */
export function licenseHolderName(payload: LicensePayload): string {
  if (typeof payload.holder === "string") return payload.holder;
  return payload.holder?.name ?? "";
}

/**
 * Stav platnosti: bez data expirace platná, po expiraci 30 dní
 * grace (funkce běží dál, má se prodloužit), pak expired a
 * nedestruktivní návrat na COMMUNITY — data se nikdy nemažou.
 */
export function licenseStatus(payload: LicensePayload, now: Date = new Date()): LicenseLocalStatus {
  if (!payload.expires_at) return "valid";
  const expires = Date.parse(payload.expires_at);
  const t = now.getTime();
  if (t <= expires) return "valid";
  if (t <= expires + LICENSE_GRACE_DAYS * 24 * 60 * 60 * 1000) return "grace";
  return "expired";
}

/**
 * Účinné entitlementy: bez licence a po vypršení jen core;
 * platná i grace licence přidává svoje entitlementy (jen známé).
 * Core je vždy součástí — základní funkce se nikdy neblokují.
 */
export function effectiveEntitlements(
  payload: LicensePayload | null,
  now: Date = new Date(),
): Entitlement[] {
  if (!payload || licenseStatus(payload, now) === "expired") {
    return [...COMMUNITY_ENTITLEMENTS];
  }
  const known = payload.entitlements.filter((e): e is Entitlement =>
    (ALL_ENTITLEMENTS as string[]).includes(e),
  );
  return [...new Set<Entitlement>([...COMMUNITY_ENTITLEMENTS, ...known])];
}

/**
 * Ověří Ed25519 podpis tokenu offline přes WebCrypto.
 * true = podpis sedí, false = token/podpis nesedí,
 * null = v tomto prohlížeči nelze ověřit offline (WebCrypto
 * Ed25519 neumí nebo chybí použitelný veřejný klíč) — pak rozhoduje
 * serverové ověření, neblokuje se nic.
 */
export async function verifyLicenseTokenOffline(
  token: string,
  publicKeyJwk: JsonWebKey | null | undefined,
): Promise<boolean | null> {
  const parsed = parseLicenseToken(token);
  if (!parsed) return false;
  if (!publicKeyJwk || publicKeyJwk.kty !== "OKP" || publicKeyJwk.crv !== "Ed25519" || !publicKeyJwk.x) {
    return null;
  }
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) return null;
  let key: CryptoKey;
  try {
    key = await subtle.importKey("jwk", publicKeyJwk, { name: "Ed25519" }, false, ["verify"]);
  } catch {
    return null;
  }
  const signature = base64UrlToBytes(parsed.signature);
  if (!signature) return false;
  try {
    return await subtle.verify(
      { name: "Ed25519" },
      key,
      signature as BufferSource,
      new TextEncoder().encode(parsed.signedPart) as BufferSource,
    );
  } catch {
    return false;
  }
}

/* ---------- Uložení v zařízení ---------- */

export const LICENSE_TOKEN_KEY = "mz_license";
export const LICENSE_PUBKEY_KEY = "mz_license_pubkey";
const LICENSE_INSTANCE_KEY = "mz_license_instance";

export function loadStoredLicenseToken(): string | null {
  try {
    return localStorage.getItem(LICENSE_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function storeLicenseToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(LICENSE_TOKEN_KEY, token.trim());
    else localStorage.removeItem(LICENSE_TOKEN_KEY);
  } catch {
    /* uložení není povinné, licence platí pro toto sezení */
  }
}

/** Payload uložené licence, nebo null (bez licence platí COMMUNITY). */
export function storedLicensePayload(): LicensePayload | null {
  const token = loadStoredLicenseToken();
  return token ? (parseLicenseToken(token)?.payload ?? null) : null;
}

/** Účinné entitlementy podle uložené licence (bez ní jen core). */
export function currentEntitlements(now: Date = new Date()): Entitlement[] {
  return effectiveEntitlements(storedLicensePayload(), now);
}

export function loadStoredLicensePublicKey(): JsonWebKey | null {
  try {
    const raw = localStorage.getItem(LICENSE_PUBKEY_KEY);
    return raw ? (JSON.parse(raw) as JsonWebKey) : null;
  } catch {
    return null;
  }
}

export function storeLicensePublicKey(jwk: JsonWebKey | null): void {
  try {
    if (jwk) localStorage.setItem(LICENSE_PUBKEY_KEY, JSON.stringify(jwk));
    else localStorage.removeItem(LICENSE_PUBKEY_KEY);
  } catch {
    /* mezipaměť klíče není povinná */
  }
}

/** Náhodné ID instalace pro serverové ověření; žádná data dítěte. */
export function licenseInstanceId(): string {
  try {
    const existing = localStorage.getItem(LICENSE_INSTANCE_KEY);
    if (existing) return existing;
    const id =
      globalThis.crypto?.randomUUID?.() ??
      `inst-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(LICENSE_INSTANCE_KEY, id);
    return id;
  } catch {
    return "unknown-instance";
  }
}

/* ---------- Server: veřejný klíč a ověření ---------- */

/** Stáhne a uloží veřejný klíč pro offline ověření; null při selhání. */
export async function fetchLicensePublicKey(apiBase: string): Promise<JsonWebKey | null> {
  try {
    const res = await fetchOrNetworkError(`${apiBase}/api/licenses/public-key`);
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      publicKeyJwk?: JsonWebKey;
      productId?: string;
    } | null;
    if (!res.ok || !data?.publicKeyJwk) return loadStoredLicensePublicKey();
    if (data.productId && data.productId !== LICENSE_PRODUCT_ID) return loadStoredLicensePublicKey();
    storeLicensePublicKey(data.publicKeyJwk);
    return data.publicKeyJwk;
  } catch {
    return loadStoredLicensePublicKey();
  }
}

export interface LicenseVerifyResult {
  status: LicenseServerStatus;
  edition: LicenseEdition | null;
  entitlements: string[];
  expiresAt: string | null;
}

/**
 * Ověření na serveru (zná i zneplatnění). Posílá se jen token,
 * ID instalace a verze aplikace — žádná data dětí.
 */
export async function verifyLicenseOnline(
  apiBase: string,
  token: string,
  options: { instanceId?: string; version?: string } = {},
): Promise<LicenseVerifyResult> {
  const res = await fetchOrNetworkError(`${apiBase}/api/licenses/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      token: token.trim(),
      instanceId: options.instanceId ?? licenseInstanceId(),
      version: options.version ?? APP_VERSION,
      platform: clientPlatform(),
    }),
  });
  const data = (await res.json().catch(() => null)) as {
    ok?: boolean;
    status?: string;
    edition?: string;
    entitlements?: unknown;
    expiresAt?: string | null;
    error?: string;
  } | null;
  const statuses: LicenseServerStatus[] = ["valid", "grace", "expired", "revoked", "invalid"];
  if (!data || !statuses.includes(data.status as LicenseServerStatus)) {
    throw new Error(data?.error ?? "Ověření licence se nezdařilo.");
  }
  return {
    status: data.status as LicenseServerStatus,
    edition:
      data.edition === "COMMUNITY" || data.edition === "GRANTED_PARTNER" ? data.edition : null,
    entitlements: Array.isArray(data.entitlements)
      ? data.entitlements.filter((e): e is string => typeof e === "string")
      : [],
    expiresAt: typeof data.expiresAt === "string" ? data.expiresAt : null,
  };
}

/* ---------- Administrace licencí (jen admin, server ověřuje) ---------- */

export interface AdminLicense {
  id: string;
  edition: string;
  kind: string;
  holderName: string;
  holderEmail: string;
  entitlements: string[];
  status: string | null;
  issuedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
}

export interface LicenseAuditEntry {
  id: string;
  actor: string;
  action: string;
  target: string | null;
  detail: string | null;
  createdAt: string;
}

function pickString(raw: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = raw[key];
    if (typeof value === "string" && value.length > 0) return value;
    if (typeof value === "number") return String(value);
  }
  return null;
}

/** Normalizace záznamu licence ze serveru (camelCase i snake_case). */
export function normalizeAdminLicense(value: unknown): AdminLicense {
  const raw = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const holder = raw.holder;
  const holderName =
    pickString(raw, ["holderName", "holder_name"]) ??
    (typeof holder === "string"
      ? holder
      : holder && typeof holder === "object"
        ? pickString(holder as Record<string, unknown>, ["name"])
        : null) ??
    "";
  const holderEmail =
    pickString(raw, ["holderEmail", "holder_email"]) ??
    (holder && typeof holder === "object"
      ? pickString(holder as Record<string, unknown>, ["email"])
      : null) ??
    "";
  return {
    id: pickString(raw, ["id", "license_id", "licenseId"]) ?? "",
    edition: pickString(raw, ["edition"]) ?? "",
    kind: pickString(raw, ["kind"]) ?? "",
    holderName,
    holderEmail,
    entitlements: Array.isArray(raw.entitlements)
      ? raw.entitlements.filter((e): e is string => typeof e === "string")
      : [],
    status: pickString(raw, ["status"]),
    issuedAt: pickString(raw, ["issuedAt", "issued_at", "createdAt", "created_at"]),
    expiresAt: pickString(raw, ["expiresAt", "expires_at"]),
    revokedAt: pickString(raw, ["revokedAt", "revoked_at"]),
  };
}

function normalizeLicenseAuditEntry(value: unknown): LicenseAuditEntry {
  const raw = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  return {
    id: pickString(raw, ["id"]) ?? "",
    actor: pickString(raw, ["actor", "actorEmail", "actor_email"]) ?? "",
    action: pickString(raw, ["action"]) ?? "",
    target: pickString(raw, ["target", "licenseId", "license_id"]),
    detail: pickString(raw, ["detail"]),
    createdAt: pickString(raw, ["createdAt", "created_at"]) ?? "",
  };
}

async function adminLicenseFetch<T>(
  apiBase: string,
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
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
    ok?: boolean;
    error?: string;
  };
  if (!res.ok || data.ok === false) throw new Error(data.error ?? "Požadavek se nezdařil.");
  return data;
}

export async function fetchAdminLicenses(
  apiBase: string,
): Promise<{ licenses: AdminLicense[]; audit: LicenseAuditEntry[] }> {
  const data = await adminLicenseFetch<{ licenses?: unknown[]; audit?: unknown[] }>(
    apiBase,
    "/api/admin/licenses",
  );
  return {
    licenses: (data.licenses ?? []).map(normalizeAdminLicense),
    audit: (data.audit ?? []).map(normalizeLicenseAuditEntry),
  };
}

export interface IssueLicenseInput {
  edition: LicenseEdition;
  kind: string;
  holderName: string;
  holderEmail?: string;
  expiresAt?: string;
}

export async function issueAdminLicense(
  apiBase: string,
  input: IssueLicenseInput,
): Promise<{ license: AdminLicense; token: string }> {
  const data = await adminLicenseFetch<{ license: unknown; token: string }>(
    apiBase,
    "/api/admin/licenses",
    { method: "POST", body: input },
  );
  return { license: normalizeAdminLicense(data.license), token: data.token };
}

export async function revokeAdminLicense(apiBase: string, id: string): Promise<AdminLicense> {
  const data = await adminLicenseFetch<{ license: unknown }>(
    apiBase,
    `/api/admin/licenses/${encodeURIComponent(id)}/revoke`,
    { method: "POST", body: {} },
  );
  return normalizeAdminLicense(data.license);
}

/* ---------- Brána funkce ---------- */

/** Který entitlement funkce navíc vyžaduje (mimo core, který má každý). */
const FEATURE_ENTITLEMENT: Partial<Record<FeatureFlagKey, Entitlement>> = {
  safetyExit: "sam.safety_exit",
};

/**
 * Smí se funkce použít? Pořadí bran:
 * 1. globální přepínač administrátora (nadřazený, přebije licenci),
 * 2. entitlement licence (bez licence platí COMMUNITY = jen core),
 * 3. povolení rodiče (jen skutečné volání).
 * Základní funkce (core) licence nikdy neblokuje. safetyExit navíc
 * vyžaduje SAFETY_EXIT_ACTIVE — zatím trvale vypnuté, takže skutečné
 * volání z aplikace nejde zapnout ani licencí, ani rodičem.
 */
export function canUseFeature(
  feature: FeatureFlagKey | Entitlement,
  flags: Record<FeatureFlagKey, boolean>,
  entitlements: Iterable<string>,
  parentEnabled?: boolean,
): boolean {
  const owned = new Set(entitlements);
  if (feature === "sam.training.core") return true;
  if (feature === "sam.safety_exit" || feature === "safetyExit") {
    if (!flags.safetyExit) return false;
    if (!owned.has("sam.safety_exit")) return false;
    if (!SAFETY_EXIT_ACTIVE) return false;
    return parentEnabled === true;
  }
  if (feature === "sam.school.mode" || feature === "sam.print.pack" || feature === "branding.partner") {
    return owned.has(feature);
  }
  // Ostatní přepínače jsou základní funkce: rozhoduje jen přepínač.
  if (!flags[feature]) return false;
  const required = FEATURE_ENTITLEMENT[feature];
  if (required && !owned.has(required)) return false;
  return true;
}
