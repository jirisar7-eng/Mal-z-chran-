/**
 * Jednotné identifikátory Synthesis pro Bezpečně se Samem (1.18.22).
 *
 * Vychází z konvencí v Notion knihách Synthesis: čitelný prefix typu
 * (SYN-BACKUP-001, SYN-DEPLOY-004, SYN-PLUGIN-001, ARK-BLD-001,
 * EVD-YYYYMMDD-NNN, CMD-…, CAP-…) a neměnné unikátní ID záznamu
 * (Task Capsule Identity & Registry Foundation: capsule_id je
 * unikátní neměnný identifikátor instance). Sekvenční číslo jako
 * SYN-BACKUP-001 nejde přidělovat offline na více zařízeních bez
 * kolizí, proto záznamy aplikace nesou UUID:
 *
 *   SYN-SAM-<TYP>-<uuid>
 *   SYN-SAM-PROFILE-…   profil dítěte
 *   SYN-SAM-SCENARIO-…  vlastní situace
 *   SYN-SAM-DOCUMENT-…  synchronizační dokument na serveru
 *   SYN-SAM-DEVICE-…    zařízení (náhodné, bez osobních údajů)
 *   SYN-SAM-CONSENT-…   záznam souhlasu
 *   SYN-SAM-EVENT-…     událost synchronizace
 *   SYN-SAM-CALL-…      záznam tréninkového hovoru (jen v zařízení)
 *
 * ID se nikdy nerecyklují: smazaný záznam drží tombstone se stejným
 * ID a nové záznamy vždy dostanou nové UUID. Vestavěné scénáře a
 * odznaky mají stabilní slovní ID z katalogu aplikace (nejsou to
 * uživatelské záznamy), stejně jako SYN-RULEBOOK-ROOT v Notionu.
 */

export type SynthesisIdType =
  | "PROFILE"
  | "SCENARIO"
  | "DOCUMENT"
  | "DEVICE"
  | "CONSENT"
  | "EVENT"
  | "CALL";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function newUuid(): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return c.randomUUID();
  // Záloha pro starší prostředí bez randomUUID (stále kryptografická
  // náhoda, jen ručně složená do tvaru UUID v4).
  const bytes = new Uint8Array(16);
  if (c && typeof c.getRandomValues === "function") c.getRandomValues(bytes);
  else for (let i = 0; i < 16; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Nové stabilní globálně unikátní ID záznamu, např. SYN-SAM-PROFILE-<uuid>. */
export function newSynthesisId(type: SynthesisIdType): string {
  return `SYN-SAM-${type}-${newUuid()}`;
}

export function isSynthesisId(value: unknown, type?: SynthesisIdType): value is string {
  if (typeof value !== "string") return false;
  const m = value.match(/^SYN-SAM-(PROFILE|SCENARIO|DOCUMENT|DEVICE|CONSENT|EVENT|CALL)-(.+)$/);
  if (!m) return false;
  if (type && m[1] !== type) return false;
  return UUID_RE.test(m[2]);
}
