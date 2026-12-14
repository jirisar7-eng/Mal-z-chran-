/**
 * E2E trezor (1.20.0) — klientská kryptografie plné synchronizace.
 *
 * Server drží jen ciphertext: master klíč trezoru (256 bitů, náhodný,
 * vzniká v zařízení) nikdy neopouští zařízení v čitelné podobě.
 * Na server jde jen zabalený (wrapped) dvěma způsoby:
 *  1. samostatnou frází trezoru (jinou než heslo účtu — rozhodnutí
 *     Jiřího 14. 12. 2026),
 *  2. recovery kódem vygenerovaným při založení.
 * Bez fráze i recovery kódu trezor neobnoví nikdo — ani administrátor.
 * To je vlastnost návrhu (navrh-plna-synchronizace-2026-12-14.md §3.2)
 * a UI to musí říct před založením.
 *
 * KDF — poctivě: návrh preferuje Argon2id, ale v závislostech projektu
 * žádná Argon2id/WASM knihovna není a nová závislost se bez ověření
 * nepřidává. Proto PBKDF2-HMAC-SHA-256 s 600 000 iteracemi (doporučení
 * OWASP pro PBKDF2-HMAC-SHA-256), parametry uložené u každého zabalení,
 * takže budoucí přechod na Argon2id = nové zabalení, ne přešifrování
 * záznamů. PBKDF2 není paměťově náročná jako Argon2id; síla stojí
 * i na délce fráze — UI má vyžadovat dlouhou frázi.
 *
 * Záznamy: každý zvlášť AES-256-GCM, klíč HKDF-SHA-256 z master klíče
 * s kontextem typu záznamu, jedinečné IV 96 bitů, AAD = id záznamu +
 * verze schématu (záměna id/typu dešifrování spolehlivě shodí).
 * Typy: api_key (poskytovatel + klíč + endpoint vč. Cloudflare
 * account ID a custom URL), call_log, draft (koncept podnětu/kontaktu).
 *
 * Párování zařízení: ECDH P-256 (WebCrypto) + HKDF. QR payload nese
 * jen jednorázové tajemství a veřejný klíč — nikdy master klíč ani
 * frázi. Master se přenese šifrovaně jako jednorázová zpráva přes
 * server (lib/vaultSync.ts), server vidí jen ciphertext.
 *
 * Zapamatování na zařízení: volitelné, výchozí VYPNUTÉ (rozhodnutí
 * Jiřího). Non-extractable klíč zařízení v IndexedDB zabaluje master;
 * odemčení smí UI nabídnout jen za rodičovským PINem a s varováním.
 * Master klíč se nikdy neukládá v plaintextu do localStorage.
 *
 * Všechny funkce jsou čisté/testovatelné v Node (WebCrypto je
 * v globalThis.crypto); IndexedDB část bez IndexedDB tiše vrací
 * false/null (Node testy, starší prohlížeč).
 */

export const VAULT_SCHEMA_VERSION = 1;
/** PBKDF2-HMAC-SHA-256 iterace pro zabalení masteru frází i recovery kódem. */
export const VAULT_PBKDF2_ITERATIONS = 600_000;
/** Limity z návrhu §7: max záznamů, velikost záznamu a celého trezoru. */
export const VAULT_MAX_RECORDS = 200;
export const VAULT_MAX_RECORD_CIPHERTEXT_BYTES = 512 * 1024;
export const VAULT_MAX_TOTAL_BYTES = 8 * 1024 * 1024;

export type VaultRecordType = "api_key" | "call_log" | "draft";

/** API klíč jednoho poskytovatele vč. endpointu (Cloudflare account, custom URL). */
export interface VaultApiKeyData {
  provider: string;
  apiKey: string;
  /** Cloudflare account ID, jen pro provider "cloudflare". */
  accountId?: string;
  /** Vlastní endpoint URL, jen pro provider "custom". */
  baseUrl?: string;
}

/** Záznam hovoru — tvar lib/callLog.ts CallLog, tady bez vazby na modul. */
export interface VaultCallLogData {
  id: string;
  kind: string;
  scenarioId?: string;
  scenarioTitle?: string;
  line: string;
  personaName: string;
  profileId?: string;
  profileName?: string;
  startedAt: string;
  endedAt?: string;
  provider?: string;
  model?: string;
  route?: string;
  entries: { role: string; text: string; at: string; source?: string }[];
}

