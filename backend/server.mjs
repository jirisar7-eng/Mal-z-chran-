/**
 * Malý záchranář — backend pro anonymní statistiky a podněty rodičů (1.15.0,
 * bezpečnostní hotfix 1.15.4) + účty rodičů a serverová cesta AI (1.16.0).
 *
 * Malý projekt: Node + Express + SQLite (vestavěný node:sqlite, žádná
 * nativní závislost). Žádná placená služba, žádná data třetích stran.
 *
 * Co se ukládá:
 * - Anonymní události: typ (visit / training_started / training_completed /
 *   apk_download), volitelně id scénáře, verze aplikace. Žádná jména,
 *   adresy, IP adresy ani identifikátory zařízení se neukládají.
 *   Retence: nejvýš 2 roky, pak se mažou (purge).
 * - Unikátní připojení za den (1.18.14, jen se souhlasem klienta a
 *   jen když je nastavený VISITOR_HASH_SECRET): při události visit
 *   se z IP klienta spočítá v paměti jednosměrný otisk
 *   HMAC-SHA256(klíč, datum Europe/Prague + "|" + IP) a uloží se jen
 *   otisk s datem. IP se nikam nezapisuje — ne do databáze, ne do
 *   logů. Otisky se drží nejvýš 48 hodin; pak se z nich uloží jen
 *   souhrnné číslo za den a otisky se smažou. Dny nejdou propojit
 *   (datum je součástí otisku), žádný User-Agent ani fingerprinting.
 * - Podněty rodičů: text, nepovinný kontakt, souhlas se zveřejněním,
 *   stav (pending / approved / rejected). Kontakt se NIKDY nevrací
 *   ve veřejném výpisu a po vyřízení podnětu (schválení/zamítnutí)
 *   se smaže. Schválený podnět se uchovává nejvýš 1 rok, zamítnutý
 *   se maže do 30 dnů. Veřejně se ukáže jen schválený podnět.
 *
 * Prostředí (.env, nikdy do Gitu):
 *   PORT        port, na kterém backend poslouchá (výchozí 3001)
 *   HOST        adresa (výchozí 127.0.0.1 — jen lokálně, ven ho pouští Caddy)
 *   DATA_DIR    adresář pro SQLite soubor (výchozí ./data)
 *   ADMIN_TOKEN token pro schvalování podnětů a správu ticketů (hlavička x-admin-token);
 *               admin endpointy přijmou i session účtu s rolí admin (RBAC, 1.18.15)
 *   ADMIN_EMAILS e-maily prvních administrátorů oddělené čárkou (RBAC, 1.18.15);
 *               účet s tímto e-mailem se povýší na admina až po ověření
 *               e-mailu (1.18.17) — registrace sama admina nikdy nedá.
 *               Odebrání z env roli neruší — roli mění jen admin
 *   APK_DOWNLOAD_DIR adresář s nasazeným souborem
 *               bezpecne-se-samem.apk mimo webový dist (výchozí
 *               ./download; v produkci /download, jen pro čtení).
 *               Veřejně se servíruje na
 *               https://zachranar.tatovacesta.cz/download/bezpecne-se-samem.apk
 *               a metadata generovaná ze souboru na
 *               /download/metadata.json. Bez souboru se APK
 *               nenabízí (apkUrl null, stažení 404).
 *   APP_CHANGELOG krátké shrnutí aktuální verze pro kontrolu aktualizací
 *   GROQ_API_KEY / OPENROUTER_API_KEY / GEMINI_API_KEY
 *               serverové klíče pro serverovou cestu AI (1.16.0); bez
 *               klíče daný poskytovatel na serveru neběží
 *   CHATGPT_REDIRECT_URI callback pro Sign in with ChatGPT (1.16.0),
 *               např. https://zachranar.tatovacesta.cz/api/oauth/chatgpt/callback
 *   CHATGPT_TOKEN_KEY 64 hex znaků pro šifrování ChatGPT tokenů v DB
 *               (1.16.0, SEC-061 1.18.21); bez platného klíče je
 *               připojení ChatGPT fail-closed, plaintext se neukládá
 *               ani nepoužívá a staré plaintext řádky se mažou
 *   CHATGPT_MODEL model pro Responses API (1.16.0); prázdné = první
 *               model z katalogu účtu (GET /v1/models)
 *   GROQ_API_BASE / OPENROUTER_API_BASE / GEMINI_API_BASE
 *               jen pro testy — přepíše base URL poskytovatele
 *   PASSKEY_RP_ID / PASSKEY_ORIGINS
 *               WebAuthn passkey (výchozí zachranar.tatovacesta.cz)
 *   VISITOR_HASH_SECRET tajný klíč pro denní HMAC otisk IP při měření
 *               unikátních připojení (1.18.14); bez něj je měření
 *               vypnuté a návštěvy se počítají dál jako dřív. Klíč
 *               nikdy do databáze ani do repozitáře, jen do .env
 *               (např. openssl rand -hex 32)
 *   LICENSE_PRIVATE_KEY privátní Ed25519 klíč (PEM) pro podpis
 *               bezplatných licencí (1.19.0); bez něj se vygeneruje
 *               a uloží do tabulky license_keys v databázi — záloha
 *               databáze pak obsahuje i podpisový klíč a musí se
 *               chránit jako .env. Veřejný klíč vydává
 *               GET /api/licenses/public-key, privátní žádný
 *               endpoint nikdy nevrací
 *   GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET
 *               přihlášení přes Google; bez nich je vypnuté a
 *               tlačítko se v aplikaci neukáže. Volitelně
 *               GOOGLE_REDIRECT_URI (výchozí
 *               https://zachranar.tatovacesta.cz/api/auth/google/callback)
 *   SMTP_HOST / SMTP_FROM
 *               odesílání e-mailů (1.18.16): ověření e-mailu
 *               účtu (1.18.17), reset hesla a upozornění
 *               adminovi na ticket/podnět. Bez obou je odesílání
 *               vypnuté; účet pak zůstane neověřený (omezená
 *               session, nikdy admin) a API to poctivě řekne.
 *               Dál SMTP_PORT (výchozí 587), SMTP_SECURE
 *               (none|starttls|tls, výchozí podle portu),
 *               SMTP_USER + SMTP_PASS (u Mailcow uživatel =
 *               celá adresa schránky), SMTP_ADMIN_TO (kam chodí
 *               upozornění; výchozí ADMIN_EMAILS, jinak
 *               SMTP_FROM). Heslo nikdy do logu ani do Gitu.
 *   APP_BASE_URL základ adresy aplikace pro odkaz v reset
 *               e-mailu (výchozí
 *               https://zachranar.tatovacesta.cz/app/)
 *
 * Verze pro kontrolu aktualizací (GET /api/version, 1.15.5): čte se
 * z package.json (version + versionCode) — při vydání nové verze se
 * zvedne spolu s webem a Androidem.
 *
 * Za proxy (Caddy v Dockeru, 1.15.4): `trust proxy` platí jen pro
 * důvěryhodnou proxy — loopback a privátní sítě. Rate limit pak vidí
 * skutečnou IP klienta z X-Forwarded-For, ne IP proxy.
 */
import { createHmac, randomBytes } from "node:crypto";
import express from "express";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, existsSync, readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  EMAIL_VERIFICATION_RESEND_COOLDOWN_MS,
  TERMS_VERSION,
  consumeEmailVerificationToken,
  createAuthTables,
  createEmailVerificationToken,
  createResetToken,
  createSession,
  deleteResetToken,
  deleteSession,
  deleteUserData,
  getResetTokenUser,
  ensureAdminRoles,
  getSessionUser,
  hashPassword,
  lastEmailVerificationTokenAt,
  markEmailVerified,
  normalizeRole,
  parseAdminEmails,
  isValidEmail,
  verifyPassword,
} from "./server/auth.mjs";
import {
  buildServerSystemPrompt,
  callProvider,
  redactForServer,
  redactHistoryForServer,
  validateServerReply,
} from "./server/aiServer.mjs";
import { approvedReplyFor } from "./server/scenarioCatalog.mjs";
import { evaluateSafetyCore, SAFETY_FAIL_CLOSED_REPLY } from "./server/safetyCore.mjs";
import {
  createChatgptTables,
  deleteChatgptTokens,
  exchangeCode,
  getChatgptTokens,
  hasPlanUsageScope,
  isValidChatgptTokenKey,
  refreshTokens,
  storeChatgptTokens,
  verifyIdToken,
} from "./server/chatgpt.mjs";
import {
  PASSKEY_RP_ID,
  PASSKEY_RP_NAME,
  consumePasskeyChallenge,
  createPasskeyChallenge,
  createPasskeyTables,
  fromB64url,
  verifyPasskeyAssertion,
  verifyPasskeyRegistration,
} from "./server/passkey.mjs";
import { createMailer, parseMailConfig } from "./server/mail.mjs";
import {
  consumeGoogleLoginCode,
  consumeGoogleState,
  createGoogleLoginCode,
  createGoogleTables,
  exchangeGoogleCode,
  googleEnabled,
  startGoogleLogin,
  verifyGoogleIdToken,
} from "./server/google.mjs";
import {
  CONSENT_KINDS,
  EXTENDED_SYNC_DOC_KEYS,
  SYNC_DOC_KEYS,
  createSyncTables,
  getConsentHistory,
  getConsentState,
  isValidDeviceId,
  newSyncDocumentId,
  setConsent,
  validateSyncPayload,
} from "./server/sync.mjs";
import {
  VAULT_LIMITS,
  base64DecodedBytes,
  createVaultTables,
  deleteVaultData,
  logGdprAudit,
  newPairingId,
  validateVaultMeta,
  validateVaultPairing,
  validateVaultRecord,
} from "./server/vault.mjs";
import { rateLimitHit } from "./server/rateLimit.mjs";
import {
  acceptVolunteerAgreement,
  createVolunteerTables,
  getVolunteerAgreement,
  revokeVolunteerAgreement,
  volunteerAgreementPdf,
  volunteerAgreementText,
  volunteerDocuments,
  volunteerIpHash,
} from "./server/volunteer.mjs";
import {
  VOLUNTEER_ROLES,
  createVolunteerAdminTables,
  getVolunteerRole,
  grantVolunteerRole,
  hasPermission,
  listVolunteerRoleCandidates,
  permissionsForRole,
  revokeVolunteerRole,
  volunteerAdminAccess,
} from "./server/volunteerAdmin.mjs";
import {
  CHILD_CONSENT_AGE,
  ROLE_SAFEGUARDING_REQUIREMENTS,
  TRAINING_MODULES,
  createSafeguardingTables,
  recordIdentityVerification,
  recordVolunteerTraining,
  safeguardingStatus,
} from "./server/safeguarding.mjs";
import {
  APK_DOWNLOAD_PATH,
  APK_METADATA_PATH,
  APK_PUBLIC_URL,
  getApkMetadata,
  sendApkFile,
} from "./server/apkDownload.mjs";
import {
  createFeatureFlagTables,
  getFeatureFlags,
  isFeatureEnabled,
  isFeatureEnabledEffective,
  resolveFeatureFlags,
  resolverAdminMeta,
  warnIfProductionWithoutControl,
  listFeatureFlags,
  setFeatureFlag,
} from "./server/featureFlags.mjs";
import {
  LICENSE_PRODUCT_ID,
  createLicenseTables,
  getLicensePublicKeyJwk,
  issueLicense,
  listLicenses,
  revokeLicense,
  validateLicenseInput,
  verifyLicenseToken,
} from "./server/licenses.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), ".");

/** Načíst .env, když existuje (jednoduchý parser, žádná závislost). */
function loadEnv() {
  const envFile = join(root, ".env");
  if (!existsSync(envFile)) return;
  for (const line of readFileSync(envFile, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!(key in process.env)) process.env[key] = value;
  }
}
loadEnv();

/** Verze aplikace pro kontrolu aktualizací (GET /api/version, 1.15.5). */
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const APP_VERSION = pkg.version;
const APP_VERSION_CODE = Number(pkg.versionCode ?? 0);
// APK 1.20.3 beta je tenký obal nad stejnou aplikací; stará vadná
// 1.18.7 je stažená. Aktuální APK se servíruje z vlastního serveru
// na /download/bezpecne-se-samem.apk ze samostatného download
// adresáře mimo dist (APK_DOWNLOAD_DIR). Verze, versionCode,
// velikost i SHA-256 v /api/version a /download/metadata.json se
// generují z nasazeného souboru (server/apkDownload.mjs); bez
// souboru se APK poctivě nenabízí. Dřívější APK_URL se už nečte.
const APK_DOWNLOAD_DIR = process.env.APK_DOWNLOAD_DIR ?? join(root, "download");
// Changelog bez env: z version.json vedle backendu / o úroveň výš
// (kořenové version.json vydání), jinak z package.json. Env má přednost.
function loadChangelog() {
  if (process.env.APP_CHANGELOG) return process.env.APP_CHANGELOG;
  for (const cand of [join(root, "version.json"), join(root, "..", "version.json")]) {
    try {
      const v = JSON.parse(readFileSync(cand, "utf8"));
      if (v && v.version === pkg.version && typeof v.changelog === "string" && v.changelog) {
        return v.changelog;
      }
    } catch { /* další kandidát */ }
  }
  return typeof pkg.changelog === "string" ? pkg.changelog : "";
}
const APP_CHANGELOG = loadChangelog();

const PORT = Number(process.env.PORT ?? "3001");
const HOST = process.env.HOST ?? "127.0.0.1";
const DATA_DIR = process.env.DATA_DIR ?? join(root, "data");
const ADMIN_TOKEN = process.env.ADMIN_TOKEN ?? "";
/** První administrátoři podle e-mailu (RBAC, 1.18.15). */
const ADMIN_EMAILS = parseAdminEmails(process.env.ADMIN_EMAILS ?? "");
/**
 * Odesílání e-mailů přes SMTP (1.18.16): reset hesla + upozornění
 * adminovi na ticket/podnět. Bez SMTP_HOST + SMTP_FROM je tiše
 * vypnuté; částečná konfigurace taky (varování při startu, bez
 * hodnot). Selhání odeslání nikdy neshodí API request.
 */
const mailConfig = parseMailConfig(process.env, ADMIN_EMAILS);
const mailer = createMailer(mailConfig);
/** Klíč pro denní otisk IP (1.18.14); prázdný = měření unikátních připojení vypnuté. */
const VISITOR_HASH_SECRET = process.env.VISITOR_HASH_SECRET ?? "";
/** Serverová cesta AI (1.16.0): redirect pro SIWC a klíč pro šifrování ChatGPT tokenů. */
const CHATGPT_REDIRECT_URI =
  process.env.CHATGPT_REDIRECT_URI ?? "https://zachranar.tatovacesta.cz/api/oauth/chatgpt/callback";
const CHATGPT_TOKEN_KEY = process.env.CHATGPT_TOKEN_KEY ?? "";

mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(join(DATA_DIR, "maly-zachranar.db"));
db.exec("PRAGMA journal_mode = WAL");
db.exec(`
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    scenario_id TEXT,
    app_version TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    contact TEXT,
    publish_consent INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    decided_at TEXT
  );
  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    category TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_events_type ON events(type);
  CREATE INDEX IF NOT EXISTS idx_events_scenario ON events(scenario_id);
  CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback(status);
  CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
`);
// Migrace pro starší databáze (před 1.15.4 neměla feedback.decided_at).
try {
  db.exec("ALTER TABLE feedback ADD COLUMN decided_at TEXT");
} catch {
  // Sloupec už existuje — migrace proběhla dřív.
}

// Migrace 1.18.11: anonymní zdroj návštěvy (doména referreru + UTM).
// Jen souhrnné počty ve statistikách, žádná identifikace osoby.
for (const col of ["source_referrer", "utm_source", "utm_medium", "utm_campaign"]) {
  try {
    db.exec(`ALTER TABLE events ADD COLUMN ${col} TEXT`);
  } catch {
    // Sloupec už existuje — migrace proběhla dřív.
  }
}

// Tabulky pro účty rodičů, souhlas a ChatGPT (1.16.0).
createAuthTables(db);
ensureAdminRoles(db, ADMIN_EMAILS);
createChatgptTables(db);
createPasskeyTables(db);
createGoogleTables(db);
// Synchronizace + dva souhlasy (1.18.22): consent_records,
// sync_documents, consents.sync_storage, migrace server_storage
// souhlasu na server_ai. Idempotentní, viz server/sync.mjs.
createSyncTables(db);
// Plná synchronizace 1.20.0 (schéma 6): E2E trezor, GDPR audit,
// denní souhrny událostí, tickets.resolved_at. Idempotentní,
// viz server/vault.mjs.
createVaultTables(db);
createVolunteerTables(db);
createVolunteerAdminTables(db);
createSafeguardingTables(db);
createFeatureFlagTables(db);
// Bezplatné licence (1.19.0): licenses + license_keys, viz
// server/licenses.mjs.
createLicenseTables(db);
// Hlášení záznamů hovorů k vylepšení odpovědí (1.19.1): jen
// anonymizované záznamy odeslané rodičem za PINem s výslovným
// souhlasem, retence nejvýš 180 dnů, vidí jen administrátor.
db.exec(`
  CREATE TABLE IF NOT EXISTS call_log_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    app_version TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'cs',
    log_count INTEGER NOT NULL,
    logs_json TEXT NOT NULL,
    consent_at TEXT NOT NULL DEFAULT (datetime('now')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_call_log_reports_created ON call_log_reports(created_at);
`);

/**
 * Unikátní připojení za den (1.18.14) — denní HMAC otisk IP.
 * Tabulka otisků drží jen (den, visitor_hash); po uzavření dne a
 * nejpozději do 48 hodin se otisky agregují do denního souhrnu a
 * smažou. Dlouhodobě zůstane jen číslo za den.
 */