/** Koncept podnětu nebo kontaktní zprávy (rozhodnutí: koncepty do trezoru). */
export interface VaultDraftData {
  kind: "feedback" | "contact";
  /** Obsah konceptu tak, jak ho drží lib/feedback.ts / lib/contact.ts. */
  draft: Record<string, unknown>;
}

export type VaultRecordData = VaultApiKeyData | VaultCallLogData | VaultDraftData;

/** Plaintext záznamu před zašifrováním / po dešifrování. */
export interface VaultRecordPlaintext<T extends VaultRecordData = VaultRecordData> {
  id: string;
  type: VaultRecordType;
  updatedAt: string;
  data: T;
}

/** Šifrovaný záznam — jediný tvar, který smí odejít na server. */
export interface EncryptedVaultRecord {
  id: string;
  type: VaultRecordType;
  schemaVersion: number;
  /** base64, 96 bitů; u tombstone prázdné. */
  iv: string;
  /** base64 AES-256-GCM ciphertext; u tombstone prázdné. */
  ciphertext: string;
  updatedAt: string;
  /** Tombstone smazání; záznam se nesmí „vzkřísit“ ze starého zařízení. */
  deletedAt?: string | null;
  /** Verze na serveru (optimistické zamykání), plní server. */
  version?: number;
}

export interface WrappedMasterKey {
  kdf: "PBKDF2-HMAC-SHA-256";
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

/** Metadata trezoru uložená na serveru (vault_meta) — jen zabalený master. */
export interface VaultMeta {
  schemaVersion: number;
  createdAt: string;
  passphraseWrap: WrappedMasterKey;
  recoveryWrap: WrappedMasterKey;
}

/**
 * Odemčený trezor. Master klíč drží jen WeakMap uvnitř modulu —
 * UI objekt jen předává dál, surové bajty z něj nedostane.
 */
export interface UnlockedVault {
  readonly schemaVersion: number;
}

type Bytes = Uint8Array<ArrayBuffer>;
const masterKeys = new WeakMap<UnlockedVault, Bytes>();
const recordKeyCache = new WeakMap<UnlockedVault, Map<VaultRecordType, Promise<CryptoKey>>>();

function subtle(): SubtleCrypto {
  const c = globalThis.crypto;
  if (!c || !c.subtle) throw new Error("WebCrypto není v tomto prostředí dostupné.");
  return c.subtle;
}

function randomBytes(length: number): Bytes {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

export function base64ToBytes(text: string): Bytes {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function sessionFromMaster(master: Bytes): UnlockedVault {
  if (master.length !== 32) throw new Error("Master klíč trezoru musí mít 256 bitů.");
  const vault: UnlockedVault = { schemaVersion: VAULT_SCHEMA_VERSION };
  masterKeys.set(vault, new Uint8Array(master));
  return vault;
}

function masterOf(vault: UnlockedVault): Bytes {
  const master = masterKeys.get(vault);
  if (!master) throw new Error("Trezor není odemčený.");
  return master;
}

/* ------------------------------------------------------------------ */
/* Recovery kód                                                        */
/* ------------------------------------------------------------------ */

// Crockford base32 bez matoucích znaků (I, L, O, U): 25 znaků =
// 125 bitů entropie, skupiny po pěti pro opsání z papíru.
const RECOVERY_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export const RECOVERY_CODE_GROUPS = 5;
export const RECOVERY_CODE_GROUP_LENGTH = 5;

/** Nový recovery kód, např. „7K3Q9-…-…“. Ukázat jednou, uložit mimo zařízení. */
export function generateRecoveryCode(): string {
  const bytes = randomBytes(16); // 128 bitů, použije se 125
  let bits = 0;
  let value = 0;
  let chars = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5 && chars.length < RECOVERY_CODE_GROUPS * RECOVERY_CODE_GROUP_LENGTH) {
      bits -= 5;
      chars += RECOVERY_ALPHABET[(value >>> bits) & 31];
    }
    if (chars.length >= RECOVERY_CODE_GROUPS * RECOVERY_CODE_GROUP_LENGTH) break;
  }
  const groups: string[] = [];
  for (let i = 0; i < chars.length; i += RECOVERY_CODE_GROUP_LENGTH) {
    groups.push(chars.slice(i, i + RECOVERY_CODE_GROUP_LENGTH));
  }
  return groups.join("-");
}

/** Normalizace opsaného kódu: velká písmena, bez pomlček, O→0, I/L→1. */
export function normalizeRecoveryCode(code: string): string {
  return code
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
}

/* ------------------------------------------------------------------ */
/* Zabalení master klíče frází / recovery kódem                        */
/* ------------------------------------------------------------------ */

type WrapPurpose = "passphrase" | "recovery";

async function deriveWrapKey(
  secret: string,
  salt: Bytes,
  iterations: number,
): Promise<CryptoKey> {
  const material = await subtle().importKey("raw", encoder.encode(secret), "PBKDF2", false, [
    "deriveKey",
  ]);
  return subtle().deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

async function wrapMaster(
  master: Bytes,
  secret: string,
  purpose: WrapPurpose,
): Promise<WrappedMasterKey> {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = await deriveWrapKey(secret, salt, VAULT_PBKDF2_ITERATIONS);
  const ciphertext = await subtle().encrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: encoder.encode(`mz-vault-master-wrap-v${VAULT_SCHEMA_VERSION}:${purpose}`),
    },
    key,
    master,
  );
  return {
    kdf: "PBKDF2-HMAC-SHA-256",
    iterations: VAULT_PBKDF2_ITERATIONS,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
  };
}

async function unwrapMaster(
  wrap: WrappedMasterKey,
  secret: string,
  purpose: WrapPurpose,
): Promise<Bytes> {
  if (!wrap || wrap.kdf !== "PBKDF2-HMAC-SHA-256") {
    throw new Error("Neznámý formát zabalení trezoru.");
  }
  // Slabší parametry ze serveru nepřijmout: server nesmí umět snížit KDF.
  if (!Number.isInteger(wrap.iterations) || wrap.iterations < VAULT_PBKDF2_ITERATIONS) {
    throw new Error("Parametry trezoru jsou slabší, než aplikace dovoluje.");
  }
  const key = await deriveWrapKey(secret, base64ToBytes(wrap.salt), wrap.iterations);
  try {
    const master = await subtle().decrypt(
      {
        name: "AES-GCM",
        iv: base64ToBytes(wrap.iv),
        additionalData: encoder.encode(`mz-vault-master-wrap-v${VAULT_SCHEMA_VERSION}:${purpose}`),
      },
      key,
      base64ToBytes(wrap.ciphertext),
    );
    return new Uint8Array(master);
  } catch {
    throw new Error(
      purpose === "passphrase"
        ? "Fráze trezoru nesedí."
        : "Recovery kód nesedí.",
    );
  }
}

export interface CreatedVault {
  meta: VaultMeta;
  /** Ukázat rodiči jednou; aplikace ho nikam neukládá. */
  recoveryCode: string;
  vault: UnlockedVault;
}

/** Založí trezor: náhodný master, zabalení frází i recovery kódem. */
export async function createVault(passphrase: string): Promise<CreatedVault> {
  if (typeof passphrase !== "string" || passphrase.length < 8) {
    throw new Error("Fráze trezoru musí mít aspoň 8 znaků — delší je bezpečnější.");
  }
  const master = randomBytes(32);
  const recoveryCode = generateRecoveryCode();
  const [passphraseWrap, recoveryWrap] = await Promise.all([
    wrapMaster(master, passphrase, "passphrase"),
    wrapMaster(master, normalizeRecoveryCode(recoveryCode), "recovery"),
  ]);
  return {
    meta: {
      schemaVersion: VAULT_SCHEMA_VERSION,
      createdAt: new Date().toISOString(),
      passphraseWrap,
      recoveryWrap,
    },
    recoveryCode,
    vault: sessionFromMaster(master),
  };
}

/** Odemkne trezor samostatnou frází trezoru. Špatná fráze = chyba, žádný fallback. */
export async function unlockWithPassphrase(
  meta: VaultMeta,
  passphrase: string,
): Promise<UnlockedVault> {
  return sessionFromMaster(await unwrapMaster(meta.passphraseWrap, passphrase, "passphrase"));
}