export function createVisitorTables(database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS visitor_day_hashes (
      day TEXT NOT NULL,
      visitor_hash TEXT NOT NULL,
      PRIMARY KEY (day, visitor_hash)
    );
    CREATE TABLE IF NOT EXISTS visitor_day_summaries (
      day TEXT PRIMARY KEY,
      unique_visitors INTEGER NOT NULL
    );
  `);
}
createVisitorTables(db);

/**
 * Verzování schématu (KOD-007, 1.18.21): PRAGMA user_version.
 * 0 = databáze před zavedením verzování (tabulky vznikají přes
 * CREATE TABLE IF NOT EXISTS + idempotentní ALTER výše).
 * 1 = admin_audit_log (BE-072).
 * 2 = synchronizace 1.18.22 (consent_records, sync_documents,
 * consents.sync_storage; migrace v createSyncTables).
 * 3 = vzdálené přepínače funkcí 1.19.0 (feature_flags).
 * 4 = bezplatné licence 1.19.0 (licenses, license_keys).
 * 5 = hlášení záznamů hovorů 1.19.1 (call_log_reports).
 * 6 = plná synchronizace 1.20.0 (vault_meta/vault_records/
 * vault_pairing, gdpr_audit, event_daily_summaries,
 * consents.vault_storage, consent_records.kind o vault_storage,
 * sync_documents o coloring/ui_state, tickets.resolved_at;
 * migrace v createSyncTables + createVaultTables, idempotentní
 * i opakovaně a na DB verze 5 s daty).
 * Další migrace: zvýšit
 * SCHEMA_VERSION a přidat krok podmíněný aktuální verzí;
 * nikdy nemazat data bez zálohy a schválení.
 */
export const SCHEMA_VERSION = 6;
db.exec(`
  CREATE TABLE IF NOT EXISTS admin_audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    target TEXT,
    detail TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON admin_audit_log(created_at);
`);
{
  const current = Number(db.prepare("PRAGMA user_version").get().user_version ?? 0);
  if (current < SCHEMA_VERSION) db.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);
}

/** Audit log admin akcí (BE-072): kdo (token/session+id), co, nad čím. Bez obsahu zpráv a bez tajemství. */
export function logAdminAction(database, actor, action, target = null, detail = null) {
  try {
    database
      .prepare("INSERT INTO admin_audit_log (actor, action, target, detail) VALUES (?, ?, ?, ?)")
      .run(String(actor), String(action), target === null ? null : String(target), detail === null ? null : String(detail).slice(0, 200));
  } catch {
    // Audit nesmí shodit samotnou admin akci (např. stará DB bez tabulky v testu).
  }
}
function adminActor(req) {
  return req.adminVia === "session" && req.user ? `session:user:${req.user.id}` : "token";
}

/** Kalendářní den v Europe/Prague jako YYYY-MM-DD. */
export function pragueDay(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Prague",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Den posunutý o delta dnů (aritmetika nad datem YYYY-MM-DD). */
export function shiftDay(day, delta) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10);
}

/**
 * Jednosměrný otisk IP pro daný den. Datum v otisku znamená, že
 * stejná IP má každý den jiný otisk a dny nejdou mezi sebou propojit.
 * IP se používá jen tady v paměti, nikam se nezapisuje.
 */
export function visitorHash(secret, day, ip) {
  const clean = String(ip).replace(/^::ffff:/, "");
  return createHmac("sha256", secret).update(`${day}|${clean}`).digest("hex");
}

/**
 * Retence otisků 48 hodin (1.18.14): dny starší než včerejšek se
 * agregují do denního souhrnu a otisky se smažou. Otisk vzniklý
 * těsně po půlnoci dne D se tak smaže při první návštěvě / souhrnu
 * dne D+2, tedy nejpozději ~48 hodin po vzniku. Vrací počet
 * agregovaných dnů a smazaných otisků.
 */
export function aggregateExpiredVisitorDays(database = db, now = new Date()) {
  const cutoff = shiftDay(pragueDay(now), -1); // agreguj dny < včerejšek
  const days = database
    .prepare("SELECT day, COUNT(*) AS n FROM visitor_day_hashes WHERE day < ? GROUP BY day")
    .all(cutoff);
  if (days.length === 0) return { days: 0, hashes: 0 };
  let hashes = 0;
  database.exec("BEGIN");
  try {
    for (const row of days) {
      database
        .prepare(
          `INSERT INTO visitor_day_summaries (day, unique_visitors) VALUES (?, ?)
           ON CONFLICT(day) DO UPDATE SET unique_visitors = MAX(unique_visitors, excluded.unique_visitors)`,
        )
        .run(row.day, row.n);
      hashes += row.n;
    }
    database.prepare("DELETE FROM visitor_day_hashes WHERE day < ?").run(cutoff);
    database.exec("COMMIT");
  } catch (err) {
    database.exec("ROLLBACK");
    throw err;
  }
  return { days: days.length, hashes };
}

/**
 * Započítá návštěvu do unikátních připojení dnešního dne.
 * Volá se jen pro návštěvu s příznakem souhlasu uniqueConsent
 * (1.18.21). Bez tajného klíče je měření vypnuté a nic se
 * neukládá (návštěva samotná se počítá dál v events). Opakovaná
 * návštěva ze stejné IP tentýž den počet nezvýší (INSERT OR
 * IGNORE nad primárním klíčem).
 */
export function recordUniqueVisit(database, ip, now = new Date(), secret = VISITOR_HASH_SECRET) {
  if (!secret || !ip) return false;
  aggregateExpiredVisitorDays(database, now);
  const day = pragueDay(now);
  database
    .prepare("INSERT OR IGNORE INTO visitor_day_hashes (day, visitor_hash) VALUES (?, ?)")
    .run(day, visitorHash(secret, day, ip));
  return true;
}

/**
 * Unikátní připojení: dnešek + řada posledních 7 dnů (včetně
 * dneška) ze souhrnů a dosud neagregovaných otisků. Bez tajného
 * klíče vrací null — měření je vypnuté, ne nula. Součet denních
 * čísel není týdenní unikátní číslo, proto řada po dnech.
 */
export function uniqueVisitorsSummary(database = db, now = new Date(), secret = VISITOR_HASH_SECRET) {
  aggregateExpiredVisitorDays(database, now);
  if (!secret) return null;
  const today = pragueDay(now);
  const countFor = (day) => {
    const summary = database
      .prepare("SELECT unique_visitors AS n FROM visitor_day_summaries WHERE day = ?")
      .get(day);
    if (summary) return summary.n;
    return database
      .prepare("SELECT COUNT(*) AS n FROM visitor_day_hashes WHERE day = ?")
      .get(day).n;
  };
  const last7Days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = shiftDay(today, -i);
    last7Days.push({ day, uniqueVisitors: countFor(day) });
  }
  return { uniqueToday: countFor(today), uniqueLast7Days: last7Days };
}

/**
 * Retence (1.15.4) — jak dlouho se co uchovává, pak se maže:
 * - schválený podnět: 365 dnů od odeslání,
 * - zamítnutý podnět: 30 dnů od odeslání,
 * - anonymní událost: řádek 90 dnů, pak denní souhrn (1.20.0),
 * - vyřízený ticket: 12 měsíců po vyřízení, pak celý pryč,
 * - GDPR audit práv: 3 roky,
 * - hlášení záznamů hovorů: 180 dnů od odeslání (P1-02).
 * Čekající podněty (pending) se automaticky nemažou — rozhoduje o nich
 * člověk. Kontakt se maže hned při vyřízení podnětu (viz approve/reject).
 */
export const RETENTION_DAYS = {
  feedbackApproved: 365,
  feedbackRejected: 30,
  // Řádky events se drží 90 dnů, pak se agregují do
  // event_daily_summaries a řádky se mažou (1.20.0).
  events: 90,
  callLogReports: 180,
  adminAuditLog: 730,
  // Audit práv subjektů (gdpr_audit): 3 roky (1.20.0).
  gdprAudit: 3 * 365,
};
/** Vyřízený ticket se maže celý 12 měsíců po vyřízení (1.20.0). */
export const TICKET_RESOLVED_RETENTION_MONTHS = 12;
/** Práh malých skupin ve veřejných statistikách (1.20.0). */
export const STATS_SMALL_CELL_K = 5;

/** Smaže prošlé záznamy podle retence; vrátí počty smazaných. */
export function purgeExpired(database = db, now = new Date()) {
  const iso = (daysAgo) =>
    new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");
  const approved = database
    .prepare("DELETE FROM feedback WHERE status = 'approved' AND created_at < ?")
    .run(iso(RETENTION_DAYS.feedbackApproved));
  const rejected = database
    .prepare("DELETE FROM feedback WHERE status = 'rejected' AND created_at < ?")
    .run(iso(RETENTION_DAYS.feedbackRejected));
  // Events (1.20.0): řádky starší 90 dnů se nejdřív agregují do
  // event_daily_summaries (den v UTC podle created_at, typ,
  // scénář, verze, zdroj) a pak se řádky smažou — v jedné
  // transakci, ať agregace bez výmazu ani výmaz bez agregace
  // nevzniknou. Bez tabulky souhrnů (izolovaný test) se staré
  // řádky jen smažou jako dřív.
  const eventsCutoff = iso(RETENTION_DAYS.events);
  let eventsDeleted = 0;
  const summariesExist = database
    .prepare("SELECT 1 AS x FROM sqlite_master WHERE type = 'table' AND name = 'event_daily_summaries'")
    .get();
  database.exec("BEGIN");
  try {
    if (summariesExist) {
      const eventCols = database.prepare("PRAGMA table_info(events)").all().map((c) => c.name);
      const srcRef = eventCols.includes("source_referrer") ? "COALESCE(source_referrer, '')" : "''";
      const utmSrc = eventCols.includes("utm_source") ? "COALESCE(utm_source, '')" : "''";
      database.exec(`
        INSERT INTO event_daily_summaries
          (day, type, scenario_id, app_version, source_referrer, utm_source, count)
        SELECT substr(created_at, 1, 10), type, COALESCE(scenario_id, ''),
               COALESCE(app_version, ''), ${srcRef}, ${utmSrc}, COUNT(*)
          FROM events WHERE created_at < '${eventsCutoff}'
         GROUP BY 1, 2, 3, 4, 5, 6
        ON CONFLICT(day, type, scenario_id, app_version, source_referrer, utm_source)
        DO UPDATE SET count = count + excluded.count`);
    }
    eventsDeleted = Number(
      database.prepare("DELETE FROM events WHERE created_at < ?").run(eventsCutoff).changes,
    );
    database.exec("COMMIT");
  } catch (err) {
    database.exec("ROLLBACK");
    throw err;
  }
  // BE-071 (1.18.21): expirované sessions/tokeny/challenges/states
  // se mažou taky — jinak v DB zůstávají navždy. Tabulka nemusí
  // v izolovaném testu existovat, proto kontrola sqlite_master.
  // chatgpt_tokens se NEMAŽOU: refresh token může být platný i po
  // expiraci access tokenu. oauth_states nemá expires_at — maže se
  // podle created_at staršího než 1 den (state žije minuty).
  const nowIso = now.toISOString().slice(0, 19).replace("T", " ");
  const expired = {};
  const tables = [
    ["sessions", "sessions", "expires_at <= ?"],
    ["resetTokens", "reset_tokens", "expires_at <= ?"],
    ["emailVerificationTokens", "email_verification_tokens", "expires_at <= ?"],
    ["passkeyChallenges", "passkey_challenges", "expires_at <= ?"],
    ["googleOauthStates", "google_oauth_states", "expires_at <= ?"],
    ["googleLoginCodes", "google_login_codes", "expires_at <= ?"],
  ];
  for (const [key, table, cond] of tables) {
    const exists = database
      .prepare("SELECT 1 AS x FROM sqlite_master WHERE type = 'table' AND name = ?")
      .get(table);
    expired[key] = exists
      ? Number(database.prepare(`DELETE FROM ${table} WHERE ${cond}`).run(nowIso).changes)
      : 0;
  }
  const oauthExists = database
    .prepare("SELECT 1 AS x FROM sqlite_master WHERE type = 'table' AND name = 'oauth_states'")
    .get();
  expired.oauthStates = oauthExists
    ? Number(
        database
          .prepare("DELETE FROM oauth_states WHERE created_at < ?")
          .run(iso(1)).changes,
      )
    : 0;
  // Audit log admin akcí: retence 730 dnů.
  const auditExists = database
    .prepare("SELECT 1 AS x FROM sqlite_master WHERE type = 'table' AND name = 'admin_audit_log'")
    .get();
  expired.adminAuditLog = auditExists
    ? Number(
        database
          .prepare("DELETE FROM admin_audit_log WHERE created_at < ?")
          .run(iso(RETENTION_DAYS.adminAuditLog)).changes,
      )
    : 0;
  // Tickety (1.20.0): vyřízený ticket se 12 měsíců po vyřízení
  // maže celý (text i jméno), ne jen e-mail při vyřízení.
  // resolved_at chybí u starých řádků před migrací — pak platí
  // created_at jako nejstarší možný čas vyřízení.
  const ticketCutoffDate = new Date(now);
  ticketCutoffDate.setUTCMonth(
    ticketCutoffDate.getUTCMonth() - TICKET_RESOLVED_RETENTION_MONTHS,
  );
  const ticketCutoff = ticketCutoffDate.toISOString().slice(0, 19).replace("T", " ");
  const ticketsExist = database
    .prepare("SELECT 1 AS x FROM sqlite_master WHERE type = 'table' AND name = 'tickets'")
    .get();
  let ticketsResolved = 0;
  if (ticketsExist) {
    const ticketCols = database.prepare("PRAGMA table_info(tickets)").all().map((c) => c.name);
    ticketsResolved = ticketCols.includes("resolved_at")
      ? Number(
          database
            .prepare(
              `DELETE FROM tickets WHERE status = 'resolved'
                AND COALESCE(resolved_at, created_at) < ?`,
            )
            .run(ticketCutoff).changes,
        )
      : Number(
          database
            .prepare("DELETE FROM tickets WHERE status = 'resolved' AND created_at < ?")
            .run(ticketCutoff).changes,
        );
  }
  // GDPR audit práv: retence 3 roky (1.20.0).
  const gdprExists = database
    .prepare("SELECT 1 AS x FROM sqlite_master WHERE type = 'table' AND name = 'gdpr_audit'")
    .get();
  expired.gdprAudit = gdprExists
    ? Number(
        database
          .prepare("DELETE FROM gdpr_audit WHERE created_at < ?")
          .run(new Date(now.getTime() - RETENTION_DAYS.gdprAudit * 86400000).toISOString())
          .changes,
      )
    : 0;
  // Párovací zprávy trezoru: expirované i převzaté se mažou
  // (payload se maže už při převzetí, řádek po expiraci).
  const pairingExists = database
    .prepare("SELECT 1 AS x FROM sqlite_master WHERE type = 'table' AND name = 'vault_pairing'")
    .get();
  expired.vaultPairing = pairingExists
    ? Number(
        database
          .prepare("DELETE FROM vault_pairing WHERE expires_at <= ?")
          .run(new Date(now).toISOString())
          .changes,
      )
    : 0;
  // P1-02: hlášení záznamů hovorů se mažou po 180 dnech tady,
  // ne jen při dalším POST — jinak by při žádném dalším odeslání
  // zůstala v DB navždy. Tabulka nemusí v izolovaném testu existovat.
  const callLogExists = database
    .prepare("SELECT 1 AS x FROM sqlite_master WHERE type = 'table' AND name = 'call_log_reports'")
    .get();
  const callLogReports = callLogExists
    ? Number(
        database
          .prepare("DELETE FROM call_log_reports WHERE created_at < ?")
          .run(iso(RETENTION_DAYS.callLogReports)).changes,
      )
    : 0;
  return {
    feedbackApproved: Number(approved.changes),
    feedbackRejected: Number(rejected.changes),
    // Počet řádků events agregovaných do denních souhrnů a
    // smazaných (1.20.0; dřív prostý výmaz po 730 dnech).
    events: eventsDeleted,
    eventsAggregated: eventsDeleted,
    ticketsResolved,
    callLogReports,
    ...expired,
  };
}

// Retence se vymáhá při každém startu serveru (1.15.4) a pak
// pravidelně každých 6 hodin (P1-02) — dlouho běžící server bez
// restartu ani POST záznamů nesmí držet prošlá data. Timer je
// unref, takže sám nedrží proces (testy) naživu.
export const PURGE_INTERVAL_MS = 6 * 60 * 60 * 1000;
purgeExpired();
const purgeTimer = setInterval(() => {
  try {
    purgeExpired();
  } catch {
    // Selhání jednoho běhu retence nesmí shodit server;
    // další běh za 6 hodin to zkusí znovu.
  }
}, PURGE_INTERVAL_MS);
purgeTimer.unref?.();

export const EVENT_TYPES = ["visit", "training_started", "training_completed", "apk_download"];
export const SCENARIO_IDS = [
  "pozar", "uraz", "bezvedomi", "ztraceny", "nehoda", "cizinec", "popalenina", "krvaceni", "plyn", "rodic-nedoma",
  "alergie", "bourka", "cizinec-odvoz", "dite-samo-doma", "dusi-se", "kousnuti", "otrava", "porezani", "sikana", "topi-se",
  "vloupani", "zachvat", "zlomenina",
];

function isValidEvent(body) {
  if (!body || typeof body !== "object") return "Tělo požadavku musí být JSON objekt.";
  if (typeof body.type !== "string" || !EVENT_TYPES.includes(body.type)) {
    return "Neplatný typ události.";
  }
  if (body.scenarioId !== undefined && body.scenarioId !== null) {
    if (typeof body.scenarioId !== "string" || body.scenarioId.length > 64) {
      return "Neplatné id scénáře.";
    }
    if (!SCENARIO_IDS.includes(body.scenarioId)) return "Neznámé id scénáře.";
  }
  if (typeof body.appVersion !== "string" || body.appVersion.length === 0 || body.appVersion.length > 32) {
    return "Neplatná verze aplikace.";
  }
  // Souhlas s unikátním připojením (1.18.21): příznak smí být jen
  // boolean a true jen u návštěvy. Bez něj se otisk IP nepočítá;
  // anonymní součet běží všem bez ohledu na příznak.
  if (body.uniqueConsent !== undefined && typeof body.uniqueConsent !== "boolean") {
    return "Neplatný souhlas s unikátním připojením.";
  }
  if (body.uniqueConsent === true && body.type !== "visit") {
    return "Souhlas s unikátním připojením patří jen k návštěvě.";
  }
  // Anonymní zdroj návštěvy (1.18.11): jen doména + UTM v bezpečném
  // tvaru. Cokoli jiného (cesta, parametry, identifikátory) odmítneme.
  if (body.source !== undefined && body.source !== null) {
    const src = body.source;
    if (typeof src !== "object") return "Neplatný zdroj návštěvy.";
    const domainOk =
      src.referrerDomain === "direct" ||
      (typeof src.referrerDomain === "string" &&
        src.referrerDomain.length <= 100 &&
        /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(src.referrerDomain));
    if (!domainOk) return "Neplatný zdroj návštěvy.";
    for (const key of ["utmSource", "utmMedium", "utmCampaign"]) {
      if (src[key] !== undefined && src[key] !== null) {
        if (typeof src[key] !== "string" || !/^[a-z0-9][a-z0-9._-]{0,63}$/.test(src[key])) {
          return "Neplatný zdroj návštěvy.";
        }
      }
    }
  }
  return null;
}

function isValidFeedback(body) {
  if (!body || typeof body !== "object") return "Tělo požadavku musí být JSON objekt.";
  if (typeof body.text !== "string" || body.text.trim().length < 10 || body.text.trim().length > 1000) {
    return "Text podnětu musí mít 10–1000 znaků.";
  }
  if (body.contact !== undefined && body.contact !== null && body.contact !== "") {
    if (typeof body.contact !== "string" || body.contact.length > 120) {
      return "Kontakt může mít nejvýš 120 znaků.";
    }
  }
  // Souhlas se zveřejněním je nepovinný (1.18.17, audit P1-5):
  // soukromý podnět bez souhlasu musí jít odeslat. Chybějící
  // hodnota znamená false, přítomná musí být boolean.
  if (body.publishConsent !== undefined && typeof body.publishConsent !== "boolean") {
    return "Souhlas se zveřejněním musí být true nebo false.";
  }
  return null;
}

/** Stavy ticketu (1.18.4): nový → vyřizuje se → vyřízeno. */
export const TICKET_STATUSES = ["new", "in_progress", "resolved"];
export const TICKET_CATEGORIES = ["bug", "question", "idea", "other"];

/**
 * Validace kontaktního ticketu (1.18.4): e-mail povinný (jinak nejde
 * odpovědět), kategorie z povolených, zpráva 10–1000 znaků,
 * jméno nepovinné, max. 100 znaků.
 */
function isValidTicket(body) {
  if (!body || typeof body !== "object") return "Tělo požadavku musí být JSON objekt.";
  if (body.name !== undefined && body.name !== null && body.name !== "") {
    if (typeof body.name !== "string" || body.name.length > 100) {
      return "Jméno může mít nejvýš 100 znaků.";
    }
  }
  if (typeof body.email !== "string" || !isValidEmail(body.email.trim())) {
    return "Neplatná e-mailová adresa.";
  }
  if (typeof body.category !== "string" || !TICKET_CATEGORIES.includes(body.category)) {
    return "Neplatná kategorie zprávy.";
  }
  if (typeof body.message !== "string" || body.message.trim().length < 10 || body.message.trim().length > 1000) {
    return "Zpráva musí mít 10–1000 znaků.";
  }
  return null;
}

/**
 * Jednoduchý rate limit v paměti: max. N zápisů za minutu z jedné IP.
 * `hits` je Map jen v paměti procesu — IP se nikam neukládá,
 * neloguje a po restartu je pryč. Je to jediné zpracování IP
 * u návštěv bez souhlasu s unikátním připojením (1.18.21).
 * Prošlé klíče se mažou a odmítnutý požadavek se do seznamu
 * nepřidává (server/rateLimit.mjs).
 */
const WRITE_LIMIT = 30;
const hits = new Map();
function makeRateLimit(limit, bucket) {
  return (req, res, next) => {
    const ip = req.ip ?? "unknown";
    if (!rateLimitHit(hits, bucket + ":" + ip, limit)) {
      return res.status(429).json({ ok: false, error: "Příliš mnoho požadavků, zkuste to za chvíli." });
    }
    next();
  };
}
function rateLimit(req, res, next) {
  const ip = req.ip ?? "unknown";
  if (!rateLimitHit(hits, ip, WRITE_LIMIT)) {
    return res.status(429).json({ ok: false, error: "Příliš mnoho požadavků, zkuste to za chvíli." });
  }
  next();
}

/** Rate limit serverové AI (1.16.0): max. 20 hovorů za minutu na uživatele. */
const AI_LIMIT = 20;
const aiHits = new Map();
function aiRateLimit(userId, res) {
  if (!rateLimitHit(aiHits, userId, AI_LIMIT)) {
    res.status(429).json({ ok: false, error: "Příliš mnoho dotazů na AI, zkuste to za chvíli." });
    return false;
  }
  return true;
}

/** Escapování textu do HTML (callback stránka, 1.16.0). */
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Uživatel podle hlavičky Authorization: Bearer <session token> (1.16.0). */
function authUser(req) {
  const header = req.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  return getSessionUser(db, token);
}

/**
 * Role podle ADMIN_EMAILS — jen pro OVĚŘENÝ e-mail (1.18.17).
 * Registrace e-mailem a heslem ověřená není, takže nový účet je
 * vždy user; admin z ADMIN_EMAILS vznikne až ověřením e-mailu
 * (odkazem nebo přes Google).
 */
function roleForEmail(email, emailVerified) {
  return emailVerified && ADMIN_EMAILS.includes(String(email).toLowerCase())
    ? "admin"
    : "user";
}

/**
 * Srovnání role účtu s ověřením e-mailu (1.18.17): ověřený účet
 * z ADMIN_EMAILS povýší, neověřený admin se bezpečnostně sníží
 * (i kdyby byl poslední — ochrana posledního admina platí jen
 * pro ruční snížení ověřeného admina). Volá se při přihlášení,
 * /me a v requireAdmin, takže stará session admina neudrží.
 */
function promoteIfAdminEmail(user) {
  if (!user) return user;
  if (user.emailVerified !== true) {
    if (user.role === "admin") {
      db.prepare("UPDATE users SET role = 'user' WHERE id = ?").run(user.id);
      user.role = "user";
    }
    return user;
  }
  if (roleForEmail(user.email, true) === "admin" && user.role !== "admin") {
    db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(user.id);
    user.role = "admin";
  }
  return user;
}

/** Jazyk e-mailu z požadavku klienta (1.18.21): jen "sk" znamená slovenštinu. */
function requestMailLanguage(req) {
  return req.body?.language === "sk" ? "sk" : "cs";
}

/** Odeslání ověřovacího e-mailu (fire-and-forget, token jen v e-mailu). */
function queueVerificationEmail(userId, email, language) {
  if (!mailer.enabled) return false;
  const token = createEmailVerificationToken(db, userId);
  void mailer.sendVerificationEmail(email, token, language);
  return true;
}

function requireAuth(req, res, next) {
  const user = authUser(req);
  if (!user) return res.status(401).json({ ok: false, error: "Nejste přihlášeni." });
  req.user = user;
  next();
}

/** Souhlas zákonného zástupce se serverovým hovorem/ukládáním (1.16.0). */
function hasServerConsent(userId) {
  const row = db.prepare("SELECT server_storage AS v FROM consents WHERE user_id = ?").get(userId);
  return row?.v === 1;
}

const AI_PROVIDERS = ["gemini", "groq", "cloudflare", "nvidia", "openrouter", "chatgpt"];

function isValidAiChat(body) {
  if (!body || typeof body !== "object") return "Tělo požadavku musí být JSON objekt.";
  if (typeof body.provider !== "string" || !AI_PROVIDERS.includes(body.provider)) {
    return "Neznámý poskytovatel AI.";
  }
  // P0 1.18.9: klientský systemPrompt se přijímá jen kvůli zpětné
  // kompatibilitě starých klientů a nikdy se nepoužije — server si
  // prompt staví sám z allowlistu personaId/line/language. Když je
  // přítomný, musí to být řetězec do 4000 znaků (limit těla).
  if (
    body.systemPrompt !== undefined &&
    (typeof body.systemPrompt !== "string" || body.systemPrompt.length > 4000)
  ) {
    return "Neplatný system prompt.";
  }
  if (!Array.isArray(body.history) || body.history.length > 30) {
    return "Neplatná historie hovoru.";
  }
  for (const m of body.history) {
    if (!m || typeof m !== "object" || (m.role !== "user" && m.role !== "model")) {
      return "Neplatná zpráva v historii.";
    }
    if (typeof m.text !== "string" || m.text.length > 1000) {
      return "Neplatná zpráva v historii.";
    }
  }
  // P1-03: volitelné ID scénářového kroku pro katalog schválených
  // odpovědí. Neznámé ID není chyba (vlastní scénář / starý
  // klient) — server pak validuje ekvivalentem volného hovoru;
  // tvar ale musí být bezpečný řetězec / malé celé číslo.
  for (const key of ["scenarioId", "stepId"]) {
    if (
      body[key] !== undefined &&
      (typeof body[key] !== "string" || body[key].length > 64 || !/^[a-z0-9-]+$/.test(body[key]))
    ) {
      return "Neplatné id scénáře nebo kroku.";
    }
  }
  if (
    body.optionIndex !== undefined &&
    (!Number.isInteger(body.optionIndex) || body.optionIndex < 0 || body.optionIndex > 10)
  ) {
    return "Neplatný index odpovědi.";
  }
  return null;
}

/**
 * Důvěryhodná proxy (1.15.4, nález P1): Caddy v Dockeru je jediná
 * proxy před backendem. Důvěřujeme jen jí — tj. jen když je přímý
 * protějšek spojení na loopbacku nebo v privátní síti (Docker bridge,
 * Tailscale, LAN). Cizí X-Forwarded-For z internetu se pak ignoruje
 * a rate limit neomezuje všechny uživatele najednou ani nejde obejít
 * podvrženou hlavičkou.
 */
function isTrustedProxy(ip) {
  if (!ip || typeof ip !== "string") return false;
  const clean = ip.replace(/^::ffff:/, "");
  if (clean === "127.0.0.1" || clean === "::1") return true;
  if (/^10\./.test(clean)) return true;
  if (/^192\.168\./.test(clean)) return true;
  const m172 = clean.match(/^172\.(\d+)\./);
  if (m172 && Number(m172[1]) >= 16 && Number(m172[1]) <= 31) return true;
  if (/^100\.(6[4-9]|[7-9]\d|1[0-1]\d|12[0-7])\./.test(clean)) return true; // CGNAT (Tailscale)
  return false;
}

/**
 * Prahování malých skupin (1.20.0, k=5): řádky, jejichž hlavní
 * počet je menší než k, se sloučí do jednoho řádku „ostatní“
 * (číselné sloupce se sečtou). Malá buňka by v kombinaci
 * s časem/zdrojem mohla nepřímo identifikovat návštěvníka.
 * Platí pro čerstvé events i denní souhrny — součty se dělají
 * před prahováním.
 */
export function applySmallCellThreshold(rows, labelKey, primaryKey, numericKeys, k = STATS_SMALL_CELL_K) {
  const kept = [];
  const other = { [labelKey]: "ostatní" };
  for (const key of numericKeys) other[key] = 0;
  let merged = 0;
  for (const row of rows) {
    if (Number(row[primaryKey] ?? 0) < k) {
      merged += 1;
      for (const key of numericKeys) other[key] += Number(row[key] ?? 0);
    } else {
      kept.push(row);
    }
  }
  if (merged > 0) kept.push(other);
  return kept;
}

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", isTrustedProxy);
  // SEC-062 (1.18.21): bezpečnostní hlavičky pro každou odpověď API
  // (vč. HTML stránky ChatGPT callbacku). API vrací jen JSON, takže
  // CSP může být nejpřísnější možná; aplikace sama má vlastní CSP
  // meta v index.html. Session zatím zůstává Bearer token
  // v localStorage klienta (viz BLOCKED poznámka u serverAi.ts) —
  // CSP + nosniff + zákaz rámování snižují dopad případného XSS.
  app.use((_req, res, next) => {
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  // Synchronizace (1.18.22) má větší limit těla (256kb) jen pro
  // /api/sync; parser musí běžet před globálním 16kb, jinak by
  // globální větší sync tělo odmítl dřív. Ostatní cesty 16kb.
  app.use("/api/sync", express.json({ limit: "256kb" }));
  // Trezor (1.20.0): záznam až ~512 kB ciphertextu = ~683 kB
  // base64 + metadata, proto 1mb jen pro /api/vault.
  app.use("/api/vault", express.json({ limit: "1mb" }));
  app.use("/api/call-log-reports", express.json({ limit: "512kb" }));
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));

  /**
   * Verze aktuálního vydání pro automatické aktualizace (1.15.5).
   * Android při startu porovná versionCode s nainstalovanou verzí
   * a při vyšší verzi nabídne stažení APK z apkUrl. Instalaci pak
   * musí uživatel potvrdit v systémovém instalátoru (sideload nejde
   * plně tiše) — klient to tak uvádí ve výzvě i v nápovědě.
   */
  app.get("/api/version", (_req, res) => {
    const apk = getApkMetadata(APK_DOWNLOAD_DIR);
    res.json({
      version: APP_VERSION,
      // versionCode patří APK: z nasazeného souboru, jinak
      // z package.json vydání (soubor pak ale nenabízíme).
      versionCode: apk?.versionCode ?? APP_VERSION_CODE,
      apkUrl: apk ? APK_PUBLIC_URL : null,
      apkSha256: apk?.sha256 ?? null,
      apkSizeBytes: apk?.sizeBytes ?? null,
      apkVersion: apk?.version ?? null,
      apk,
      changelog: APP_CHANGELOG,
    });
  });

  /**
   * Veřejné stažení aktuální APK z vlastního serveru (1.20.0):
   * soubor mimo dist v APK_DOWNLOAD_DIR, přesný název
   * bezpecne-se-samem.apk, MIME Android balíčku. Caddy routuje
   * /download/* na backend stejně jako /api/* (runbook).
   * Stažení se počítá jen jako anonymní součet (events
   * apk_download: typ + verze z metadat souboru; žádná IP, žádný
   * User-Agent, žádné ID zařízení se neukládá — IP vidí jen
   * rate limit v paměti procesu, jako u ostatních endpointů).
   * Počítá se plný GET bez Range; HEAD a pokračování stažení
   * (Range) součet nezvyšují, aby jedno stažení nebylo víckrát.
   */
  app.get(APK_METADATA_PATH, (_req, res) => {
    const apk = getApkMetadata(APK_DOWNLOAD_DIR);
    if (!apk) {
      return res.status(404).json({
        ok: false,
        available: false,
        error: "APK zatím není na serveru k dispozici.",
      });
    }
    return res.json({ ok: true, ...apk });
  });

  app.get(APK_DOWNLOAD_PATH, makeRateLimit(60, "apk-download"), (req, res) => {
    const apk = getApkMetadata(APK_DOWNLOAD_DIR);
    if (!apk) {
      return res.status(404).json({
        ok: false,
        available: false,
        error: "APK zatím není na serveru k dispozici.",
      });
    }
    if (req.method === "GET" && !req.get("range")) {
      try {
        db.prepare(
          "INSERT INTO events (type, scenario_id, app_version) VALUES ('apk_download', NULL, ?)",
        ).run(apk.version);
      } catch {
        // Počítání je vedlejší — stažení nesmí spadnout kvůli němu.
      }
    }
    return sendApkFile(req, res, APK_DOWNLOAD_DIR, apk);
  });

  /**
   * Vzdálené přepínače funkcí (1.19.0): veřejné čtení pro
   * aplikaci (žádná osobní data), změna jen admin + audit log.
   */
  app.get("/api/features", async (_req, res) => {
    // QA-001: backend Feature Resolver je autorita; odpověď nese
    // i režim a stáří poslední ověřené konfigurace Controlu.
    const { flags, resolver } = await resolveFeatureFlags(db);
    res.setHeader("Cache-Control", "no-store");
    res.json({ ok: true, flags, resolver, serverTime: new Date().toISOString() });
  });

  /**
   * Bezplatné licence (1.19.0): veřejný klíč pro offline ověření
   * tokenu v aplikaci a serverové ověření platnosti (zneplatnění,
   * expirace, grace). Ověření posílá jen token a volitelně
   * instanceId/verzi — žádná data dětí; instanceId ani verze se
   * neukládají. Odpověď nikdy nenese osobní údaje držitele.
   * Vydávání a zneplatnění je jen pro admina níže.
   */
  app.get("/api/licenses/public-key", (_req, res) => {
    try {
      res.json({ ok: true, publicKeyJwk: getLicensePublicKeyJwk(db), productId: LICENSE_PRODUCT_ID });
    } catch {
      res.status(500).json({ ok: false, error: "Licence nejsou na serveru správně nastavené." });
    }
  });

  app.post("/api/licenses/verify", makeRateLimit(30, "license-verify"), (req, res) => {
    if (typeof req.body?.token !== "string" || req.body.token.trim() === "") {
      return res.status(400).json({ ok: false, error: "Chybí licenční token." });
    }
    // Platforma klienta (1.20.0): APK posílá "android", web/PWA
    // "web" (stejný allowlist jako Synthesis Control). Jen se
    // ověří a potvrdí v odpovědi — nikam se neukládá (žádné nové
    // sledování instalací; platformu per instalace drží Control).
    // Chybějící platforma (starší klient) projde beze změny.
    const platform = req.body?.platform;
    if (
      platform !== undefined &&
      !["web", "android", "ios", "desktop", "unknown"].includes(platform)
    ) {
      return res.status(400).json({ ok: false, error: "invalid_platform" });
    }
    try {
      const result = verifyLicenseToken(db, req.body.token.trim());
      res.json({ ok: true, ...result, ...(platform !== undefined ? { platform } : {}) });
    } catch {
      res.status(500).json({ ok: false, error: "Licence nejsou na serveru správně nastavené." });
    }
  });

  app.post("/api/stats/event", rateLimit, (req, res) => {
    const error = isValidEvent(req.body);
    if (error) return res.status(400).json({ ok: false, error });
    const src = req.body.type === "visit" ? req.body.source ?? null : null;
    db.prepare(
      "INSERT INTO events (type, scenario_id, app_version, source_referrer, utm_source, utm_medium, utm_campaign) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ).run(
      req.body.type,
      req.body.scenarioId ?? null,
      req.body.appVersion,
      src?.referrerDomain ?? null,
      src?.utmSource ?? null,
      src?.utmMedium ?? null,
      src?.utmCampaign ?? null,
    );
    if (req.body.type === "visit" && req.body.uniqueConsent === true) {
      // Unikátní připojení (1.18.14, souhlas 1.18.21): otisk IP se
      // počítá jen s explicitním příznakem souhlasu v události.
      // Bez příznaku se IP pro statistiky vůbec nezpracuje (jediné
      // použití IP bez souhlasu je rate limit v paměti, viz
      // rateLimit — Map v procesu, nic se neukládá). IP se nikam
      // nezapisuje. Selhání měření nesmí shodit samotnou návštěvu.
      try {
        recordUniqueVisit(db, req.ip);
      } catch {
        // Měření je vedlejší — návštěva už je uložená.
      }
    }
    res.status(202).json({ ok: true });
  });

  app.get("/api/stats/summary", (_req, res) => {
    // Součty z čerstvých řádků events i denních souhrnů
    // (1.20.0); rozpad podle scénáře/zdroje se prahuje k=5.
    const counts = db
      .prepare(
        `SELECT type, SUM(n) AS n FROM (
           SELECT type, COUNT(*) AS n FROM events GROUP BY type
           UNION ALL
           SELECT type, SUM(count) AS n FROM event_daily_summaries GROUP BY type
         ) GROUP BY type`,
      )
      .all();
    const byType = Object.fromEntries(counts.map((r) => [r.type, Number(r.n)]));
    const byScenarioRaw = db
      .prepare(
        `SELECT scenarioId, SUM(started) AS started, SUM(completed) AS completed FROM (
           SELECT scenario_id AS scenarioId,
                  SUM(CASE WHEN type = 'training_started' THEN 1 ELSE 0 END) AS started,
                  SUM(CASE WHEN type = 'training_completed' THEN 1 ELSE 0 END) AS completed
             FROM events WHERE scenario_id IS NOT NULL GROUP BY scenario_id
           UNION ALL
           SELECT scenario_id AS scenarioId,
                  SUM(CASE WHEN type = 'training_started' THEN count ELSE 0 END) AS started,
                  SUM(CASE WHEN type = 'training_completed' THEN count ELSE 0 END) AS completed
             FROM event_daily_summaries WHERE scenario_id <> '' GROUP BY scenario_id
         ) GROUP BY scenarioId`,
      )
      .all()
      .map((r) => ({
        scenarioId: r.scenarioId,
        started: Number(r.started),
        completed: Number(r.completed),
      }));
    const byScenario = applySmallCellThreshold(
      byScenarioRaw, "scenarioId", "started", ["started", "completed"],
    );
    const bySourceRaw = db
      .prepare(
        `SELECT source, SUM(visits) AS visits FROM (
           SELECT COALESCE(utm_source, source_referrer) AS source, COUNT(*) AS visits
             FROM events
            WHERE type = 'visit' AND COALESCE(utm_source, source_referrer) IS NOT NULL
            GROUP BY source
           UNION ALL
           SELECT CASE WHEN utm_source <> '' THEN utm_source ELSE source_referrer END AS source,
                  SUM(count) AS visits
             FROM event_daily_summaries
            WHERE type = 'visit' AND (utm_source <> '' OR source_referrer <> '')
            GROUP BY source
         ) GROUP BY source ORDER BY visits DESC, source ASC LIMIT 50`,
      )
      .all()
      .map((r) => ({ source: r.source, visits: Number(r.visits) }));
    const bySource = applySmallCellThreshold(bySourceRaw, "source", "visits", ["visits"]);
    const updated = db.prepare("SELECT MAX(created_at) AS m FROM events").get();
    // Unikátní připojení (1.18.14): null = měření na serveru vypnuté
    // (chybí VISITOR_HASH_SECRET), ne nula návštěvníků.
    let unique = null;
    try {
      unique = uniqueVisitorsSummary(db);
    } catch {
      unique = null;
    }
    res.json({
      visits: byType.visit ?? 0,
      trainingsStarted: byType.training_started ?? 0,
      trainingsCompleted: byType.training_completed ?? 0,
      apkDownloads: byType.apk_download ?? 0,
      byScenario,
      bySource,
      uniqueToday: unique?.uniqueToday ?? null,
      uniqueLast7Days: unique?.uniqueLast7Days ?? null,
      updatedAt: updated?.m ?? null,
    });
  });

  app.post("/api/feedback", rateLimit, async (req, res) => {
    if (!(await isFeatureEnabledEffective(db, "feedback"))) {
      return res.status(403).json({ ok: false, code: "feature_disabled", error: "Podněty jsou dočasně vypnuté." });
    }
    const error = isValidFeedback(req.body);
    if (error) return res.status(400).json({ ok: false, error });
    const contact = typeof req.body.contact === "string" && req.body.contact.trim() !== ""
      ? req.body.contact.trim()
      : null;
    const publishConsent = req.body.publishConsent === true;
    const result = db
      .prepare("INSERT INTO feedback (text, contact, publish_consent) VALUES (?, ?, ?)")
      .run(req.body.text.trim(), contact, publishConsent ? 1 : 0);
    const id = Number(result.lastInsertRowid);
    // Upozornění adminovi (1.18.16) — fire-and-forget, selhání
    // odeslání nesmí ovlivnit uložení ani odpověď.
    void mailer.notifyFeedback({
      id,
      text: req.body.text.trim(),
      hasContact: !!contact,
      publishConsent,
    });
    res.status(201).json({ ok: true, id, publishConsent });
  });

  /**
   * Veřejný výpis: jen schválené podněty SE souhlasem se
   * zveřejněním (1.18.17), bez kontaktu. Soukromý podnět se
   * veřejně neukáže nikdy, ani po schválení.
   */
  app.get("/api/feedback", (_req, res) => {
    const rows = db
      .prepare(
        "SELECT id, text, created_at AS createdAt FROM feedback WHERE status = 'approved' AND publish_consent = 1 ORDER BY id DESC LIMIT 100",
      )
      .all();
    res.json({ feedback: rows });
  });

  /**
   * Admin přístup (RBAC, 1.18.15): buď hlavička x-admin-token
   * (ADMIN_TOKEN, jako dřív), nebo přihlášený účet s rolí admin.
   * Běžný přihlášený uživatel dostane 403, nepřihlášený 401.
   */
  function requireAdmin(req, res, next) {
    if (ADMIN_TOKEN && req.get("x-admin-token") === ADMIN_TOKEN) {
      req.adminVia = "token";
      return next();
    }
    const user = promoteIfAdminEmail(authUser(req));
    if (user?.role === "admin" && user.emailVerified === true) {
      req.user = user;
      req.adminVia = "session";
      return next();
    }
    if (user) return res.status(403).json({ ok: false, error: "Tato akce je jen pro administrátory." });
    if (!ADMIN_TOKEN && ADMIN_EMAILS.length === 0) {
      return res.status(503).json({ ok: false, error: "Správa podnětů není na serveru zapnutá." });
    }
    return res.status(401).json({ ok: false, error: "Neplatný token." });
  }


  /**
   * Odeslání záznamů hovorů k vylepšení odpovědí (1.19.1).
   * Jen s výslovným souhlasem rodiče (consent === true) z aplikace
   * za PINem. Server anonymizaci zopakuje silnou redakcí
   * (P1-01, redactForServer): profilová pole zahodí, časy zkrátí
   * na den, v textech i názvu scénáře skryje adresu, PSČ, školu,
   * datum, jméno a mezinárodní telefony a vlastní scénář uloží
   * bez názvu i bez ID (jen vestavěný drží veřejné ID katalogu).
   * Retence nejvýš 180 dnů (purgeExpired + interval, P1-02),
   * výpis jen administrátorovi.
   */
  app.post("/api/call-log-reports", rateLimit, (req, res) => {
    const body = req.body ?? {};
    if (body.consent !== true) {
      return res.status(400).json({ ok: false, error: "Chybí výslovný souhlas rodiče s odesláním záznamů." });
    }
    if (!Array.isArray(body.logs) || body.logs.length === 0 || body.logs.length > 30) {
      return res.status(400).json({ ok: false, error: "Záznamy musí být seznam 1 až 30 hovorů." });
    }
    const cleanText = (t) => redactForServer(String(t ?? "").slice(0, 2000));
    let totalEntries = 0;
    const logs = [];
    for (const log of body.logs) {
      if (!log || typeof log !== "object" || !Array.isArray(log.entries)) {
        return res.status(400).json({ ok: false, error: "Neplatný tvar záznamu hovoru." });
      }
      totalEntries += log.entries.length;
      if (totalEntries > 2000) {
        return res.status(400).json({ ok: false, error: "Záznamy jsou moc velké." });
      }
      const builtinScenario =
        log.kind !== "free" &&
        typeof log.scenarioId === "string" &&
        SCENARIO_IDS.includes(log.scenarioId);
      logs.push({
        kind: log.kind === "free" ? "free" : "scenario",
        // Vlastní scénář bez ID i bez názvu (P1-01).
        scenarioId: builtinScenario ? log.scenarioId : undefined,
        scenarioTitle:
          builtinScenario && typeof log.scenarioTitle === "string"
            ? cleanText(log.scenarioTitle).slice(0, 120)
            : undefined,
        line: ["112", "150", "155", "158"].includes(String(log.line)) ? String(log.line) : "112",
        personaName: cleanText(log.personaName).slice(0, 60),
        day: /^\d{4}-\d{2}-\d{2}/.test(String(log.day ?? log.startedAt ?? "")) ? String(log.day ?? log.startedAt).slice(0, 10) : null,
        provider: typeof log.provider === "string" ? cleanText(log.provider).slice(0, 40) : undefined,
        model: typeof log.model === "string" ? cleanText(log.model).slice(0, 80) : undefined,
        route: ["server", "direct", "prepared"].includes(log.route) ? log.route : undefined,
        entries: log.entries.slice(0, 200).map((e) => ({
          role: e?.role === "child" ? "child" : "dispatcher",
          text: cleanText(e?.text),
          source: ["ai", "fallback", "prepared", "rescue"].includes(e?.source) ? e.source : undefined,
        })),
      });
    }
    purgeExpired();
    const result = db.prepare(
      "INSERT INTO call_log_reports (app_version, language, log_count, logs_json) VALUES (?, ?, ?, ?)",
    ).run(
      String(body.appVersion ?? "").slice(0, 20) || "neznámá",
      body.language === "sk" ? "sk" : "cs",
      logs.length,
      JSON.stringify(logs),
    );
    res.status(201).json({ ok: true, id: Number(result.lastInsertRowid), logCount: logs.length });
  });

  app.get("/api/admin/call-log-reports", requireAdmin, (_req, res) => {
    const rows = db.prepare(
      "SELECT id, app_version AS appVersion, language, log_count AS logCount, created_at AS createdAt FROM call_log_reports ORDER BY id DESC LIMIT 100",
    ).all();
    res.json({ ok: true, reports: rows });
  });

  app.get("/api/admin/call-log-reports/:id", requireAdmin, (req, res) => {
    const row = db.prepare(
      "SELECT id, app_version AS appVersion, language, log_count AS logCount, logs_json AS logsJson, created_at AS createdAt FROM call_log_reports WHERE id = ?",
    ).get(Number(req.params.id));
    if (!row) return res.status(404).json({ ok: false, error: "Hlášení nenalezeno." });
    res.json({ ok: true, report: { ...row, logs: JSON.parse(row.logsJson), logsJson: undefined } });
  });

  app.delete("/api/admin/call-log-reports/:id", requireAdmin, (req, res) => {
    const result = db.prepare("DELETE FROM call_log_reports WHERE id = ?").run(Number(req.params.id));
    if (result.changes === 0) return res.status(404).json({ ok: false, error: "Hlášení nenalezeno." });
    logAdminAction(db, req.adminVia ?? "admin", "call_log_report_delete", String(req.params.id));
    res.json({ ok: true });
  });

  /** Seznam účtů a rolí — jen admin (RBAC, 1.18.15). */
  app.get("/api/admin/users", requireAdmin, (_req, res) => {
    const rows = db
      .prepare(
        "SELECT id, email, role, email_verified_at AS emailVerifiedAt, created_at AS createdAt FROM users ORDER BY id ASC",
      )
      .all()
      .map((r) => ({
        id: r.id,
        email: r.email,
        role: normalizeRole(r.role),
        emailVerified: r.emailVerifiedAt !== null,
        createdAt: r.createdAt,
      }));
    res.json({ ok: true, users: rows });
  });

  /**
   * Změna role účtu — jen admin (RBAC, 1.18.15). Posledního admina
   * nejde snížit, aby správa nezůstala bez administrátora; přes
   * ADMIN_TOKEN to jde vždy jako nouzová cesta, když admin existuje.
   */
  app.post("/api/admin/users/:id/role", requireAdmin, (req, res) => {
    const role = req.body?.role;
    if (role !== "user" && role !== "admin") {
      return res.status(400).json({ ok: false, error: "Role musí být user nebo admin." });
    }
    const target = db
      .prepare("SELECT id, email, role, email_verified_at AS emailVerifiedAt FROM users WHERE id = ?")
      .get(req.params.id);
    if (!target) return res.status(404).json({ ok: false, error: "Účet nenalezen." });
    const targetVerified = target.emailVerifiedAt !== null;
    // Adminem smí být jen ověřený účet (1.18.17) — ani ručním
    // povýšením jiným adminem.
    if (role === "admin" && !targetVerified) {
      return res.status(409).json({
        ok: false,
        code: "email_not_verified",
        error: "Administrátorem může být jen účet s ověřeným e-mailem.",
      });
    }
    if (role === "user" && normalizeRole(target.role) === "admin" && targetVerified) {
      // Ochrana posledního admina počítá jen ověřené adminy;
      // snížení neověřeného admina (bezpečnostní) nikdy neblokuje.
      const admins = db
        .prepare(
          "SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND email_verified_at IS NOT NULL",
        )
        .get().n;
      if (admins <= 1) {
        return res.status(409).json({ ok: false, error: "Posledního administrátora nejde snížit." });
      }
    }
    db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, target.id);
    logAdminAction(db, adminActor(req), "user.role", `user:${target.id}`, role);
    res.json({
      ok: true,
      user: { id: target.id, email: target.email, role, emailVerified: targetVerified },
    });
  });

  /** Přepínače funkcí pro administraci — jen admin (1.19.0).
   * QA-001/002: vedle místního stavu i účinný stav z resolveru
   * (vč. Controlu) a detail resolveru, aby administrace nikdy
   * neukazovala zapnuto proti účinnému API. */
  app.get("/api/admin/features", requireAdmin, async (_req, res) => {
    const audit = db.prepare(
      "SELECT id, actor, action, target, detail, created_at AS createdAt FROM admin_audit_log WHERE action = 'feature.set' ORDER BY id DESC LIMIT 50",
    ).all();
    const { flags, resolver } = await resolveFeatureFlags(db);
    res.setHeader("Cache-Control", "no-store");
    res.json({
      ok: true,
      features: listFeatureFlags(db),
      effective: flags,
      resolver: { ...resolver, ...resolverAdminMeta() },
      audit,
      serverTime: new Date().toISOString(),
    });
  });

  app.post("/api/admin/features/:key", requireAdmin, async (req, res) => {
    if (typeof req.body?.enabled !== "boolean") {
      return res.status(400).json({ ok: false, error: "enabled musí být true nebo false." });
    }
    if (req.body.expectedEnabled !== undefined && typeof req.body.expectedEnabled !== "boolean") {
      return res.status(400).json({ ok: false, error: "expectedEnabled musí být true nebo false." });
    }
    const before = isFeatureEnabled(db, req.params.key);
    const updated = setFeatureFlag(
      db, req.params.key, req.body.enabled, adminActor(req),
      req.body.confirm === true, req.body.expectedEnabled,
    );
    if (!updated) return res.status(404).json({ ok: false, error: "Neznámá funkce." });
    if (updated.conflict) {
      // Souběžný admin: vracíme potvrzený stav, klient se srovná.
      return res.status(409).json({
        ok: false, code: "feature_conflict",
        error: "Stav mezitím změnil jiný administrátor. Zobrazen je potvrzený stav ze serveru.",
        feature: listFeatureFlags(db).find((f) => f.key === updated.key),
      });
    }
    if (updated.confirmationRequired) {
      return res.status(409).json({ ok: false, code: "confirmation_required", error: "Citlivá funkce vyžaduje výslovné potvrzení změny." });
    }
    logAdminAction(
      db, adminActor(req), "feature.set", `feature:${updated.key}`,
      `${before ? "on" : "off"}->${updated.enabled ? "on" : "off"}`,
    );
    const { flags, resolver } = await resolveFeatureFlags(db);
    res.json({
      ok: true, feature: updated, flags: getFeatureFlags(db),
      effective: flags, resolver, serverTime: new Date().toISOString(),
    });
  });

  /**
   * Bezplatné licence pro administraci — jen admin (1.19.0).
   * Vydání i zneplatnění se zapisuje do audit logu (bez jména a
   * e-mailu držitele v auditu). Token se vrací jen při vydání;
   * seznam tokeny neobsahuje, ztracený token znamená vydat nový.
   */
  app.get("/api/admin/licenses", requireAdmin, (_req, res) => {
    const audit = db.prepare(
      "SELECT id, actor, action, target, detail, created_at AS createdAt FROM admin_audit_log WHERE action LIKE 'license.%' ORDER BY id DESC LIMIT 50",
    ).all();
    res.json({ ok: true, licenses: listLicenses(db), audit });
  });

  app.post("/api/admin/licenses", requireAdmin, (req, res) => {
    const input = validateLicenseInput(req.body);
    if (input.error) return res.status(400).json({ ok: false, error: input.error });
    try {
      const { license, token } = issueLicense(db, input, adminActor(req));
      logAdminAction(
        db,
        adminActor(req),
        "license.issue",
        `license:${license.licenseId}`,
        license.kind ? `${license.edition}/${license.kind}` : license.edition,
      );
      res.status(201).json({ ok: true, license, token });
    } catch {
      res.status(500).json({ ok: false, error: "Licence nejsou na serveru správně nastavené." });
    }
  });

  app.post("/api/admin/licenses/:id/revoke", requireAdmin, (req, res) => {
    const result = revokeLicense(db, req.params.id);
    if (!result) return res.status(404).json({ ok: false, error: "Licence nenalezena." });
    if (!result.alreadyRevoked) {
      logAdminAction(db, adminActor(req), "license.revoke", `license:${result.license.licenseId}`);
    }
    res.json({ ok: true, license: result.license });
  });

  app.post("/api/feedback/:id/approve", requireAdmin, (req, res) => {
    const result = db
      .prepare(
        "UPDATE feedback SET status = 'approved', decided_at = datetime('now'), contact = NULL WHERE id = ? AND status = 'pending'",
      )
      .run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ ok: false, error: "Podnět nenalezen nebo už vyřízený." });
    logAdminAction(db, adminActor(req), "feedback.approve", `feedback:${req.params.id}`);
    res.json({ ok: true });
  });

  app.post("/api/feedback/:id/reject", requireAdmin, (req, res) => {
    const result = db
      .prepare(
        "UPDATE feedback SET status = 'rejected', decided_at = datetime('now'), contact = NULL WHERE id = ? AND status = 'pending'",
      )
      .run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ ok: false, error: "Podnět nenalezen nebo už vyřízený." });
    logAdminAction(db, adminActor(req), "feedback.reject", `feedback:${req.params.id}`);
    res.json({ ok: true });
  });

  /**
   * Smazání podnětu (1.15.4, retence) — jen pro Jiřího. Maže celý
   * záznam včetně kontaktu, bez ohledu na stav. Slouží i k výmazu
   * na žádost (právo na výmaz, GDPR čl. 17) a k odvolání souhlasu.
   */
  app.delete("/api/feedback/:id", requireAdmin, (req, res) => {
    const result = db.prepare("DELETE FROM feedback WHERE id = ?").run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ ok: false, error: "Podnět nenalezen." });
    logAdminAction(db, adminActor(req), "feedback.delete", `feedback:${req.params.id}`);
    res.json({ ok: true });
  });

  /** Ruční spuštění retence (1.15.4) — smaže prošlé záznamy, vrátí počty. */
  app.post("/api/admin/purge", requireAdmin, (req, res) => {
    const purged = purgeExpired();
    logAdminAction(db, adminActor(req), "admin.purge", null, JSON.stringify(purged));
    res.json({ ok: true, purged });
  });

  /** Čekající podněty — jen pro Jiřího (moderace z Termuxu). */
  app.get("/api/feedback/pending", requireAdmin, (_req, res) => {
    const rows = db
      .prepare(
        "SELECT id, text, contact, publish_consent AS publishConsent, created_at AS createdAt FROM feedback WHERE status = 'pending' ORDER BY id ASC",
      )
      .all()
      .map((r) => ({ ...r, publishConsent: r.publishConsent === 1 }));
    res.json({ feedback: rows });
  });

  // ── Kontaktní tickety (1.18.4) ──────────────────────────────────
  // Soukromá pošta od rodičů (chyba / dotaz / nápad): na rozdíl od
  // podnětů se nikdy nezveřejňuje. E-mail je povinný (jinak nejde
  // odpovědět) a po vyřízení ticketu se z databáze smaže, text
  // zůstává pro evidenci. Nový ticket pošle upozornění adminovi
  // e-mailem, když je nastavené SMTP (1.18.16).

  /** Veřejné odeslání ticketu — stejný rate limit jako podněty (30/min z IP). */
  app.post("/api/tickets", rateLimit, (req, res) => {
    const error = isValidTicket(req.body);
    if (error) return res.status(400).json({ ok: false, error });
    const name =
      typeof req.body.name === "string" && req.body.name.trim() !== ""
        ? req.body.name.trim()
        : null;
    const result = db
      .prepare("INSERT INTO tickets (name, email, category, message) VALUES (?, ?, ?, ?)")
      .run(name, req.body.email.trim(), req.body.category, req.body.message.trim());
    const id = Number(result.lastInsertRowid);
    // Upozornění adminovi (1.18.16) — fire-and-forget s Reply-To
    // na odesílatele; selhání nesmí ovlivnit uložení ani odpověď.
    void mailer.notifyTicket({
      id,
      name,
      email: req.body.email.trim(),
      category: req.body.category,
      message: req.body.message.trim(),
    });
    res.status(201).json({ ok: true, id });
  });

  /** Všechny tickety — jen pro Jiřího (e-mail je vidět jen adminovi, nikdy veřejně). */
  app.get("/api/tickets", requireAdmin, (_req, res) => {
    const rows = db
      .prepare(
        "SELECT id, name, email, category, message, status, created_at AS createdAt FROM tickets ORDER BY id DESC",
      )
      .all();
    res.json({ tickets: rows });
  });

  /** Čekající tickety (nové + vyřizující se) — jen pro Jiřího. */
  app.get("/api/tickets/pending", requireAdmin, (_req, res) => {
    const rows = db
      .prepare(
        "SELECT id, name, email, category, message, status, created_at AS createdAt FROM tickets WHERE status IN ('new', 'in_progress') ORDER BY id ASC",
      )
      .all();
    res.json({ tickets: rows });
  });

  /**
   * Změna stavu ticketu — jen pro Jiřího. Při přechodu na „vyřízeno"
   * se e-mail z databáze smaže (podmínky užití, bod 9.4), text
   * ticketu zůstává pro evidenci.
   */
  app.post("/api/tickets/:id/status", requireAdmin, (req, res) => {
    const status = req.body?.status;
    if (typeof status !== "string" || !TICKET_STATUSES.includes(status)) {
      return res.status(400).json({ ok: false, error: "Neplatný stav ticketu." });
    }
    const result =
      status === "resolved"
        ? db
            .prepare(
              "UPDATE tickets SET status = 'resolved', email = NULL, resolved_at = datetime('now') WHERE id = ?",
            )
            .run(req.params.id)
        : db
            .prepare("UPDATE tickets SET status = ?, resolved_at = NULL WHERE id = ?")
            .run(status, req.params.id);
    if (result.changes === 0) return res.status(404).json({ ok: false, error: "Ticket nenalezen." });
    logAdminAction(db, adminActor(req), "ticket.status", `ticket:${req.params.id}`, status);
    res.json({ ok: true });
  });

  /** Smazání ticketu — jen pro Jiřího (výmaž na žádost, GDPR čl. 17). */
  app.delete("/api/tickets/:id", requireAdmin, (req, res) => {
    const result = db.prepare("DELETE FROM tickets WHERE id = ?").run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ ok: false, error: "Ticket nenalezen." });
    logAdminAction(db, adminActor(req), "ticket.delete", `ticket:${req.params.id}`);
    res.json({ ok: true });
  });

  // ── Účty rodičů a souhlas (1.16.0) ──────────────────────────────

  /**
   * Registrace rodiče: e-mail + heslo (min. 8 znaků). Heslo jen
   * jako scrypt hash. Účet vzniká NEOVĚŘENÝ (1.18.17): role je
   * vždy user (i pro e-mail z ADMIN_EMAILS) a na adresu jde
   * ověřovací odkaz platný 24 hodin. Session neověřeného účtu
   * je omezená — admin endpointy vrací 403 a passkey přidat
   * nejde, dokud e-mail není ověřený. Bez SMTP se žádný odkaz
   * neposílá a odpověď to poctivě řekne; účet plně aktivní
   * nevznikne ani tehdy.
   */
  app.post("/api/auth/register", makeRateLimit(10, "auth"), async (req, res) => {
    if (!(await isFeatureEnabledEffective(db, "registration"))) {
      return res.status(403).json({ ok: false, code: "feature_disabled", error: "Registrace nových účtů je dočasně vypnutá." });
    }
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!isValidEmail(email)) return res.status(400).json({ ok: false, error: "Neplatná e-mailová adresa." });
    if (password.length < 8) return res.status(400).json({ ok: false, error: "Heslo musí mít aspoň 8 znaků." });
    // UCET-027: bez výslovného souhlasu s aktuálními podmínkami
    // účet nevznikne — vynuceno i na API, ne jen checkboxem v UI.
    if (req.body?.termsAccepted !== true || req.body?.termsVersion !== TERMS_VERSION) {
      return res.status(400).json({
        ok: false,
        code: "terms_not_accepted",
        error: "Účet jde založit, jen když souhlasíte s podmínkami užití. Zaškrtněte prosím souhlas v registraci.",
      });
    }
    // Prohlášení zákonného zástupce: účet zakládá dospělý rodič;
    // souhlasy za dítě mladší 15 let (ČR) / 16 let (SR) uděluje
    // zákonný zástupce (čl. 8 GDPR). Výslovné odmítnutí = bez účtu;
    // starší klient bez pole účet založí, ale souhlas se serverovým
    // zpracováním údajů dítěte bez prohlášení udělit nejde (níže).
    if (req.body?.parentGuardianDeclaration === false) {
      return res.status(400).json({
        ok: false,
        code: "parental_declaration_required",
        error: "Účet zakládá jen dospělý rodič nebo zákonný zástupce.",
      });
    }
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) return res.status(409).json({ ok: false, error: "Účet s tímto e-mailem už existuje." });
    const result = db
      .prepare(
        `INSERT INTO users (email, password_hash, role, terms_accepted_at, terms_version, parent_guardian_declared_at)
         VALUES (?, ?, 'user', datetime('now'), ?, ?)`,
      )
      .run(email, hashPassword(password), TERMS_VERSION,
        req.body?.parentGuardianDeclaration === true ? new Date().toISOString() : null);
    const userId = Number(result.lastInsertRowid);
    const verificationEmailQueued = queueVerificationEmail(userId, email, requestMailLanguage(req));
    const token = createSession(db, userId);
    res.status(201).json({
      ok: true,
      token,
      email,
      role: "user",
      emailVerified: false,
      termsVersion: TERMS_VERSION,
      verificationEmailQueued,
      message: verificationEmailQueued
        ? "Účet je založený. Na váš e-mail jsme poslali ověřovací odkaz platný 24 hodin — bez ověření účet není plně aktivní."
        : "Účet je založený, ale odesílání e-mailů není na serveru zapnuté, takže e-mail zatím ověřit nejde a účet není plně aktivní.",
    });
  });

  /**
   * Ověření e-mailu tokenem z odkazu (1.18.17). Token je
   * jednorázový a platí 24 hodin. Po ověření se všechny dosavadní
   * sessiony účtu ruší (registraci mohl založit někdo jiný než
   * majitel schránky) a klient se přihlásí znovu; teprve tehdy
   * může účet z ADMIN_EMAILS dostat roli admin.
   */
  app.post("/api/auth/verify-email", makeRateLimit(10, "verify"), (req, res) => {
    const token = typeof req.body?.token === "string" ? req.body.token : "";
    const user = consumeEmailVerificationToken(db, token);
    if (!user) {
      return res.status(400).json({
        ok: false,
        code: "invalid_verification_token",
        error: "Neplatný nebo vypršelý ověřovací odkaz. Požádejte o nový.",
      });
    }
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(user.id);
    const verified = promoteIfAdminEmail({ ...user, emailVerified: true });
    res.json({ ok: true, email: user.email, emailVerified: true, role: verified.role });
  });

  /**
   * Opětovné odeslání ověřovacího odkazu (1.18.17). Odpověď je
   * vždy stejná a neprozradí, jestli účet existuje nebo už je
   * ověřený. Na jeden účet nejde poslat častěji než jednou za
   * minutu; nový odkaz ruší předchozí. Bez SMTP se nic neposílá
   * a zpráva to řekne (stejná pro všechny adresy).
   */
  app.post("/api/auth/resend-verification", makeRateLimit(5, "verify-resend"), (req, res) => {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (mailer.enabled && isValidEmail(email)) {
      const row = db
        .prepare("SELECT id, email_verified_at AS emailVerifiedAt FROM users WHERE email = ?")
        .get(email);
      if (row && row.emailVerifiedAt === null) {
        const last = lastEmailVerificationTokenAt(db, row.id);
        if (last === null || Date.now() - last >= EMAIL_VERIFICATION_RESEND_COOLDOWN_MS) {
          queueVerificationEmail(row.id, email, requestMailLanguage(req));
        }
      }
    }
    res.json({
      ok: true,
      message: mailer.enabled
        ? "Pokud účet s tímto e-mailem existuje a není ověřený, poslali jsme na něj nový ověřovací odkaz. Odkaz platí 24 hodin."
        : "Odesílání e-mailů není na serveru zapnuté, ověřovací odkaz zatím poslat nejde.",
    });
  });

  /** Přihlášení rodiče. Špatný e-mail i heslo hlásí stejně (neprozradit, co existuje). */
  app.post("/api/auth/login", makeRateLimit(10, "auth"), (req, res) => {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const row = db
      .prepare(
        "SELECT id AS id, email AS email, password_hash AS hash, role AS role, email_verified_at AS emailVerifiedAt FROM users WHERE email = ?",
      )
      .get(email);
    if (!row || !verifyPassword(password, row.hash)) {
      return res.status(401).json({ ok: false, error: "Nesprávný e-mail nebo heslo." });
    }
    // Neověřený účet se přihlásit smí, ale session je omezená
    // (emailVerified:false, admin 403, bez passkey) — klient
    // ukáže výzvu k ověření. Odmítnout přihlášení úplně by
    // rodiče po registraci zbytečně zamklo venku.
    const user = promoteIfAdminEmail({
      id: row.id,
      email: row.email,
      role: normalizeRole(row.role),
      emailVerified: row.emailVerifiedAt !== null,
    });
    const token = createSession(db, row.id);
    res.json({ ok: true, token, email: row.email, role: user.role, emailVerified: user.emailVerified });
  });

  /** Odhlášení (smaže session). */
  app.post("/api/auth/logout", (req, res) => {
    const header = req.get("authorization") ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    deleteSession(db, token);
    res.json({ ok: true });
  });

  /** Kdo je přihlášený: e-mail, souhlas, ChatGPT. */
  app.get("/api/auth/me", requireAuth, (req, res) => {
    const chatgpt = getChatgptTokens(db, req.user.id, CHATGPT_TOKEN_KEY);
    const passkeyCount = db
      .prepare("SELECT COUNT(*) AS n FROM passkey_credentials WHERE user_id = ?")
      .get(req.user.id).n;
    const google = db.prepare("SELECT email FROM google_accounts WHERE user_id = ?").get(req.user.id);
    promoteIfAdminEmail(req.user);
    res.json({
      ok: true,
      email: req.user.email,
      role: normalizeRole(req.user.role),
      emailVerified: req.user.emailVerified === true,
      serverConsent: hasServerConsent(req.user.id),
      syncConsent: getConsentState(db, req.user.id).syncStorage,
      chatgptConnected: !!chatgpt && hasPlanUsageScope(chatgpt.scope),
      // Stav e-smlouvy dobrovolníka (null = zatím nepodaná);
      // stejný tvar jako GET /api/volunteer/agreement.
      volunteerAgreement: getVolunteerAgreement(db, req.user.id),
      // Aktivní dobrovolnická role pro administraci (RBAC), nebo null.
      volunteerRole: getVolunteerRole(db, req.user.id)?.role ?? null,
      passkeyCount,
      googleConnected: !!google,
      googleEnabled: googleEnabled(),
    });
  });

  /**
   * Požadavek na reset hesla (1.16.0, e-mail 1.18.16). Když je
   * nastavené SMTP, pošle se odkaz s tokenem (platnost 1 hodina)
   * na e-mail účtu; bez SMTP se požadavek jen zapíše jako dosud.
   * Odpověď nikdy neprozradí, jestli účet existuje, ani jestli
   * odeslání uspělo — zpráva je poctivá jen o tom, zda je
   * odesílání na serveru zapnuté. Odeslání běží fire-and-forget,
   * chyba SMTP request neshodí ani nezdrží.
   */
  app.post("/api/auth/reset-request", makeRateLimit(5, "reset"), (req, res) => {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (isValidEmail(email)) {
      const row = db.prepare("SELECT id AS id FROM users WHERE email = ?").get(email);
      if (row) {
        const token = createResetToken(db, row.id);
        if (mailer.enabled) void mailer.sendResetEmail(email, token, requestMailLanguage(req));
      }
    }
    res.json({
      ok: true,
      message: mailer.enabled
        ? "Pokud účet s tímto e-mailem existuje, poslali jsme na něj odkaz pro nastavení nového hesla. Odkaz platí 1 hodinu."
        : "Požadavek uložen. Odkaz na reset zatím e-mailem nechodí — přijde, až bude nastavené odesílání e-mailů.",
    });
  });

  /** Dokončení resetu hesla tokenem (funguje, jakmile se token k rodiči dostane). */
  app.post("/api/auth/reset", makeRateLimit(10, "auth"), (req, res) => {
    const token = typeof req.body?.token === "string" ? req.body.token : "";
    const password = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
    if (password.length < 8) return res.status(400).json({ ok: false, error: "Heslo musí mít aspoň 8 znaků." });
    const userId = getResetTokenUser(db, token);
    if (!userId) return res.status(400).json({ ok: false, error: "Neplatný nebo vypršelý odkaz." });
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(password), userId);
    deleteResetToken(db, token);
    db.prepare("DELETE FROM reset_tokens WHERE user_id = ?").run(userId);
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
    // Reset odkaz chodí jen do schránky účtu, takže dokončený
    // reset prokazuje vlastnictví e-mailu stejně jako ověřovací
    // odkaz (1.18.17) — účet se tím ověří.
    markEmailVerified(db, userId);
    const row = db.prepare("SELECT email, role FROM users WHERE id = ?").get(userId);
    if (row) {
      promoteIfAdminEmail({
        id: userId,
        email: row.email,
        role: normalizeRole(row.role),
        emailVerified: true,
      });
    }
    res.json({ ok: true, emailVerified: true });
  });

  // ── Passkey (WebAuthn) ──────────────────────────────────────────
  // Přidání passkey k přihlášenému účtu + přihlášení passkey
  // (discoverable credential). E-mail + heslo zůstává jako záloha.
  // Přidat passkey smí jen OVĚŘENÝ účet (1.18.17): passkey
  // navázaná na neověřenou registraci na cizí e-mail by po
  // ověření majitelem schránky zůstala útočníkovi jako trvalý
  // přístup. Přihlášení starou passkey neověřeného účtu session
  // dá, ale omezenou — admin z ní nikdy nevznikne.

  function requireVerifiedEmail(req, res, next) {
    if (req.user?.emailVerified !== true) {
      return res.status(403).json({
        ok: false,
        code: "email_not_verified",
        error: "Nejdřív ověřte e-mailovou adresu účtu odkazem z e-mailu.",
      });
    }
    next();
  }

  app.post("/api/auth/passkey/register/options", requireAuth, requireVerifiedEmail, makeRateLimit(10, "passkey"), (req, res) => {
    const existing = db
      .prepare("SELECT credential_id AS id, transports FROM passkey_credentials WHERE user_id = ?")
      .all(req.user.id);
    res.json({
      ok: true,
      challenge: createPasskeyChallenge(db, "register", req.user.id),
      rp: { id: PASSKEY_RP_ID, name: PASSKEY_RP_NAME },
      user: {
        id: Buffer.from(String(req.user.id)).toString("base64url"),
        name: req.user.email,
        displayName: req.user.email,
      },
      pubKeyCredParams: [
        { type: "public-key", alg: -7 },
        { type: "public-key", alg: -257 },
        { type: "public-key", alg: -8 },
      ],
      authenticatorSelection: { residentKey: "preferred", userVerification: "preferred" },
      attestation: "none",
      excludeCredentials: existing.map((c) => ({
        type: "public-key",
        id: c.id,
        transports: c.transports ? JSON.parse(c.transports) : undefined,
      })),
      timeout: 300000,
    });
  });

  app.post("/api/auth/passkey/register/verify", requireAuth, requireVerifiedEmail, makeRateLimit(10, "passkey"), (req, res) => {
    try {
      const r = req.body?.response ?? {};
      const verified = verifyPasskeyRegistration({
        clientDataJSON: fromB64url(r.clientDataJSON),
        attestationObject: fromB64url(r.attestationObject),
      });
      const challenge = consumePasskeyChallenge(db, verified.challenge, "register");
      if (!challenge || challenge.userId !== req.user.id) {
        return res.status(400).json({ ok: false, error: "Výzva passkey vypršela, zkuste to znovu." });
      }
      if (req.body?.id !== verified.credentialId) {
        return res.status(400).json({ ok: false, error: "Passkey neodpovídá registraci." });
      }
      const transports = Array.isArray(r.transports)
        ? r.transports.filter((t) => typeof t === "string").slice(0, 8)
        : null;
      db.prepare(
        `INSERT INTO passkey_credentials (credential_id, user_id, public_key_jwk, alg, sign_count, transports)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(credential_id) DO UPDATE SET
           public_key_jwk = excluded.public_key_jwk, alg = excluded.alg,
           sign_count = excluded.sign_count, transports = excluded.transports
         WHERE passkey_credentials.user_id = excluded.user_id`,
      ).run(
        verified.credentialId,
        req.user.id,
        JSON.stringify(verified.publicKeyJwk),
        verified.alg,
        verified.signCount,
        transports ? JSON.stringify(transports) : null,
      );
      const row = db
        .prepare("SELECT user_id AS userId FROM passkey_credentials WHERE credential_id = ?")
        .get(verified.credentialId);
      if (!row || row.userId !== req.user.id) {
        return res.status(409).json({ ok: false, error: "Tahle passkey už patří jinému účtu." });
      }
      res.status(201).json({ ok: true });
    } catch (err) {
      res.status(400).json({ ok: false, error: err.message ?? "Registrace passkey se nezdařila." });
    }
  });

  app.post("/api/auth/passkey/login/options", makeRateLimit(10, "passkey"), (req, res) => {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    let allowCredentials = [];
    let userId = null;
    if (email) {
      const user = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
      if (user) {
        userId = user.id;
        allowCredentials = db
          .prepare("SELECT credential_id AS id, transports FROM passkey_credentials WHERE user_id = ?")
          .all(user.id)
          .map((c) => ({
            type: "public-key",
            id: c.id,
            transports: c.transports ? JSON.parse(c.transports) : undefined,
          }));
      }
    }
    res.json({
      ok: true,
      challenge: createPasskeyChallenge(db, "login", userId),
      rpId: PASSKEY_RP_ID,
      allowCredentials,
      userVerification: "preferred",
      timeout: 300000,
    });
  });

  app.post("/api/auth/passkey/login/verify", makeRateLimit(10, "passkey"), (req, res) => {
    try {
      const credentialId = typeof req.body?.id === "string" ? req.body.id : "";
      const row = db
        .prepare(
          `SELECT c.user_id AS userId, c.public_key_jwk AS jwk, c.alg AS alg,
                  c.sign_count AS signCount, u.email AS email, u.role AS role,
                  u.email_verified_at AS emailVerifiedAt
             FROM passkey_credentials c JOIN users u ON u.id = c.user_id
            WHERE c.credential_id = ?`,
        )
        .get(credentialId);
      if (!row) return res.status(401).json({ ok: false, error: "Passkey není u žádného účtu." });
      const r = req.body?.response ?? {};
      const verified = verifyPasskeyAssertion({
        clientDataJSON: fromB64url(r.clientDataJSON),
        authenticatorData: fromB64url(r.authenticatorData),
        signature: fromB64url(r.signature),
        publicKeyJwk: JSON.parse(row.jwk),
        alg: row.alg,
      });
      const challenge = consumePasskeyChallenge(db, verified.challenge, "login");
      if (!challenge || (challenge.userId !== null && challenge.userId !== row.userId)) {
        return res.status(400).json({ ok: false, error: "Výzva passkey vypršela, zkuste to znovu." });
      }
      if (r.userHandle) {
        const handle = fromB64url(r.userHandle).toString("utf8");
        if (handle !== String(row.userId)) {
          return res.status(401).json({ ok: false, error: "Passkey patří jinému účtu." });
        }
      }
      // Sign count: klonovaný autentikátor poznáme podle nerostoucího čítače.
      if (verified.signCount > 0 && row.signCount > 0 && verified.signCount <= row.signCount) {
        return res.status(401).json({ ok: false, error: "Passkey byla odmítnuta (čítač podpisů)." });
      }
      db.prepare(
        "UPDATE passkey_credentials SET sign_count = ?, last_used_at = datetime('now') WHERE credential_id = ?",
      ).run(Math.max(verified.signCount, row.signCount), credentialId);
      const user = promoteIfAdminEmail({
        id: row.userId,
        email: row.email,
        role: normalizeRole(row.role),
        emailVerified: row.emailVerifiedAt !== null,
      });
      const token = createSession(db, row.userId);
      res.json({ ok: true, token, email: row.email, role: user.role, emailVerified: user.emailVerified });
    } catch (err) {
      res.status(400).json({ ok: false, error: err.message ?? "Přihlášení passkey se nezdařilo." });
    }
  });

  app.get("/api/auth/passkey/list", requireAuth, (req, res) => {
    const rows = db
      .prepare(
        "SELECT credential_id AS id, created_at AS createdAt, last_used_at AS lastUsedAt FROM passkey_credentials WHERE user_id = ? ORDER BY created_at",
      )
      .all(req.user.id);
    res.json({ ok: true, passkeys: rows });
  });

  app.post("/api/auth/passkey/delete", requireAuth, (req, res) => {
    const id = typeof req.body?.id === "string" ? req.body.id : "";
    const result = db
      .prepare("DELETE FROM passkey_credentials WHERE credential_id = ? AND user_id = ?")
      .run(id, req.user.id);
    if (result.changes === 0) return res.status(404).json({ ok: false, error: "Passkey nenalezena." });
    res.json({ ok: true });
  });

  // ── Přihlášení přes Google ──────────────────────────────────────
  // Jen když je nastavený GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET.

  app.get("/api/auth/google/status", (_req, res) => {
    res.json({ ok: true, enabled: googleEnabled() });
  });

  app.get("/api/auth/google/start", makeRateLimit(10, "google"), (req, res) => {
    if (!googleEnabled()) return res.status(503).json({ ok: false, error: "Přihlášení přes Google není nastavené." });
    // UCET-027: souhlas s podmínkami z registrace (jen aktuální
    // verze) se uloží ke state; bez něj callback nový účet
    // nezaloží, jen přihlásí existující.
    const termsVersion = req.query.termsVersion === TERMS_VERSION ? TERMS_VERSION : null;
    res.redirect(startGoogleLogin(db, termsVersion));
  });

  app.get("/api/auth/google/callback", makeRateLimit(10, "google"), async (req, res) => {
    const fail = (msg) =>
      res.redirect(`/app/#google_error=${encodeURIComponent(msg)}`);
    if (!googleEnabled()) return fail("Přihlášení přes Google není nastavené.");
    const state = consumeGoogleState(db, typeof req.query.state === "string" ? req.query.state : "");
    const code = typeof req.query.code === "string" ? req.query.code : "";
    if (!state || !code) return fail("Přihlášení přes Google vypršelo, zkuste to znovu.");
    try {
      const tokens = await exchangeGoogleCode({ code, codeVerifier: state.codeVerifier });
      if (!tokens.id_token) return fail("Google nevrátil identitu.");
      const identity = await verifyGoogleIdToken(tokens.id_token, { nonce: state.nonce });
      // Najít účet: podle Google sub, jinak podle ověřeného e-mailu
      // (propojení s existujícím účtem), jinak založit nový.
      // Google ID token má email_verified ověřený ve
      // verifyGoogleIdToken, takže shodná adresa je ověřená
      // i pro nás (1.18.17).
      let user = db
        .prepare(
          `SELECT u.id AS id, u.email AS email, u.role AS role,
                  u.email_verified_at AS emailVerifiedAt
             FROM google_accounts g JOIN users u ON u.id = g.user_id WHERE g.google_sub = ?`,
        )
        .get(identity.sub);
      if (user) {
        if (user.email === identity.email && user.emailVerifiedAt === null) {
          markEmailVerified(db, user.id);
          user.emailVerifiedAt = "verified";
        }
        promoteIfAdminEmail({
          id: user.id,
          email: user.email,
          role: normalizeRole(user.role),
          emailVerified: user.emailVerifiedAt !== null,
        });
      }
      if (!user) {
        user = db
          .prepare("SELECT id, email, role, email_verified_at AS emailVerifiedAt FROM users WHERE email = ?")
          .get(identity.email);
        if (!user) {
          // UCET-027: nový účet přes Google vznikne, jen když
          // rodič před přesměrováním souhlasil s podmínkami
          // v registraci. Jinak poctivá chyba, žádný účet.
          if (state.termsVersion !== TERMS_VERSION) {
            return fail(
              "Účet s tímto Google e-mailem zatím neexistuje. Nejdřív ho založte v registraci a potvrďte podmínky užití — pak se přes Google přihlásíte.",
            );
          }
          // QA-001: vypnutá registrace nesmí jít obejít založením
          // účtu přes Google; přihlášení existujícího účtu běží dál.
          if (!(await isFeatureEnabledEffective(db, "registration"))) {
            return fail("Registrace nových účtů je dočasně vypnutá.");
          }
          const result = db
            .prepare(
              "INSERT INTO users (email, password_hash, role, email_verified_at, terms_accepted_at, terms_version) VALUES (?, ?, ?, datetime('now'), datetime('now'), ?)",
            )
            .run(
              identity.email,
              hashPassword(randomBytes(32).toString("hex")),
              roleForEmail(identity.email, true),
              TERMS_VERSION,
            );
          user = { id: Number(result.lastInsertRowid), email: identity.email };
        } else if (user.emailVerifiedAt === null) {
          // Propojení s existujícím NEOVĚŘENÝM účtem (audit
          // P1-3): registraci mohl založit někdo jiný než majitel
          // schránky, takže jeho heslo, sessiony, tokeny i staré
          // passkey se zneplatní a účet se ověří přes Google.
          db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
            hashPassword(randomBytes(32).toString("hex")),
            user.id,
          );
          db.prepare("DELETE FROM sessions WHERE user_id = ?").run(user.id);
          db.prepare("DELETE FROM reset_tokens WHERE user_id = ?").run(user.id);
          db.prepare("DELETE FROM passkey_credentials WHERE user_id = ?").run(user.id);
          markEmailVerified(db, user.id);
          promoteIfAdminEmail({
            id: user.id,
            email: user.email,
            role: normalizeRole(user.role),
            emailVerified: true,
          });
        }
        if (state.termsVersion === TERMS_VERSION) {
          db.prepare(
            "UPDATE users SET terms_accepted_at = datetime('now'), terms_version = ? WHERE id = ? AND terms_accepted_at IS NULL",
          ).run(TERMS_VERSION, user.id);
        }
        db.prepare(
          `INSERT INTO google_accounts (user_id, google_sub, email) VALUES (?, ?, ?)
           ON CONFLICT(user_id) DO UPDATE SET google_sub = excluded.google_sub, email = excluded.email`,
        ).run(user.id, identity.sub, identity.email);
      }
      const loginCode = createGoogleLoginCode(db, user.id);
      res.redirect(`/app/#google_code=${encodeURIComponent(loginCode)}`);
    } catch {
      fail("Přihlášení přes Google se nezdařilo.");
    }
  });

  /** Výměna jednorázového kódu z callbacku za session token. */
  app.post("/api/auth/google/exchange", makeRateLimit(10, "google"), (req, res) => {
    const userId = consumeGoogleLoginCode(db, typeof req.body?.code === "string" ? req.body.code : "");
    if (!userId) return res.status(400).json({ ok: false, error: "Kód přihlášení vypršel, zkuste to znovu." });
    const row = db
      .prepare("SELECT id, email, role, email_verified_at AS emailVerifiedAt FROM users WHERE id = ?")
      .get(userId);
    if (!row) return res.status(400).json({ ok: false, error: "Účet neexistuje." });
    const user = promoteIfAdminEmail({
      id: row.id,
      email: row.email,
      role: normalizeRole(row.role),
      emailVerified: row.emailVerifiedAt !== null,
    });
    const token = createSession(db, user.id);
    res.json({ ok: true, token, email: user.email, role: user.role, emailVerified: user.emailVerified });
  });

  /**
   * Souhlasy zákonného zástupce (1.18.22): dva nezávislé —
   * server_ai (serverový AI hovor, dřívější server_storage) a
   * sync_storage (ukládání synchronizovaných dokumentů).
   * Zpětně kompatibilní tvar { consent: boolean } znamená
   * server_ai; nový tvar { kind, consent, consentVersion }.
   * Každá změna se zapisuje do consent_records; odvolání
   * sync_storage okamžitě maže sync dokumenty uživatele.
   */
  app.post("/api/consent", requireAuth, (req, res) => {
    const kind = req.body?.kind ?? "server_ai";
    if (!CONSENT_KINDS.includes(kind)) {
      return res.status(400).json({
        ok: false,
        code: "invalid_consent_kind",
        error: "Neznámý druh souhlasu.",
      });
    }
    if (typeof req.body?.consent !== "boolean") {
      return res.status(400).json({ ok: false, error: "Souhlas musí být true nebo false." });
    }
    const consentVersion = req.body?.consentVersion;
    if (
      consentVersion !== undefined &&
      (typeof consentVersion !== "string" ||
        consentVersion.trim().length === 0 ||
        consentVersion.length > 64)
    ) {
      return res.status(400).json({ ok: false, error: "Neplatná verze souhlasu." });
    }
    // Udělení souhlasu se zpracováním údajů dítěte jen od
    // zákonného zástupce (ČR do 15 let, SR do 16 let; v aplikaci
    // vždy dospělý rodič). Odvolání je možné vždy a bez podmínek
    // (čl. 7 odst. 3 GDPR — stejně snadné jako udělení).
    const language = req.body?.language === "sk" ? "sk" : "cs";
    const country = req.body?.country === "sk" ? "sk" : "cz";
    let declaredAt = null;
    try {
      declaredAt = db.prepare(
        "SELECT parent_guardian_declared_at AS at FROM users WHERE id = ?",
      ).get(req.user.id)?.at ?? null;
    } catch { declaredAt = null; }
    if (req.body.consent === true && !declaredAt &&
        req.body?.parentGuardianDeclaration !== true) {
      return res.status(403).json({
        ok: false,
        code: "parental_declaration_required",
        error: "Souhlas za dítě může udělit jen dospělý zákonný zástupce. Potvrďte prosím prohlášení v aplikaci.",
        childConsentAge: CHILD_CONSENT_AGE,
      });
    }
    if (req.body.consent === true && !declaredAt) {
      try {
        db.prepare("UPDATE users SET parent_guardian_declared_at = ? WHERE id = ?")
          .run(new Date().toISOString(), req.user.id);
      } catch { /* starší schéma bez sloupce */ }
    }
    const state = setConsent(
      db,
      req.user.id,
      kind,
      req.body.consent,
      consentVersion === undefined ? null : consentVersion.trim(),
      {
        language,
        country,
        actorRole: "parent_guardian",
        parentalDeclaration: req.body.consent === true
          ? true
          : req.body?.parentGuardianDeclaration === true ? true : null,
      },
    );
    if (req.body.consent === false) {
      // Audit vyřízení práva bez obsahu (1.20.0).
      logGdprAudit(db, req.user.id, req.user.email, "consent_revoked", kind);
    }
    res.json({
      ok: true,
      kind,
      consent: req.body.consent,
      serverAi: state.serverAi,
      syncStorage: state.syncStorage,
      vaultStorage: state.vaultStorage,
    });
  });

  app.get("/api/consent", requireAuth, (req, res) => {
    const state = getConsentState(db, req.user.id);
    res.json({
      ok: true,
      consent: state.serverAi,
      serverAi: state.serverAi,
      syncStorage: state.syncStorage,
      vaultStorage: state.vaultStorage,
    });
  });

  // ── E-smlouva dobrovolníka ───────────────────────────────────
  // Jen přihlášený účet s ověřeným e-mailem. Evidence: verze
  // a otisk znění, čas souhlasu/odvolání, HMAC otisk IP (IP sama
  // se neukládá). Právní platnost musí potvrdit advokát.
  const VOLUNTEER_IP_SECRET =
    process.env.VOLUNTEER_IP_SECRET ?? VISITOR_HASH_SECRET;

  app.get("/api/volunteer/agreement", requireAuth, (req, res) => {
    const language = req.query.lang === "sk" ? "sk" : "cs";
    res.json({
      ok: true,
      documents: volunteerDocuments(language),
      agreement: getVolunteerAgreement(db, req.user.id),
      email: req.user.email,
      // Zda po podání odejde potvrzovací e-mail (SMTP nastavené).
      emailConfirmationAvailable: mailer.enabled,
    });
  });

  app.post(
    "/api/volunteer/agreement/accept",
    requireAuth,
    requireVerifiedEmail,
    makeRateLimit(10, "volunteer"),
    async (req, res) => {
      if (req.body?.consent !== true) {
        return res.status(400).json({
          ok: false,
          code: "consent_required",
          error: "Souhlas s kodexem a dohodou musí být výslovně potvrzený.",
        });
      }
      const docs = volunteerDocuments(req.body?.language === "sk" ? "sk" : "cs");
      if (req.body?.version !== docs.version || req.body?.documentHash !== docs.documentHash) {
        return res.status(409).json({
          ok: false,
          code: "document_version_changed",
          error: "Znění dokumentů se mezitím změnilo. Načtěte je prosím znovu.",
        });
      }
      const { agreement, created } = acceptVolunteerAgreement(db, req.user.id, {
        language: docs.language,
        ipHash: volunteerIpHash(VOLUNTEER_IP_SECRET, req.ip),
      });
      // Potvrzení e-mailem jen u nového podání (opakovaný souhlas
      // se stejnou verzí e-mail znovu neposílá). Bez SMTP nebo při
      // chybě odeslání podání dál platí a odpověď řekne
      // emailSent:false — mailer nikdy nevyhodí výjimku.
      const emailSent = created
        ? await mailer.sendVolunteerConfirmationEmail(req.user.email, agreement)
        : false;
      res.status(created ? 201 : 200).json({ ok: true, agreement, created, emailSent });
    },
  );

  app.post(
    "/api/volunteer/agreement/revoke",
    requireAuth,
    makeRateLimit(10, "volunteer"),
    (req, res) => {
      const { agreement, revoked } = revokeVolunteerAgreement(db, req.user.id);
      res.json({ ok: true, agreement, revoked });
    },
  );

  app.get("/api/volunteer/agreement/copy.txt", requireAuth, (req, res) => {
    const agreement = getVolunteerAgreement(db, req.user.id);
    if (!agreement) {
      return res.status(404).json({ ok: false, error: "E-smlouva zatím není uzavřená." });
    }
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="e-smlouva-dobrovolnika.txt"',
    );
    res.send(volunteerAgreementText(req.user, agreement));
  });

  app.get("/api/volunteer/agreement/copy.pdf", requireAuth, (req, res) => {
    const agreement = getVolunteerAgreement(db, req.user.id);
    if (!agreement) {
      return res.status(404).json({ ok: false, error: "E-smlouva zatím není uzavřená." });
    }
    const pdf = volunteerAgreementPdf(req.user, agreement);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="e-smlouva-dobrovolnika.pdf"',
    );
    res.send(pdf);
  });

  // ── Administrace dobrovolníků (RBAC role) ────────────────────
  // Role volunteer/reviewer/editor/moderator/admin jsou oddělené
  // od systémové role účtu (viz server/volunteerAdmin.mjs).
  // Přístup se ověřuje při každém požadavku: ověřený e-mail +
  // aktivní e-smlouva aktuální verze + aktivní role; odebrání
  // role i odvolání smlouvy platí okamžitě. Bez role žádná data
  // administrace — ani počty. Systémový admin má roli admin
  // i bez e-smlouvy. Mutace a čtení ticketů jdou do auditu
  // bez obsahu zpráv a bez kontaktů.

  function volunteerActor(req) {
    return req.adminVia === "token" ? "token" : `session:user:${req.user.id}`;
  }

  /** Middleware: přístup do administrace s daným oprávněním. */
  function requireVolunteerPermission(permission) {
    return (req, res, next) => {
      // ADMIN_TOKEN = nouzová cesta provozovatele (jako requireAdmin).
      if (ADMIN_TOKEN && req.get("x-admin-token") === ADMIN_TOKEN) {
        req.adminVia = "token";
        req.volunteerAccess = { role: "admin", permissions: permissionsForRole("admin"), via: "token" };
        if (!hasPermission(req.volunteerAccess, permission)) {
          return res.status(403).json({ ok: false, code: "permission_denied", error: "Na tuto akci nemáte oprávnění." });
        }
        return next();
      }
      const user = promoteIfAdminEmail(authUser(req));
      const access = volunteerAdminAccess(db, user);
      if (access.error) {
        return res.status(access.error.status).json({ ok: false, code: access.error.code, error: access.error.error });
      }
      if (!hasPermission(access, permission)) {
        return res.status(403).json({
          ok: false,
          code: "permission_denied",
          error: "Vaše dobrovolnická role na tuto akci nestačí.",
          role: access.role,
        });
      }
      req.user = user;
      req.adminVia = "session";
      req.volunteerAccess = access;
      next();
    };
  }

  app.get("/api/volunteer-admin/me", requireVolunteerPermission("dashboard.read"), (req, res) => {
    res.json({
      ok: true,
      email: req.user?.email ?? null,
      role: req.volunteerAccess.role,
      via: req.volunteerAccess.via,
      permissions: req.volunteerAccess.permissions,
      roles: VOLUNTEER_ROLES,
      safeguarding: req.volunteerAccess.safeguarding ??
        (req.user ? safeguardingStatus(db, req.user.id, req.volunteerAccess.role) : null),
      childContact: "prohibited",
    });
  });

  /** Přehled: jen počty, žádná osobní ani dětská data. */
  app.get("/api/volunteer-admin/dashboard", requireVolunteerPermission("dashboard.read"), (_req, res) => {
    const count = (sql) => db.prepare(sql).get().n;
    res.json({
      ok: true,
      counts: {
        feedbackPending: count("SELECT COUNT(*) AS n FROM feedback WHERE status = 'pending'"),
        ticketsNew: count("SELECT COUNT(*) AS n FROM tickets WHERE status = 'new'"),
        ticketsInProgress: count("SELECT COUNT(*) AS n FROM tickets WHERE status = 'in_progress'"),
        volunteerAgreementsActive: count(
          "SELECT COUNT(*) AS n FROM volunteer_agreements WHERE revoked_at IS NULL",
        ),
        volunteerRolesActive: count(
          "SELECT COUNT(*) AS n FROM volunteer_roles WHERE revoked_at IS NULL",
        ),
      },
    });
  });

  /** Čekající podněty pro reviewer+: text bez kontaktu, nikdy kontakt. */
  app.get("/api/volunteer-admin/feedback", requireVolunteerPermission("feedback.read"), (req, res) => {
    const status = ["pending", "approved", "rejected"].includes(req.query.status)
      ? req.query.status
      : "pending";
    const rows = db
      .prepare(
        "SELECT id, text, publish_consent AS publishConsent, status, created_at AS createdAt FROM feedback WHERE status = ? ORDER BY id ASC LIMIT 100",
      )
      .all(status)
      .map((r) => ({ ...r, publishConsent: r.publishConsent === 1 }));
    res.json({ ok: true, feedback: rows });
  });

  for (const [action, status] of [["approve", "approved"], ["reject", "rejected"]]) {
    app.post(
      `/api/volunteer-admin/feedback/:id/${action}`,
      requireVolunteerPermission("feedback.decide"),
      (req, res) => {
        const result = db
          .prepare(
            "UPDATE feedback SET status = ?, decided_at = datetime('now'), contact = NULL WHERE id = ? AND status = 'pending'",
          )
          .run(status, req.params.id);
        if (result.changes === 0) {
          return res.status(404).json({ ok: false, error: "Podnět nenalezen nebo už vyřízený." });
        }
        logAdminAction(db, volunteerActor(req), `volunteer.feedback.${action}`, `feedback:${req.params.id}`, req.volunteerAccess.role);
        res.json({ ok: true });
      },
    );
  }

  app.delete(
    "/api/volunteer-admin/feedback/:id",
    requireVolunteerPermission("feedback.delete"),
    (req, res) => {
      const result = db.prepare("DELETE FROM feedback WHERE id = ?").run(req.params.id);
      if (result.changes === 0) return res.status(404).json({ ok: false, error: "Podnět nenalezen." });
      logAdminAction(db, volunteerActor(req), "volunteer.feedback.delete", `feedback:${req.params.id}`, req.volunteerAccess.role);
      res.json({ ok: true });
    },
  );

  /** Tickety vč. e-mailu jen moderator+; čtení se audituje. */
  app.get("/api/volunteer-admin/tickets", requireVolunteerPermission("tickets.read"), (req, res) => {
    const rows = db
      .prepare(
        "SELECT id, name, email, category, message, status, created_at AS createdAt FROM tickets WHERE status IN ('new', 'in_progress') ORDER BY id ASC LIMIT 100",
      )
      .all();
    logAdminAction(db, volunteerActor(req), "volunteer.tickets.read", null, req.volunteerAccess.role);
    res.json({ ok: true, tickets: rows });
  });

  app.post(
    "/api/volunteer-admin/tickets/:id/status",
    requireVolunteerPermission("tickets.status"),
    (req, res) => {
      const status = req.body?.status;
      if (typeof status !== "string" || !TICKET_STATUSES.includes(status)) {
        return res.status(400).json({ ok: false, error: "Neplatný stav ticketu." });
      }
      const result =
        status === "resolved"
          ? db
              .prepare(
                "UPDATE tickets SET status = 'resolved', email = NULL, resolved_at = datetime('now') WHERE id = ?",
              )
              .run(req.params.id)
          : db
              .prepare("UPDATE tickets SET status = ?, resolved_at = NULL WHERE id = ?")
              .run(status, req.params.id);
      if (result.changes === 0) return res.status(404).json({ ok: false, error: "Ticket nenalezen." });
      logAdminAction(db, volunteerActor(req), "volunteer.ticket.status", `ticket:${req.params.id}`, status);
      res.json({ ok: true });
    },
  );

  /** Správa rolí a audit — jen dobrovolnický/systémový admin. */
  app.get("/api/volunteer-admin/roles", requireVolunteerPermission("roles.manage"), (_req, res) => {
    res.json({
      ok: true,
      roles: VOLUNTEER_ROLES,
      requirements: ROLE_SAFEGUARDING_REQUIREMENTS,
      trainingModules: TRAINING_MODULES,
      users: listVolunteerRoleCandidates(db),
    });
  });

  app.post(
    "/api/volunteer-admin/roles/:userId",
    requireVolunteerPermission("roles.manage"),
    (req, res) => {
      const targetId = Number(req.params.userId);
      if (!Number.isInteger(targetId) || targetId <= 0) {
        return res.status(400).json({ ok: false, error: "Neplatné id účtu." });
      }
      if (req.adminVia === "session" && req.user.id === targetId) {
        return res.status(403).json({
          ok: false,
          code: "self_role_change",
          error: "Vlastní dobrovolnickou roli si změnit nemůžete.",
        });
      }
      const result = grantVolunteerRole(db, targetId, req.body?.role, volunteerActor(req));
      if (result.error) {
        return res.status(result.error.status).json({
          ok: false, code: result.error.code, error: result.error.error,
          ...(result.error.safeguarding ? { safeguarding: result.error.safeguarding } : {}),
        });
      }
      if (result.changed) {
        logAdminAction(
          db, volunteerActor(req), "volunteer.role.grant", `user:${targetId}`,
          `${result.previousRole ?? "none"}->${result.role}`,
        );
      }
      res.json({ ok: true, userId: targetId, role: result.role, previousRole: result.previousRole, changed: result.changed });
    },
  );

  app.delete(
    "/api/volunteer-admin/roles/:userId",
    requireVolunteerPermission("roles.manage"),
    (req, res) => {
      const targetId = Number(req.params.userId);
      if (!Number.isInteger(targetId) || targetId <= 0) {
        return res.status(400).json({ ok: false, error: "Neplatné id účtu." });
      }
      if (req.adminVia === "session" && req.user.id === targetId) {
        return res.status(403).json({
          ok: false,
          code: "self_role_change",
          error: "Vlastní dobrovolnickou roli si odebrat nemůžete.",
        });
      }
      const result = revokeVolunteerRole(db, targetId, volunteerActor(req), req.body?.reason);
      if (!result.revoked) {
        return res.status(404).json({ ok: false, error: "Účet nemá aktivní dobrovolnickou roli." });
      }
      logAdminAction(db, volunteerActor(req), "volunteer.role.revoke", `user:${targetId}`, result.previousRole);
      res.json({ ok: true, userId: targetId, previousRole: result.previousRole });
    },
  );

  // Školení a ověření totožnosti podle role (safeguarding).
  // Zapisuje jen admin (roles.manage); vlastní ověření totožnosti
  // si session aktér zapsat nemůže. Eviduje se modul/metoda, čas
  // a zapisovatel — nikdy kopie ani číslo dokladu.
  app.post(
    "/api/volunteer-admin/training/:userId",
    requireVolunteerPermission("roles.manage"),
    (req, res) => {
      const targetId = Number(req.params.userId);
      if (!Number.isInteger(targetId) || targetId <= 0) {
        return res.status(400).json({ ok: false, error: "Neplatné id účtu." });
      }
      const result = recordVolunteerTraining(db, targetId, req.body?.module, volunteerActor(req), {
        completedAt: req.body?.completedAt,
        trainingVersion: req.body?.trainingVersion,
      });
      if (result.error) {
        return res.status(result.error.status).json({ ok: false, code: result.error.code, error: result.error.error });
      }
      logAdminAction(db, volunteerActor(req), "volunteer.training.record", `user:${targetId}`, result.module);
      res.json({ ok: true, userId: targetId, training: result });
    },
  );

  app.post(
    "/api/volunteer-admin/identity/:userId",
    requireVolunteerPermission("roles.manage"),
    (req, res) => {
      const targetId = Number(req.params.userId);
      if (!Number.isInteger(targetId) || targetId <= 0) {
        return res.status(400).json({ ok: false, error: "Neplatné id účtu." });
      }
      if (req.adminVia === "session" && req.user.id === targetId) {
        return res.status(403).json({
          ok: false,
          code: "self_identity_verification",
          error: "Vlastní totožnost si ověřit nemůžete; ověřuje koordinátor.",
        });
      }
      const result = recordIdentityVerification(db, targetId, req.body?.method, volunteerActor(req), {
        verifiedAt: req.body?.verifiedAt,
      });
      if (result.error) {
        return res.status(result.error.status).json({ ok: false, code: result.error.code, error: result.error.error });
      }
      logAdminAction(db, volunteerActor(req), "volunteer.identity.verify", `user:${targetId}`, result.method);
      res.json({ ok: true, userId: targetId, identity: result });
    },
  );

  app.get("/api/volunteer-admin/audit", requireVolunteerPermission("audit.read"), (_req, res) => {
    const audit = db
      .prepare(
        "SELECT id, actor, action, target, detail, created_at AS createdAt FROM admin_audit_log WHERE action LIKE 'volunteer.%' ORDER BY id DESC LIMIT 100",
      )
      .all();
    res.json({ ok: true, audit });
  });

  // ── Synchronizace dokumentů (1.18.22) ─────────────────────────
  // Jen přihlášený rodič s ověřeným e-mailem a sync_storage
  // souhlasem; dokumenty se vždy čtou/píšou přes WHERE user_id,
  // takže cizí uživatel (ani admin token/session) sync data
  // jiného účtu nevidí — žádný admin endpoint pro sync není.
  // Payload se nikdy neloguje.

  function requireSyncConsent(req, res, next) {
    if (!getConsentState(db, req.user.id).syncStorage) {
      return res.status(403).json({
        ok: false,
        code: "sync_consent_required",
        error: "Synchronizace vyžaduje souhlas zákonného zástupce s ukládáním na serveru.",
      });
    }
    next();
  }
  const syncGuards = [
    makeRateLimit(60, "sync"),
    requireAuth,
    requireVerifiedEmail,
    requireSyncConsent,
  ];

  function syncDocumentRow(userId, docKey) {
    return db
      .prepare(
        `SELECT doc_key AS docKey, doc_id AS docId, payload, version,
                updated_at AS updatedAt, updated_by AS updatedBy
           FROM sync_documents WHERE user_id = ? AND doc_key = ?`,
      )
      .get(userId, docKey);
  }
  function syncDocumentMeta(row) {
    return {
      docKey: row.docKey,
      docId: row.docId,
      version: row.version,
      updatedAt: row.updatedAt,
      updatedBy: row.updatedBy,
    };
  }
  function invalidDocKey(res) {
    return res.status(400).json({
      ok: false,
      code: "invalid_doc_key",
      error: "Neznámý synchronizovaný dokument.",
    });
  }

  /** Manifest: metadata dokumentů uživatele, bez payloadů.
   * QA-001: vypnutá synchronizace odmítne i čtení přímým API;
   * export níže zůstává (přenositelnost dat rodiče). */
  app.get("/api/sync", ...syncGuards, async (req, res) => {
    if (!(await isFeatureEnabledEffective(db, "sync"))) {
      return res.status(403).json({ ok: false, code: "feature_disabled", error: "Synchronizace je dočasně vypnutá." });
    }
    // Rozšířené dokumenty (coloring/ui_state) se při vypnutém
    // extendedSync v manifestu vůbec neukazují — starý klient
    // je tak nemůže přepsat ani smazat (1.20.0).
    const extendedOn = await isFeatureEnabledEffective(db, "extendedSync");
    const rows = db
      .prepare(
        `SELECT doc_key AS docKey, doc_id AS docId, version,
                updated_at AS updatedAt, updated_by AS updatedBy
           FROM sync_documents WHERE user_id = ? ORDER BY doc_key`,
      )
      .all(req.user.id)
      .filter((row) => extendedOn || !EXTENDED_SYNC_DOC_KEYS.includes(row.docKey));
    res.json({ ok: true, documents: rows.map(syncDocumentMeta) });
  });

  /** Export všech sync dokumentů rodiči (vč. payloadů). */
  app.get("/api/sync/export", ...syncGuards, (req, res) => {
    const rows = db
      .prepare(
        `SELECT doc_key AS docKey, doc_id AS docId, payload, version,
                updated_at AS updatedAt, updated_by AS updatedBy
           FROM sync_documents WHERE user_id = ? ORDER BY doc_key`,
      )
      .all(req.user.id);
    res.json({
      ok: true,
      exportedAt: new Date().toISOString(),
      documents: rows.map((row) => ({ ...syncDocumentMeta(row), payload: JSON.parse(row.payload) })),
    });
  });

  async function extendedSyncBlocked(docKey) {
    return (
      EXTENDED_SYNC_DOC_KEYS.includes(docKey) &&
      !(await isFeatureEnabledEffective(db, "extendedSync"))
    );
  }
  function extendedSyncDisabled(res) {
    return res.status(403).json({
      ok: false,
      code: "feature_disabled",
      feature: "extendedSync",
      error: "Rozšířená synchronizace je dočasně vypnutá.",
    });
  }

  app.get("/api/sync/:docKey", ...syncGuards, async (req, res) => {
    if (!(await isFeatureEnabledEffective(db, "sync"))) {
      return res.status(403).json({ ok: false, code: "feature_disabled", error: "Synchronizace je dočasně vypnutá." });
    }
    if (!SYNC_DOC_KEYS.includes(req.params.docKey)) return invalidDocKey(res);
    if (await extendedSyncBlocked(req.params.docKey)) return extendedSyncDisabled(res);
    const row = syncDocumentRow(req.user.id, req.params.docKey);
    if (!row) {
      return res.status(404).json({
        ok: false,
        code: "sync_document_not_found",
        error: "Dokument na serveru zatím není.",
      });
    }
    res.json({ ok: true, ...syncDocumentMeta(row), payload: JSON.parse(row.payload) });
  });

  /**
   * Uložení dokumentu s optimistickým zamykáním: klient posílá
   * baseVersion (verzi, ze které vycházel; 0 = dokument zatím
   * neexistuje). Nesoulad = 409 s aktuální verzí a payloadem,
   * ať klient může sloučit. Úspěch zvýší verzi o 1; doc_id
   * zůstává stabilní od prvního uložení. Handler je synchronní
   * nad jedním procesem, takže čtení a zápis se neproloží.
   */
  app.put("/api/sync/:docKey", ...syncGuards, async (req, res) => {
    if (!(await isFeatureEnabledEffective(db, "sync"))) {
      return res.status(403).json({ ok: false, code: "feature_disabled", error: "Synchronizace je dočasně vypnutá." });
    }
    const docKey = req.params.docKey;
    if (!SYNC_DOC_KEYS.includes(docKey)) return invalidDocKey(res);
    if (await extendedSyncBlocked(docKey)) return extendedSyncDisabled(res);
    const { payload, baseVersion, deviceId } = req.body ?? {};
    if (!isValidDeviceId(deviceId)) {
      return res.status(400).json({
        ok: false,
        code: "invalid_device_id",
        error: "Neplatné id zařízení.",
      });
    }
    if (!Number.isInteger(baseVersion) || baseVersion < 0) {
      return res.status(400).json({
        ok: false,
        code: "invalid_base_version",
        error: "baseVersion musí být celé číslo >= 0.",
      });
    }
    const payloadError = validateSyncPayload(docKey, payload);
    if (payloadError) {
      return res.status(400).json({ ok: false, code: "invalid_sync_payload", error: payloadError });
    }
    const current = syncDocumentRow(req.user.id, docKey);
    if ((!current && baseVersion !== 0) || (current && current.version !== baseVersion)) {
      return res.status(409).json({
        ok: false,
        code: "sync_version_conflict",
        error: "Dokument na serveru mezitím změnilo jiné zařízení.",
        current: current
          ? { ...syncDocumentMeta(current), payload: JSON.parse(current.payload) }
          : null,
      });
    }
    const docId = current?.docId ?? newSyncDocumentId();
    const version = (current?.version ?? 0) + 1;
    const updatedAt = new Date().toISOString();
    db.prepare(
      `INSERT INTO sync_documents (user_id, doc_key, doc_id, payload, version, updated_at, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, doc_key) DO UPDATE SET
         payload = excluded.payload, version = excluded.version,
         updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
    ).run(req.user.id, docKey, docId, JSON.stringify(payload), version, updatedAt, deviceId);
    res.json({ ok: true, docKey, docId, version, updatedAt, updatedBy: deviceId });
  });

  // ── E2E trezor (1.20.0) ───────────────────────────────────────
  // Jen přihlášený rodič s ověřeným e-mailem, souhlasem
  // vault_storage a zapnutým přepínačem vault (výchozí vypnutý,
  // citlivý, fail closed bez Controlu). Server drží jen
  // ciphertext; payload se nikdy neloguje. Odvolání souhlasu
  // trezor maže (setConsent), a to i při vypnutém přepínači,
  // protože /api/consent přepínačem řízené není.

  function requireVaultConsent(req, res, next) {
    if (!getConsentState(db, req.user.id).vaultStorage) {
      return res.status(403).json({
        ok: false,
        code: "vault_consent_required",
        error: "Trezor vyžaduje souhlas zákonného zástupce s ukládáním šifrovaných dat na serveru.",
      });
    }
    next();
  }
  const vaultGuards = [
    makeRateLimit(60, "vault"),
    requireAuth,
    requireVerifiedEmail,
    requireVaultConsent,
  ];
  async function vaultFlagBlocked(res) {
    if (await isFeatureEnabledEffective(db, "vault")) return false;
    res.status(403).json({
      ok: false,
      code: "feature_disabled",
      feature: "vault",
      error: "Trezor je dočasně vypnutý.",
    });
    return true;
  }
  function vaultMetaRow(userId) {
    return db
      .prepare(
        `SELECT wrapped_key_passphrase AS wrappedKeyPassphrase,
                wrapped_key_recovery AS wrappedKeyRecovery,
                kdf_params AS kdfParams, vault_schema_version AS vaultSchemaVersion,
                version, created_at AS createdAt, updated_at AS updatedAt,
                updated_by AS updatedBy
           FROM vault_meta WHERE user_id = ?`,
      )
      .get(userId);
  }
  function vaultMetaJson(row) {
    let kdfParams = null;
    try {
      kdfParams = JSON.parse(row.kdfParams);
    } catch {
      kdfParams = null;
    }
    return { ...row, kdfParams };
  }
  function vaultRecordJson(row) {
    const deleted = row.deletedAt !== null && row.deletedAt !== undefined;
    return {
      recordId: row.recordId,
      recordType: row.recordType,
      ciphertext: deleted ? null : row.ciphertext,
      iv: deleted ? null : row.iv,
      version: row.version,
      updatedAt: row.updatedAt,
      updatedBy: row.updatedBy,
      deletedAt: row.deletedAt ?? null,
    };
  }
  const VAULT_RECORD_SELECT = `SELECT record_id AS recordId, record_type AS recordType,
      ciphertext, iv, version, updated_at AS updatedAt,
      updated_by AS updatedBy, deleted_at AS deletedAt
     FROM vault_records WHERE user_id = ?`;

  app.get("/api/vault/meta", ...vaultGuards, async (req, res) => {
    if (await vaultFlagBlocked(res)) return;
    const row = vaultMetaRow(req.user.id);
    if (!row) {
      return res.status(404).json({
        ok: false,
        code: "vault_not_found",
        error: "Trezor na serveru zatím není založený.",
      });
    }
    res.json({ ok: true, meta: vaultMetaJson(row) });
  });

  app.put("/api/vault/meta", ...vaultGuards, async (req, res) => {
    if (await vaultFlagBlocked(res)) return;
    const error = validateVaultMeta(req.body);
    if (error) return res.status(400).json({ ok: false, code: "invalid_vault_meta", error });
    const current = vaultMetaRow(req.user.id);
    if ((!current && req.body.baseVersion !== 0) || (current && current.version !== req.body.baseVersion)) {
      return res.status(409).json({
        ok: false,
        code: "vault_version_conflict",
        error: "Metadata trezoru mezitím změnilo jiné zařízení.",
        current: current ? vaultMetaJson(current) : null,
      });
    }
    const now = new Date().toISOString();
    const version = (current?.version ?? 0) + 1;
    db.prepare(
      `INSERT INTO vault_meta
         (user_id, wrapped_key_passphrase, wrapped_key_recovery, kdf_params,
          vault_schema_version, version, created_at, updated_at, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         wrapped_key_passphrase = excluded.wrapped_key_passphrase,
         wrapped_key_recovery = excluded.wrapped_key_recovery,
         kdf_params = excluded.kdf_params,
         vault_schema_version = excluded.vault_schema_version,
         version = excluded.version,
         updated_at = excluded.updated_at,
         updated_by = excluded.updated_by`,
    ).run(
      req.user.id,
      req.body.wrappedKeyPassphrase,
      req.body.wrappedKeyRecovery ?? null,
      JSON.stringify(req.body.kdfParams),
      req.body.vaultSchemaVersion,
      version,
      current?.createdAt ?? now,
      now,
      req.body.deviceId,
    );
    res.json({ ok: true, meta: vaultMetaJson(vaultMetaRow(req.user.id)) });
  });

  /** Smazání celého trezoru (meta + záznamy + párování). */
  app.delete("/api/vault/meta", ...vaultGuards, async (req, res) => {
    if (await vaultFlagBlocked(res)) return;
    const counts = deleteVaultData(db, req.user.id);
    logGdprAudit(db, req.user.id, req.user.email, "vault_deleted", `records:${counts.records}`);
    res.json({ ok: true, deleted: counts });
  });

  /** Manifest + data záznamů vč. tombstonů (ciphertext null). */
  app.get("/api/vault/records", ...vaultGuards, async (req, res) => {
    if (await vaultFlagBlocked(res)) return;
    const rows = db
      .prepare(`${VAULT_RECORD_SELECT} ORDER BY record_id`)
      .all(req.user.id);
    res.json({ ok: true, records: rows.map(vaultRecordJson) });
  });

  app.put("/api/vault/records/:id", ...vaultGuards, async (req, res) => {
    if (await vaultFlagBlocked(res)) return;
    const recordId = req.params.id;
    const error = validateVaultRecord(recordId, req.body);
    if (error) return res.status(400).json({ ok: false, code: "invalid_vault_record", error });
    if (!vaultMetaRow(req.user.id)) {
      return res.status(409).json({
        ok: false,
        code: "vault_not_found",
        error: "Nejdřív založte trezor (PUT /api/vault/meta).",
      });
    }
    const current = db
      .prepare(`${VAULT_RECORD_SELECT} AND record_id = ?`)
      .get(req.user.id, recordId);
    if ((!current && req.body.baseVersion !== 0) || (current && current.version !== req.body.baseVersion)) {
      return res.status(409).json({
        ok: false,
        code: "vault_version_conflict",
        error: "Záznam trezoru mezitím změnilo jiné zařízení.",
        current: current ? vaultRecordJson(current) : null,
      });
    }
    // Limity: aktivních záznamů, celkových řádků a celkové
    // velikosti ciphertextu na účet (dekódovaně přibližně
    // z délky base64).
    const stats = db
      .prepare(
        `SELECT COUNT(*) AS rowsTotal,
                SUM(CASE WHEN deleted_at IS NULL THEN 1 ELSE 0 END) AS active,
                SUM(CASE WHEN deleted_at IS NULL THEN LENGTH(ciphertext) ELSE 0 END) AS b64Chars
           FROM vault_records WHERE user_id = ?`,
      )
      .get(req.user.id);
    const wasActive = current && !current.deletedAt;
    const activeAfter = Number(stats.active ?? 0) + (wasActive ? 0 : 1);
    if (activeAfter > VAULT_LIMITS.maxRecords) {
      return res.status(413).json({
        ok: false,
        code: "vault_record_limit",
        error: `Trezor smí mít nejvýš ${VAULT_LIMITS.maxRecords} záznamů.`,
      });
    }
    if (!current && Number(stats.rowsTotal) >= VAULT_LIMITS.maxRows) {
      return res.status(413).json({
        ok: false,
        code: "vault_record_limit",
        error: "Trezor má příliš mnoho záznamů včetně smazaných.",
      });
    }
    const oldBytes = wasActive ? Math.floor((current.ciphertext.length * 3) / 4) : 0;
    const totalBytes =
      Math.floor((Number(stats.b64Chars ?? 0) * 3) / 4) -
      oldBytes +
      base64DecodedBytes(req.body.ciphertext);
    if (totalBytes > VAULT_LIMITS.maxTotalBytes) {
      return res.status(413).json({
        ok: false,
        code: "vault_size_limit",
        error: "Trezor překračuje celkový limit 8 MB na účet.",
      });
    }
    const now = new Date().toISOString();
    const version = (current?.version ?? 0) + 1;
    db.prepare(
      `INSERT INTO vault_records
         (user_id, record_id, record_type, ciphertext, iv, version, updated_at, updated_by, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)
       ON CONFLICT(user_id, record_id) DO UPDATE SET
         record_type = excluded.record_type,
         ciphertext = excluded.ciphertext,
         iv = excluded.iv,
         version = excluded.version,
         updated_at = excluded.updated_at,
         updated_by = excluded.updated_by,
         deleted_at = NULL`,
    ).run(
      req.user.id, recordId, req.body.recordType, req.body.ciphertext,
      req.body.iv, version, now, req.body.deviceId,
    );
    const row = db.prepare(`${VAULT_RECORD_SELECT} AND record_id = ?`).get(req.user.id, recordId);
    res.json({ ok: true, record: vaultRecordJson(row) });
  });

  /**
   * Smazání záznamu = tombstone: ciphertext i IV se smažou,
   * řádek s verzí zůstává, aby se záznam nevzkřísil ze starého
   * zařízení. baseVersion je nepovinná; když je uvedená a
   * nesedí, 409. Neexistující záznam tombstone založí.
   */
  app.delete("/api/vault/records/:id", ...vaultGuards, async (req, res) => {
    if (await vaultFlagBlocked(res)) return;
    const recordId = req.params.id;
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(recordId)) {
      return res.status(400).json({ ok: false, code: "invalid_vault_record", error: "Neplatné id záznamu trezoru." });
    }
    const deviceId = req.body?.deviceId ?? req.query?.deviceId;
    if (!isValidDeviceId(deviceId)) {
      return res.status(400).json({ ok: false, code: "invalid_device_id", error: "Neplatné id zařízení." });
    }
    const baseVersion = req.body?.baseVersion;
    if (baseVersion !== undefined && (!Number.isInteger(baseVersion) || baseVersion < 0)) {
      return res.status(400).json({ ok: false, code: "invalid_base_version", error: "baseVersion musí být celé číslo >= 0." });
    }
    const current = db
      .prepare(`${VAULT_RECORD_SELECT} AND record_id = ?`)
      .get(req.user.id, recordId);
    if (current && baseVersion !== undefined && current.version !== baseVersion) {
      return res.status(409).json({
        ok: false,
        code: "vault_version_conflict",
        error: "Záznam trezoru mezitím změnilo jiné zařízení.",
        current: vaultRecordJson(current),
      });
    }
    const now = new Date().toISOString();
    const version = (current?.version ?? 0) + 1;
    db.prepare(
      `INSERT INTO vault_records
         (user_id, record_id, record_type, ciphertext, iv, version, updated_at, updated_by, deleted_at)
       VALUES (?, ?, ?, '', '', ?, ?, ?, ?)
       ON CONFLICT(user_id, record_id) DO UPDATE SET
         ciphertext = '', iv = '', version = excluded.version,
         updated_at = excluded.updated_at, updated_by = excluded.updated_by,
         deleted_at = excluded.deleted_at`,
    ).run(
      req.user.id, recordId, current?.recordType ?? "deleted",
      version, now, deviceId, now,
    );
    const row = db.prepare(`${VAULT_RECORD_SELECT} AND record_id = ?`).get(req.user.id, recordId);
    res.json({ ok: true, record: vaultRecordJson(row) });
  });

  /**
   * Párování zařízení: odemčené zařízení uloží jednorázovou
   * šifrovanou zprávu (payload je ciphertext párovacího
   * tajemství/master klíče, server ji číst neumí), nové
   * zařízení ji po přihlášení jednou převezme (claim) —
   * payload se při převzetí smaže a podruhé už nejde získat.
   * Platnost minuty (výchozí 5, nejvýš 15).
   */
  app.post("/api/vault/pairing", ...vaultGuards, async (req, res) => {
    if (await vaultFlagBlocked(res)) return;
    const error = validateVaultPairing(req.body);
    if (error) return res.status(400).json({ ok: false, code: "invalid_vault_pairing", error });
    const active = db
      .prepare(
        `SELECT COUNT(*) AS n FROM vault_pairing
          WHERE user_id = ? AND claimed_at IS NULL AND expires_at > ?`,
      )
      .get(req.user.id, new Date().toISOString());
    if (Number(active.n) >= 10) {
      return res.status(429).json({ ok: false, error: "Příliš mnoho aktivních párování, zkuste to za chvíli." });
    }
    const ttl = req.body.ttlMinutes ?? VAULT_LIMITS.pairingDefaultTtlMinutes;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + ttl * 60 * 1000).toISOString();
    const id = newPairingId();
    db.prepare(
      `INSERT INTO vault_pairing (id, user_id, payload, created_at, expires_at, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(id, req.user.id, req.body.payload, now.toISOString(), expiresAt, req.body.deviceId);
    res.status(201).json({ ok: true, pairingId: id, expiresAt });
  });

  app.get("/api/vault/pairing/:id", ...vaultGuards, async (req, res) => {
    if (await vaultFlagBlocked(res)) return;
    const row = db
      .prepare(
        `SELECT id, created_at AS createdAt, expires_at AS expiresAt, claimed_at AS claimedAt
           FROM vault_pairing WHERE id = ? AND user_id = ?`,
      )
      .get(req.params.id, req.user.id);
    if (!row) return res.status(404).json({ ok: false, code: "pairing_not_found", error: "Párování nenalezeno." });
    const status = row.claimedAt
      ? "claimed"
      : row.expiresAt <= new Date().toISOString()
        ? "expired"
        : "pending";
    res.json({ ok: true, pairingId: row.id, status, createdAt: row.createdAt, expiresAt: row.expiresAt });
  });

  function claimPairing(req, res) {
    const nowIso = new Date().toISOString();
    let payload = null;
    db.exec("BEGIN");
    try {
      const row = db
        .prepare(
          `SELECT payload, expires_at AS expiresAt, claimed_at AS claimedAt
             FROM vault_pairing WHERE id = ? AND user_id = ?`,
        )
        .get(req.params.id, req.user.id);
      if (!row || row.claimedAt || row.expiresAt <= nowIso) {
        db.exec("ROLLBACK");
        return res.status(404).json({
          ok: false,
          code: "pairing_not_available",
          error: "Párování už není dostupné (převzaté, expirované, nebo neexistuje).",
        });
      }
      payload = row.payload;
      db.prepare(
        "UPDATE vault_pairing SET payload = '', claimed_at = ? WHERE id = ? AND claimed_at IS NULL",
      ).run(nowIso, req.params.id);
      db.exec("COMMIT");
    } catch (err) {
      try { db.exec("ROLLBACK"); } catch { /* transakce už skončila */ }
      throw err;
    }
    res.json({ ok: true, pairingId: req.params.id, payload });
  }
  app.post("/api/vault/pairing/:id/claim", ...vaultGuards, async (req, res) => {
    if (await vaultFlagBlocked(res)) return;
    claimPairing(req, res);
  });
  app.get("/api/vault/pairing/:id/claim", ...vaultGuards, async (req, res) => {
    if (await vaultFlagBlocked(res)) return;
    claimPairing(req, res);
  });

  // ── GDPR: export a smazání účtu (1.20.0) ──────────────────────
  // Obojí vyžaduje opětovné ověření (reauth) v okamžiku akce,
  // ne jen platnou session: heslo účtu v těle POST. Účet
  // založený přes Google má náhodné neznámé heslo a passkey
  // účet heslo nemusí znát — pro účty s propojeným Google
  // nebo passkey se proto přijme i platná session + opsání
  // e-mailu účtu (confirmEmail). To je slabší než heslo
  // (session + znalost e-mailu), proto se používá jen tam,
  // kde heslo reálně neexistuje/není známé; silnější cesta
  // (passkey assertion jako reauth) zatím není implementovaná
  // — NOT_VERIFIED, viz shrnutí verze.

  function reauthOk(req) {
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (password) {
      const row = db.prepare("SELECT password_hash AS hash FROM users WHERE id = ?").get(req.user.id);
      return row ? verifyPassword(password, row.hash) : false;
    }
    const confirmEmail =
      typeof req.body?.confirmEmail === "string" ? req.body.confirmEmail.trim().toLowerCase() : "";
    if (!confirmEmail || confirmEmail !== String(req.user.email).toLowerCase()) return false;
    try {
      const passkey = db
        .prepare("SELECT COUNT(*) AS n FROM passkey_credentials WHERE user_id = ?")
        .get(req.user.id);
      if (Number(passkey.n) > 0) return true;
    } catch { /* tabulka chybí */ }
    try {
      const google = db
        .prepare("SELECT COUNT(*) AS n FROM google_accounts WHERE user_id = ?")
        .get(req.user.id);
      if (Number(google.n) > 0) return true;
    } catch { /* tabulka chybí */ }
    return false;
  }
  function reauthRequired(res) {
    return res.status(403).json({
      ok: false,
      code: "reauth_required",
      error: "Pro tuto akci zadejte znovu heslo účtu (nebo potvrďte e-mail účtu u přihlášení přes Google/passkey).",
    });
  }

  app.get("/api/account/export", requireAuth, (_req, res) => {
    res.status(405).json({
      ok: false,
      code: "reauth_required",
      error: "Export vyžaduje opětovné ověření heslem: použijte POST /api/account/export s heslem v těle.",
    });
  });

  /**
   * Export všech údajů účtu (GDPR čl. 15/20): účet, souhlasy
   * vč. historie, sync dokumenty, trezor (metadata +
   * ciphertexty; dešifruje je jen fráze trezoru rodiče),
   * licence podle e-mailu, passkey/Google/ChatGPT jen
   * metadata. Nikdy hesla, hashe, session/reset tokeny ani
   * tokeny třetích stran. Dostupný i při vypnutých funkcích.
   */
  app.post(
    "/api/account/export",
    makeRateLimit(10, "account-export"),
    requireAuth,
    (req, res) => {
      if (!reauthOk(req)) return reauthRequired(res);
      const user = db
        .prepare(
          `SELECT id, email, role, created_at AS createdAt,
                  email_verified_at AS emailVerifiedAt,
                  terms_accepted_at AS termsAcceptedAt, terms_version AS termsVersion,
                  parent_guardian_declared_at AS parentGuardianDeclaredAt
             FROM users WHERE id = ?`,
        )
        .get(req.user.id);
      if (!user) return res.status(404).json({ ok: false, error: "Účet neexistuje." });
      const consentHistory = getConsentHistory(db, req.user.id);
      const syncDocuments = db
        .prepare(
          `SELECT doc_key AS docKey, doc_id AS docId, payload, version,
                  updated_at AS updatedAt, updated_by AS updatedBy
             FROM sync_documents WHERE user_id = ? ORDER BY doc_key`,
        )
        .all(req.user.id)
        .map((row) => {
          let payload = null;
          try { payload = JSON.parse(row.payload); } catch { payload = null; }
          return { ...row, payload };
        });
      const meta = vaultMetaRow(req.user.id);
      const vaultRecords = db
        .prepare(`${VAULT_RECORD_SELECT} ORDER BY record_id`)
        .all(req.user.id)
        .map(vaultRecordJson);
      let licenses = [];
      try {
        licenses = db
          .prepare(
            `SELECT license_id AS licenseId, product_id AS productId, edition, kind,
                    holder_name AS holderName, holder_email AS holderEmail,
                    entitlements, issued_at AS issuedAt, expires_at AS expiresAt,
                    revoked_at AS revokedAt
               FROM licenses WHERE lower(holder_email) = lower(?) ORDER BY issued_at`,
          )
          .all(user.email)
          .map((r) => {
            let entitlements = [];
            try { entitlements = JSON.parse(r.entitlements); } catch { entitlements = []; }
            return { ...r, entitlements };
          });
      } catch { licenses = []; }
      let passkeys = [];
      try {
        passkeys = db
          .prepare(
            `SELECT alg, transports, created_at AS createdAt, last_used_at AS lastUsedAt
               FROM passkey_credentials WHERE user_id = ? ORDER BY created_at`,
          )
          .all(req.user.id);
      } catch { passkeys = []; }
      let google = null;
      try {
        google =
          db
            .prepare("SELECT email, created_at AS createdAt FROM google_accounts WHERE user_id = ?")
            .get(req.user.id) ?? null;
      } catch { google = null; }
      let chatgpt = null;
      try {
        const row = db
          .prepare(
            "SELECT email, scope, expires_at AS expiresAt, updated_at AS updatedAt FROM chatgpt_tokens WHERE user_id = ?",
          )
          .get(req.user.id);
        chatgpt = row ? { linked: true, ...row } : null;
      } catch { chatgpt = null; }
      let volunteerAgreements = [];
      try {
        volunteerAgreements = db
          .prepare(
            `SELECT doc_version AS version, language, document_hash AS documentHash,
                    accepted_at AS acceptedAt, revoked_at AS revokedAt
               FROM volunteer_agreements WHERE user_id = ? ORDER BY id`,
          )
          .all(req.user.id);
      } catch { volunteerAgreements = []; }
      let volunteerRoles = [];
      try {
        volunteerRoles = db
          .prepare(
            `SELECT role, granted_at AS grantedAt, revoked_at AS revokedAt
               FROM volunteer_roles WHERE user_id = ? ORDER BY id`,
          )
          .all(req.user.id);
      } catch { volunteerRoles = []; }
      logGdprAudit(
        db, req.user.id, user.email, "account_export",
        `sync:${syncDocuments.length} vault:${vaultRecords.length}`,
      );
      res.json({
        ok: true,
        exportSchemaVersion: 1,
        exportedAt: new Date().toISOString(),
        account: { ...user, role: normalizeRole(user.role) },
        consents: { current: getConsentState(db, req.user.id), history: consentHistory },
        syncDocuments,
        vault: {
          meta: meta ? vaultMetaJson(meta) : null,
          records: vaultRecords,
          note: "Záznamy trezoru jsou šifrované; dešifrovat je umí jen vaše fráze trezoru nebo recovery kód. Server je číst neumí.",
        },
        licenses,
        volunteerAgreements,
        volunteerRoles,
        volunteerTraining: (() => { try {
          return db.prepare(
            `SELECT module, training_version AS trainingVersion, completed_at AS completedAt,
                    expires_at AS expiresAt FROM volunteer_training_records
              WHERE user_id = ? ORDER BY id`).all(req.user.id);
        } catch { return []; } })(),
        volunteerIdentityVerifications: (() => { try {
          return db.prepare(
            `SELECT method, verified_at AS verifiedAt, expires_at AS expiresAt
               FROM volunteer_identity_verifications WHERE user_id = ? ORDER BY id`).all(req.user.id);
        } catch { return []; } })(),
        loginMethods: { passkeys, google, chatgpt },
      });
    },
  );

  /**
   * Výmaz účtu a všech jeho dat ze serveru (GDPR čl. 17):
   * reauth heslem (nebo session + opsání e-mailu u Google/
   * passkey účtu) a vždy opsání e-mailu účtu. Maže sessions,
   * souhlasy vč. historie, sync dokumenty, celý trezor,
   * passkey/Google/ChatGPT propojení; licence na e-mail se
   * anonymizují. Zůstane jen GDPR audit bez obsahu
   * s pseudonymním otiskem (retence 3 roky) a anonymní
   * statistické souhrny bez vazby na účet.
   */
  app.post(
    "/api/account/delete",
    makeRateLimit(10, "account-delete"),
    requireAuth,
    (req, res) => {
      const confirmEmail =
        typeof req.body?.confirmEmail === "string" ? req.body.confirmEmail.trim().toLowerCase() : "";
      if (!confirmEmail || confirmEmail !== String(req.user.email).toLowerCase()) {
        return res.status(400).json({
          ok: false,
          code: "confirm_email_required",
          error: "Pro smazání účtu opište e-mail účtu do pole confirmEmail.",
        });
      }
      if (!reauthOk(req)) return reauthRequired(res);
      const counts = {
        sync: Number(
          db.prepare("SELECT COUNT(*) AS n FROM sync_documents WHERE user_id = ?").get(req.user.id).n,
        ),
        vault: Number(
          db.prepare("SELECT COUNT(*) AS n FROM vault_records WHERE user_id = ?").get(req.user.id).n,
        ),
      };
      db.exec("BEGIN");
      try {
        logGdprAudit(
          db, req.user.id, req.user.email, "account_delete",
          `sync:${counts.sync} vault:${counts.vault}`, true,
        );
        deleteUserData(db, req.user.id);
        db.exec("COMMIT");
      } catch (err) {
        try { db.exec("ROLLBACK"); } catch { /* transakce už skončila */ }
        throw err;
      }
      res.json({ ok: true, deleted: true });
    },
  );

  // ── Serverová cesta AI (1.16.0) ─────────────────────────────────

  /**
   * POST /api/ai/chat — autentizovaný požadavek (session rodiče)
   * + ověřený e-mail (SEC-022, 1.18.21: neověřená registrace nesmí
   * čerpat serverovou AI kvótu; 403 email_not_verified) + souhlas.
   * Server volá poskytovatele svým klíčem z env (nebo přes ChatGPT
   * účet), payload znovu rediguje a odpověď znovu validuje.
   * Obsah hovorů ani klíče se nelogují.
   */
  app.post("/api/ai/chat", requireAuth, requireVerifiedEmail, async (req, res) => {
    if (!(await isFeatureEnabledEffective(db, "serverAi"))) {
      return res.status(403).json({ ok: false, code: "feature_disabled", error: "Serverová cesta AI je dočasně vypnutá." });
    }
    if (!hasServerConsent(req.user.id)) {
      return res.status(403).json({ ok: false, error: "Serverová cesta vyžaduje souhlas zákonného zástupce." });
    }
    if (!aiRateLimit(req.user.id, res)) return;
    const error = isValidAiChat(req.body);
    if (error) return res.status(400).json({ ok: false, error });
    // P0 1.18.9: prompt staví server z allowlistu; klientský
    // systemPrompt (když ho starý klient pošle) se ignoruje.
    // P1-03: schválenou odpověď si server najde v katalogu podle
    // ID kroku (klient text neposílá) a význam odpovědi AI vůči
    // ní zvaliduje. Slovensky se význam nekontroluje (katalog je
    // český) — platí ekvivalent validace volného hovoru.
    const approvedReply =
      req.body.language === "sk"
        ? null
        : approvedReplyFor(req.body.scenarioId, req.body.stepId, req.body.optionIndex);
    const systemPrompt = buildServerSystemPrompt({
      personaId: req.body.personaId,
      line: req.body.line,
      language: req.body.language,
      approvedReply,
    });
    const history = redactHistoryForServer(req.body.history);
    /* Safety Core P0: deterministická brána před poskytovatelem.
       S1–S4 = pevná odpověď, AI se nevolá, kvóta se nečerpá,
       obsah se neloguje. Fail closed při chybě vyhodnocení. */
    let safetyVerdict = null;
    try {
      const childMessages = history.filter((m) => m.role === "user").map((m) => m.text);
      safetyVerdict = childMessages.some((m) => m.trim())
        ? evaluateSafetyCore(childMessages, req.body.language)
        : { action: "allow", reply: null, state: "S0" };
    } catch {
      return res.json({ ok: true, reply: SAFETY_FAIL_CLOSED_REPLY, safetyState: "S2" });
    }
    if (safetyVerdict.action !== "allow") {
      return res.json({ ok: true, reply: safetyVerdict.reply, safetyState: safetyVerdict.state });
    }
    let accessToken = null;
    if (req.body.provider === "chatgpt") {
      const tokens = getChatgptTokens(db, req.user.id, CHATGPT_TOKEN_KEY);
      if (!tokens || !hasPlanUsageScope(tokens.scope)) {
        return res.status(403).json({ ok: false, error: "ChatGPT účet není připojený nebo nemá povolené použití plánu." });
      }
      accessToken = tokens.accessToken;
      if (tokens.expired && tokens.refreshToken) {
        try {
          const refreshed = await refreshTokens({ refreshToken: tokens.refreshToken, clientId: tokens.clientId });
          storeChatgptTokens(db, req.user.id, refreshed, tokens.clientId, CHATGPT_TOKEN_KEY);
          accessToken = refreshed.access_token;
        } catch {
          return res.status(502).json({ ok: false, error: "Obnovení ChatGPT tokenu selhalo — připojte účet znovu." });
        }
      }
    }
    try {
      const reply = await callProvider(req.body.provider, systemPrompt, history, {
        chatgptAccessToken: accessToken,
      });
      const check = validateServerReply(reply, approvedReply);
      if (!check.ok) {
        return res.status(502).json({ ok: false, error: "Odpověď AI neprošla kontrolou." });
      }
      res.json({ ok: true, reply });
    } catch (err) {
      const status = typeof err?.httpStatus === "number" ? err.httpStatus : 502;
      const message =
        status === 429
          ? "Vyčerpali jste limit poskytovatele AI — zkuste to později."
          : "Serverový AI dispečer teď neodpovídá.";
      res.status(status).json({ ok: false, error: message });
    }
  });

  // ── Sign in with ChatGPT (1.16.0) ───────────────────────────────

  /** Stav připojení ChatGPT účtu. */
  app.get("/api/oauth/chatgpt/status", requireAuth, (req, res) => {
    const tokens = getChatgptTokens(db, req.user.id, CHATGPT_TOKEN_KEY);
    res.json({
      ok: true,
      // UCET-025: připojení zatím není dostupné (OpenAI přístup
      // nezpřístupnilo) — klient tlačítko drží vypnuté.
      available: false,
      connected: !!tokens && hasPlanUsageScope(tokens.scope),
      email: tokens?.email ?? null,
    });
  });

  /**
   * Vrátí authorize URL + uloží PKCE/state pro callback.
   * První registrace: client_id=dynamic_agent_client; příště se
   * použije vydané client_id z DB.
   */
  // Připojení ChatGPT účtu jen k ověřenému účtu (1.18.17) —
  // stejně jako passkey, tokeny nesmí zůstat na neověřené
  // registraci na cizí e-mail.
  app.get("/api/oauth/chatgpt/authorize", requireAuth, requireVerifiedEmail, (_req, res) => {
    // UCET-025: OpenAI zatím nezpřístupnilo Sign in with ChatGPT
    // pro tuto aplikaci (žádost odeslána 12. 12. 2026, rozšíření
    // plánováno na začátek 4. čtvrtletí). Tok se vůbec nespouští —
    // poctivé odmítnutí místo rozbitého redirect_uri. Po schválení
    // se sem vrátí původní PKCE tok ze server/chatgpt.mjs.
    return res.status(503).json({
      ok: false,
      code: "chatgpt_not_available",
      error:
        "Připojení ChatGPT účtu zatím není dostupné. OpenAI zatím nezpřístupnilo Sign in with ChatGPT pro naši aplikaci; žádost jsme odeslali 12. 12. 2026 a rozšíření přístupu je plánováno na začátek 4. čtvrtletí. AI dispečer mezitím funguje přes jiného poskytovatele.",
    });
  });

  /**
   * Callback z OpenAI: ověří state, vymění kód za tokeny (bez
   * client secret), ověří ID token proti JWKS a tokeny uloží.
   * Vrátí jednoduchou HTML stránku (okno se otevřelo z nastavení).
   * ODCHYLKA: oficiální open-source postup počítá s loopback
   * callbackem na 127.0.0.1; hostovaný callback vyžaduje schválení
   * OpenAI (limited trial) — viz DEPLOY-1.17.0.md.
   */
  app.get("/api/oauth/chatgpt/callback", async (req, res) => {
    const { code, state, client_id: callbackClientId, error } = req.query;
    const fail = (message) =>
      res.status(400).send(
        `<html><body><h1>Připojení ChatGPT se nezdařilo</h1><p>${escapeHtml(message)}</p><p>Okno můžete zavřít.</p></body></html>`,
      );
    if (error) return fail(`OpenAI vrátilo chybu: ${String(error)}`);
    if (typeof code !== "string" || typeof state !== "string") {
      return fail("Chybí kód nebo stav z OpenAI.");
    }
    const pending = db.prepare("SELECT * FROM oauth_states WHERE state = ?").get(state);
    if (!pending) return fail("Neplatný nebo vypršelý stav přihlášení.");
    if (Date.now() - new Date(`${pending.created_at}Z`).getTime() > 10 * 60 * 1000) {
      db.prepare("DELETE FROM oauth_states WHERE state = ?").run(state);
      return fail("Přihlášení vypršelo — zkuste to znovu.");
    }
    // Vydané client_id z callbacku musí souhlasit s uloženým (nová
    // registrace ho dodá poprvé — pak se uloží).
    const clientId =
      pending.client_id === "dynamic_agent_client"
        ? typeof callbackClientId === "string" && callbackClientId
          ? callbackClientId
          : null
        : pending.client_id;
    if (!clientId) return fail("Registrace je neúplná — OpenAI nevrátilo client_id.");
    if (pending.client_id !== "dynamic_agent_client" && callbackClientId && callbackClientId !== pending.client_id) {
      return fail("Callback vrátil jiné client_id než přihlášení.");
    }
    db.prepare("DELETE FROM oauth_states WHERE state = ?").run(state);
    try {
      const tokenResponse = await exchangeCode({
        code,
        codeVerifier: pending.code_verifier,
        redirectUri: pending.redirect_uri,
        clientId,
      });
      if (tokenResponse.id_token) {
        const payload = await verifyIdToken(tokenResponse.id_token, {
          nonce: pending.nonce,
          clientId,
        });
        tokenResponse.email = payload.email ?? tokenResponse.email;
      }
      if (!hasPlanUsageScope(tokenResponse.scope ?? "")) {
        return fail("Účet nemá povolené použití ChatGPT plánu (chybí scope chatgpt.tokens.use.direct).");
      }
      storeChatgptTokens(db, pending.user_id, tokenResponse, clientId, CHATGPT_TOKEN_KEY);
      res.send(
        `<html><body><h1>ChatGPT účet připojený</h1><p>Můžete zavřít toto okno a vrátit se do aplikace — stav se obnoví při dalším otevření nastavení.</p></body></html>`,
      );
    } catch (err) {
      fail(err instanceof Error ? err.message : "Výměna kódu selhala.");
    }
  });

  /** Ruční obnovení ChatGPT tokenu. */
  app.post("/api/oauth/chatgpt/refresh", requireAuth, async (req, res) => {
    const tokens = getChatgptTokens(db, req.user.id, CHATGPT_TOKEN_KEY);
    if (!tokens?.refreshToken) {
      return res.status(404).json({ ok: false, error: "ChatGPT účet není připojený." });
    }
    try {
      const refreshed = await refreshTokens({ refreshToken: tokens.refreshToken, clientId: tokens.clientId });
      storeChatgptTokens(db, req.user.id, refreshed, tokens.clientId, CHATGPT_TOKEN_KEY);
      res.json({ ok: true });
    } catch {
      res.status(502).json({ ok: false, error: "Obnovení tokenu selhalo — připojte účet znovu." });
    }
  });

  /** Odpojení ChatGPT účtu (smaže tokeny ze serveru). */
  app.post("/api/oauth/chatgpt/disconnect", requireAuth, (req, res) => {
    deleteChatgptTokens(db, req.user.id);
    res.json({ ok: true });
  });

  app.use((_req, res) => res.status(404).json({ ok: false, error: "Neznámá cesta." }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err?.type === "entity.parse.failed") {
      return res.status(400).json({ ok: false, error: "Neplatný JSON." });
    }
    if (err?.type === "entity.too.large") {
      return res.status(413).json({ ok: false, error: "Požadavek je příliš velký." });
    }
    res.status(500).json({ ok: false, error: "Chyba serveru." });
  });

  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const app = createApp();
  app.listen(PORT, HOST, () => {
    console.log(`Malý záchranář — backend ${APP_VERSION} běží na http://${HOST}:${PORT}`);
    console.log(`Databáze: ${join(DATA_DIR, "maly-zachranar.db")}`);
    console.log(`Správa podnětů: ${ADMIN_TOKEN ? "zapnutá (ADMIN_TOKEN nastavený)" : "VYPNUTÁ — nastav ADMIN_TOKEN v .env"}`);
    for (const warning of mailConfig.warnings) console.warn(`Varování: ${warning}`);
    warnIfProductionWithoutControl();
    if (!isValidChatgptTokenKey(CHATGPT_TOKEN_KEY)) {
      // SEC-061: varování bez hodnoty klíče.
      console.warn(
        "Varování: CHATGPT_TOKEN_KEY není nastavený nebo není platný (64 hex znaků) — připojení ChatGPT účtu je vypnuté a tokeny se neukládají ani nepoužívají.",
      );
    }
    console.log(
      `Odesílání e-mailů: ${mailer.enabled ? "zapnuté (SMTP nastavené)" : "vypnuté — pro reset hesla a upozornění nastav SMTP_HOST a SMTP_FROM v .env"}`,
    );
  });
}