/** Odemkne trezor recovery kódem (tolerantní k pomlčkám a malým písmenům). */
export async function unlockWithRecovery(
  meta: VaultMeta,
  recoveryCode: string,
): Promise<UnlockedVault> {
  return sessionFromMaster(
    await unwrapMaster(meta.recoveryWrap, normalizeRecoveryCode(recoveryCode), "recovery"),
  );
}

/**
 * Rotace fráze = přebalení master klíče. Záznamy se nepřešifrovávají;
 * na server se uloží jen nové passphraseWrap v meta.
 */
export async function rewrap(
  vault: UnlockedVault,
  newPassphrase: string,
): Promise<WrappedMasterKey> {
  if (typeof newPassphrase !== "string" || newPassphrase.length < 8) {
    throw new Error("Fráze trezoru musí mít aspoň 8 znaků — delší je bezpečnější.");
  }
  return wrapMaster(masterOf(vault), newPassphrase, "passphrase");
}

/** Nový recovery kód (starý přestane platit po uložení nového wrapu). */
export async function rewrapRecovery(
  vault: UnlockedVault,
): Promise<{ recoveryCode: string; recoveryWrap: WrappedMasterKey }> {
  const recoveryCode = generateRecoveryCode();
  const recoveryWrap = await wrapMaster(
    masterOf(vault),
    normalizeRecoveryCode(recoveryCode),
    "recovery",
  );
  return { recoveryCode, recoveryWrap };
}

/* ------------------------------------------------------------------ */
/* Šifrování záznamů                                                   */
/* ------------------------------------------------------------------ */

async function recordKey(vault: UnlockedVault, type: VaultRecordType): Promise<CryptoKey> {
  let cache = recordKeyCache.get(vault);
  if (!cache) {
    cache = new Map();
    recordKeyCache.set(vault, cache);
  }
  let pending = cache.get(type);
  if (!pending) {
    pending = (async () => {
      const material = await subtle().importKey("raw", masterOf(vault), "HKDF", false, [
        "deriveKey",
      ]);
      return subtle().deriveKey(
        {
          name: "HKDF",
          hash: "SHA-256",
          salt: encoder.encode("mz-vault-record-salt-v1"),
          info: encoder.encode(`mz-vault-record:${type}:v${VAULT_SCHEMA_VERSION}`),
        },
        material,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"],
      );
    })();
    cache.set(type, pending);
  }
  return pending;
}

function recordAad(id: string, schemaVersion: number): Bytes {
  return encoder.encode(`mz-vault-record:${id}:v${schemaVersion}`);
}

/** Zašifruje záznam; výsledek je jediný tvar, který smí na server. */
export async function encryptRecord<T extends VaultRecordData>(
  vault: UnlockedVault,
  record: VaultRecordPlaintext<T>,
): Promise<EncryptedVaultRecord> {
  const key = await recordKey(vault, record.type);
  const iv = randomBytes(12);
  const plaintext = encoder.encode(JSON.stringify({ type: record.type, data: record.data }));
  const ciphertext = await subtle().encrypt(
    { name: "AES-GCM", iv, additionalData: recordAad(record.id, VAULT_SCHEMA_VERSION) },
    key,
    plaintext,
  );
  const encrypted: EncryptedVaultRecord = {
    id: record.id,
    type: record.type,
    schemaVersion: VAULT_SCHEMA_VERSION,
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
    updatedAt: record.updatedAt,
    deletedAt: null,
  };
  if (base64ToBytes(encrypted.ciphertext).length > VAULT_MAX_RECORD_CIPHERTEXT_BYTES) {
    throw new Error("Záznam trezoru je větší, než dovoluje limit.");
  }
  return encrypted;
}

export function isVaultTombstone(record: EncryptedVaultRecord): boolean {
  return typeof record.deletedAt === "string" && record.deletedAt.length > 0;
}

/** Tombstone smazání záznamu (bez ciphertextu, jen id + čas). */
export function makeVaultTombstone(
  id: string,
  type: VaultRecordType,
  deletedAt = new Date().toISOString(),
): EncryptedVaultRecord {
  return {
    id,
    type,
    schemaVersion: VAULT_SCHEMA_VERSION,
    iv: "",
    ciphertext: "",
    updatedAt: deletedAt,
    deletedAt,
  };
}

/**
 * Dešifruje záznam. Poškozený ciphertext, záměna id (AAD) i záměna
 * typu (HKDF kontext) skončí chybou — nikdy tichým fallbackem.
 */
export async function decryptRecord<T extends VaultRecordData = VaultRecordData>(
  vault: UnlockedVault,
  record: EncryptedVaultRecord,
): Promise<VaultRecordPlaintext<T>> {
  if (isVaultTombstone(record)) throw new Error("Smazaný záznam trezoru nejde dešifrovat.");
  if (record.schemaVersion !== VAULT_SCHEMA_VERSION) {
    throw new Error("Záznam trezoru má neznámou verzi schématu.");
  }
  const key = await recordKey(vault, record.type);
  let plaintext: ArrayBuffer;
  try {
    plaintext = await subtle().decrypt(
      {
        name: "AES-GCM",
        iv: base64ToBytes(record.iv),
        additionalData: recordAad(record.id, record.schemaVersion),
      },
      key,
      base64ToBytes(record.ciphertext),
    );
  } catch {
    throw new Error("Záznam trezoru se nepodařilo dešifrovat (poškozený nebo cizí).");
  }
  const parsed = JSON.parse(decoder.decode(plaintext)) as { type?: unknown; data?: unknown };
  if (parsed.type !== record.type || typeof parsed.data !== "object" || parsed.data === null) {
    throw new Error("Záznam trezoru má neplatný obsah.");
  }
  return {
    id: record.id,
    type: record.type,
    updatedAt: record.updatedAt,
    data: parsed.data as T,
  };
}

/* ------------------------------------------------------------------ */
/* Párování zařízení (ECDH P-256 + HKDF)                               */
/* ------------------------------------------------------------------ */

/**
 * QR payload párování: jen jednorázové tajemství + veřejný klíč
 * odemčeného zařízení. Nikdy master klíč, nikdy fráze.
 */
export interface PairingOffer {
  v: 1;
  kind: "mz-vault-pairing";
  pairingId: string;
  /** base64 jednorázového tajemství (32 B), platnost minuty. */
  secret: string;
  /** Veřejný klíč ECDH P-256 (JWK) odemčeného zařízení. */
  publicKeyJwk: JsonWebKey;
  expiresAt: string;
}

/** Stav odemčeného zařízení při párování (soukromý klíč neopouští modul). */
export interface PairingOfferState {
  offer: PairingOffer;
  privateKey: CryptoKey;
}

/** Odpověď nového zařízení — veřejný klíč, posílá se přes server. */
export interface PairingResponse {
  pairingId: string;
  publicKeyJwk: JsonWebKey;
}

/** Stav nového zařízení při párování. */
export interface PairingAcceptState {
  offer: PairingOffer;
  response: PairingResponse;
  privateKey: CryptoKey;
}

/** Jednorázová zpráva s master klíčem šifrovaným párovacím klíčem. */
export interface PairingMessage {
  pairingId: string;
  iv: string;
  ciphertext: string;
}

export const PAIRING_OFFER_TTL_MS = 5 * 60 * 1000;

async function generatePairingKeyPair(): Promise<CryptoKeyPair> {
  return subtle().generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
}

async function exportPublicJwk(key: CryptoKey): Promise<JsonWebKey> {
  return subtle().exportKey("jwk", key);
}

async function importPublicJwk(jwk: JsonWebKey): Promise<CryptoKey> {
  return subtle().importKey("jwk", jwk, { name: "ECDH", namedCurve: "P-256" }, false, []);
}

function assertOfferFresh(offer: PairingOffer, nowMs = Date.now()): void {
  const expires = Date.parse(offer.expiresAt);
  if (!Number.isFinite(expires) || expires < nowMs) {
    throw new Error("Párovací kód vypršel — vygenerujte na odemčeném zařízení nový.");
  }
}

/** Odemčené zařízení: vytvoří párovací nabídku pro QR kód. */
export async function createPairingOffer(
  nowMs = Date.now(),
): Promise<PairingOfferState> {
  const pair = await generatePairingKeyPair();
  const offer: PairingOffer = {
    v: 1,
    kind: "mz-vault-pairing",
    pairingId: bytesToBase64(randomBytes(16)).replace(/[+/=]/g, ""),
    secret: bytesToBase64(randomBytes(32)),
    publicKeyJwk: await exportPublicJwk(pair.publicKey),
    expiresAt: new Date(nowMs + PAIRING_OFFER_TTL_MS).toISOString(),
  };
  return { offer, privateKey: pair.privateKey };
}

/** QR payload jako text (JSON). Obsahuje jen tajemství + veřejný klíč. */
export function encodePairingOffer(offer: PairingOffer): string {
  return JSON.stringify(offer);
}

/** Načte QR payload; cizí/poškozený text odmítne. */
export function decodePairingOffer(text: string): PairingOffer {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Párovací kód není platný.");
  }
  const o = parsed as Partial<PairingOffer> | null;
  if (
    !o ||
    o.v !== 1 ||
    o.kind !== "mz-vault-pairing" ||
    typeof o.pairingId !== "string" ||
    typeof o.secret !== "string" ||
    typeof o.expiresAt !== "string" ||
    typeof o.publicKeyJwk !== "object" ||
    o.publicKeyJwk === null
  ) {
    throw new Error("Párovací kód není platný.");
  }
  return o as PairingOffer;
}

/** Nové zařízení: přijme nabídku z QR a připraví odpověď pro server. */
export async function acceptPairingOffer(
  offer: PairingOffer,
  nowMs = Date.now(),
): Promise<PairingAcceptState> {
  assertOfferFresh(offer, nowMs);
  const pair = await generatePairingKeyPair();
  return {
    offer,
    response: {
      pairingId: offer.pairingId,
      publicKeyJwk: await exportPublicJwk(pair.publicKey),
    },
    privateKey: pair.privateKey,
  };
}

async function derivePairingKey(
  privateKey: CryptoKey,
  peerPublicJwk: JsonWebKey,
  offer: PairingOffer,
): Promise<CryptoKey> {
  const peerPublic = await importPublicJwk(peerPublicJwk);
  const shared = await subtle().deriveBits(
    { name: "ECDH", public: peerPublic },
    privateKey,
    256,
  );
  const material = await subtle().importKey("raw", shared, "HKDF", false, ["deriveKey"]);
  return subtle().deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: base64ToBytes(offer.secret),
      info: encoder.encode(`mz-vault-pairing-v1:${offer.pairingId}`),
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

/**
 * Odemčené zařízení: zašifruje master klíč párovacím klíčem pro nové
 * zařízení. Zpráva smí přes server — vidí jen ciphertext.
 */
export async function sealMasterForPairing(
  state: PairingOfferState,
  response: PairingResponse,
  vault: UnlockedVault,
  nowMs = Date.now(),
): Promise<PairingMessage> {
  assertOfferFresh(state.offer, nowMs);
  if (response.pairingId !== state.offer.pairingId) {
    throw new Error("Odpověď nepatří k této párovací nabídce.");
  }
  const key = await derivePairingKey(state.privateKey, response.publicKeyJwk, state.offer);
  const iv = randomBytes(12);
  const ciphertext = await subtle().encrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: encoder.encode(`mz-vault-pairing-v1:${state.offer.pairingId}`),
    },
    key,
    masterOf(vault),
  );
  return {
    pairingId: state.offer.pairingId,
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
  };
}

/** Nové zařízení: otevře master klíč z párovací zprávy. */
export async function openPairedMaster(
  state: PairingAcceptState,
  message: PairingMessage,
  nowMs = Date.now(),
): Promise<UnlockedVault> {
  assertOfferFresh(state.offer, nowMs);
  if (message.pairingId !== state.offer.pairingId) {
    throw new Error("Párovací zpráva nepatří k této nabídce.");
  }
  const key = await derivePairingKey(state.privateKey, state.offer.publicKeyJwk, state.offer);
  try {
    const master = await subtle().decrypt(
      {
        name: "AES-GCM",
        iv: base64ToBytes(message.iv),
        additionalData: encoder.encode(`mz-vault-pairing-v1:${state.offer.pairingId}`),
      },
      key,
      base64ToBytes(message.ciphertext),
    );
    return sessionFromMaster(new Uint8Array(master));
  } catch {
    throw new Error("Párování se nezdařilo — zkuste nový párovací kód.");
  }
}

/* ------------------------------------------------------------------ */
/* Zapamatování na zařízení (IndexedDB, výchozí vypnuté)               */
/* ------------------------------------------------------------------ */

const DEVICE_DB_NAME = "mz-vault-device";
const DEVICE_STORE = "keys";
const DEVICE_RECORD_ID = "device-wrap";

interface RememberedRecord {
  id: string;
  /** Non-extractable klíč zařízení — z IndexedDB nejde vyexportovat. */
  deviceKey: CryptoKey;
  iv: string;
  ciphertext: string;
  createdAt: string;
}

function indexedDb(): IDBFactory | null {
  try {
    return globalThis.indexedDB ?? null;
  } catch {
    return null;
  }
}

function openDeviceDb(): Promise<IDBDatabase | null> {
  const factory = indexedDb();
  if (!factory) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = factory.open(DEVICE_DB_NAME, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(DEVICE_STORE)) {
          request.result.createObjectStore(DEVICE_STORE, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function idbRequest<T>(request: IDBRequest<T>): Promise<T | null> {
  return new Promise((resolve) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
  });
}

async function readRemembered(): Promise<RememberedRecord | null> {
  const db = await openDeviceDb();
  if (!db) return null;
  try {
    const tx = db.transaction(DEVICE_STORE, "readonly");
    const record = await idbRequest<RememberedRecord | undefined>(
      tx.objectStore(DEVICE_STORE).get(DEVICE_RECORD_ID) as IDBRequest<
        RememberedRecord | undefined
      >,
    );
    return record ?? null;
  } catch {
    return null;
  } finally {
    db.close();
  }
}

/** Je trezor na tomto zařízení zapamatovaný? Bez IndexedDB vždy false. */
export async function isVaultRememberedOnDevice(): Promise<boolean> {
  return (await readRemembered()) !== null;
}

/**
 * Zapamatuje trezor na zařízení: non-extractable klíč v IndexedDB
 * zabalí master. Volitelné, výchozí vypnuté — volat jen po výslovném
 * zapnutí rodičem za PINem. Vrací false, když IndexedDB chybí.
 */
export async function rememberVaultOnDevice(vault: UnlockedVault): Promise<boolean> {
  const db = await openDeviceDb();
  if (!db) return false;
  try {
    const deviceKey = await subtle().generateKey({ name: "AES-GCM", length: 256 }, false, [
      "encrypt",
      "decrypt",
    ]);
    const iv = randomBytes(12);
    const ciphertext = await subtle().encrypt(
      { name: "AES-GCM", iv, additionalData: encoder.encode("mz-vault-device-wrap-v1") },
      deviceKey,
      masterOf(vault),
    );
    const record: RememberedRecord = {
      id: DEVICE_RECORD_ID,
      deviceKey,
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
      createdAt: new Date().toISOString(),
    };
    const tx = db.transaction(DEVICE_STORE, "readwrite");
    await idbRequest(tx.objectStore(DEVICE_STORE).put(record));
    return true;
  } catch {
    return false;
  } finally {
    db.close();
  }
}

/**
 * Odemkne zapamatovaný trezor. UI smí volat jen za rodičovským PINem.
 * Null = nezapamatováno / IndexedDB chybí / záznam poškozený.
 */
export async function unlockRememberedVault(): Promise<UnlockedVault | null> {
  const record = await readRemembered();
  if (!record) return null;
  try {
    const master = await subtle().decrypt(
      {
        name: "AES-GCM",
        iv: base64ToBytes(record.iv),
        additionalData: encoder.encode("mz-vault-device-wrap-v1"),
      },
      record.deviceKey,
      base64ToBytes(record.ciphertext),
    );
    return sessionFromMaster(new Uint8Array(master));
  } catch {
    return null;
  }
}

/** Zapomene trezor na zařízení (smaže klíč zařízení i zabalený master). */
export async function forgetVaultOnDevice(): Promise<void> {
  const db = await openDeviceDb();
  if (!db) return;
  try {
    const tx = db.transaction(DEVICE_STORE, "readwrite");
    await idbRequest(tx.objectStore(DEVICE_STORE).delete(DEVICE_RECORD_ID));
  } catch {
    /* best-effort */
  } finally {
    db.close();
  }
}
