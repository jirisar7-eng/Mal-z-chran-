/**
 * Bezpečně se Samem — backend pro anonymní statistiky a podněty rodičů (1.15.0,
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
 * - Podněty rodičů: text, nepovinný kontakt, souhlas se zveřejněním,
 *   stav (pending / approved / rejected). Kontakt se NIKDY nevrací
 *   ve veřejném výpisu a po vyřízení podnětu (schválení/zamítnutí)
 *   se smaže. Schválený podnět se uchovává nejvýš 1 rok, zamítnutý
 *   se maže do 30 dnů. Veřejně se ukáže jen schválený podnět.
 *
 * Prostředí (.env, nikdy do Gitu):
 *   PORT        port, na kterém backend poslouchá (výchozí 3001)
 *   HOST        adresa (výchozí 127.0.0.1 — jen lokálně, ven ho pouští důvěryhodná proxy)
 *   DATA_DIR    adresář pro SQLite soubor (výchozí ./data)
 *   ADMIN_TOKEN token pro schvalování podnětů a správu ticketů (hlavička x-admin-token);
 *               když není nastavený, jsou admin endpointy vypnuté (503)
 *   APK_URL     adresa aktuální APK pro kontrolu aktualizací v Androidu
 *               (výchozí https://zachranar.tatovacesta.cz/maly-zachranar-<verze>.apk)
 *   APP_CHANGELOG krátké shrnutí aktuální verze pro kontrolu aktualizací
 *   GROQ_API_KEY / OPENROUTER_API_KEY / GEMINI_API_KEY
 *               serverové klíče pro serverovou cestu AI (1.16.0); bez
 *               klíče daný poskytovatel na serveru neběží
 *   CHATGPT_REDIRECT_URI callback pro Sign in with ChatGPT (1.16.0),
 *               např. https://zachranar.tatovacesta.cz/api/oauth/chatgpt/callback
 *   CHATGPT_TOKEN_KEY 64 hex znaků pro šifrování ChatGPT tokenů v DB
 *               (1.16.0); bez něj se tokeny ukládají jako text v lokální DB
 *   CHATGPT_MODEL model pro Responses API (1.16.0); prázdné = první
 *               model z katalogu účtu (GET /v1/models)
 *   GROQ_API_BASE / OPENROUTER_API_BASE / GEMINI_API_BASE
 *               jen pro testy — přepíše base URL poskytovatele
 *
 * Verze pro kontrolu aktualizací (GET /api/version, 1.15.5): čte se
 * z package.json (version + versionCode) — při vydání nové verze se
 * zvedne spolu s webem a Androidem.
 *
 * Za důvěryhodnou proxy (1.15.4): `trust proxy` platí jen pro
 * důvěryhodnou proxy — loopback a privátní sítě. Rate limit pak vidí
 * skutečnou IP klienta z X-Forwarded-For, ne IP proxy.
 */
import { randomBytes } from "node:crypto";
import express from "express";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, existsSync, readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createAuthTables,
  createResetToken,
  createSession,
  deleteResetToken,
  deleteSession,
  deleteUserData,
  getResetTokenUser,
  getSessionUser,
  hashPassword,
  isValidEmail,
  verifyPassword,
} from "./server/auth.mjs";
import {
  callProvider,
  redactForServer,
  redactHistoryForServer,
  validateServerReply,
} from "./server/aiServer.mjs";
import {
  SIWC_RESOURCE,
  SIWC_SCOPE,
  buildAuthorizeUrl,
  codeChallengeS256,
  createChatgptTables,
  deleteChatgptTokens,
  exchangeCode,
  getChatgptTokens,
  getHostId,
  hasPlanUsageScope,
  newCodeVerifier,
  refreshTokens,
  storeChatgptTokens,
  verifyIdToken,
} from "./server/chatgpt.mjs";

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
const APK_URL =
  process.env.APK_URL ?? `https://zachranar.tatovacesta.cz/maly-zachranar-${APP_VERSION}.apk`;
const APP_CHANGELOG = process.env.APP_CHANGELOG ?? "";

const PORT = Number(process.env.PORT ?? "3001");
const HOST = process.env.HOST ?? "127.0.0.1";
const DATA_DIR = process.env.DATA_DIR ?? join(root, "data");
const ADMIN_TOKEN = process.env.ADMIN_TOKEN ?? "";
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

// Tabulky pro účty rodičů, souhlas a ChatGPT (1.16.0).
createAuthTables(db);
createChatgptTables(db);

/**
 * Retence (1.15.4) — jak dlouho se co uchovává, pak se maže:
 * - schválený podnět: 365 dnů od odeslání,
 * - zamítnutý podnět: 30 dnů od odeslání,
 * - anonymní událost: 730 dnů (2 roky) od vzniku.
 * Čekající podněty (pending) se automaticky nemažou — rozhoduje o nich
 * člověk. Kontakt se maže hned při vyřízení podnětu (viz approve/reject).
 */
export const RETENTION_DAYS = {
  feedbackApproved: 365,
  feedbackRejected: 30,
  events: 730,
};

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
  const events = database
    .prepare("DELETE FROM events WHERE created_at < ?")
    .run(iso(RETENTION_DAYS.events));
  return {
    feedbackApproved: Number(approved.changes),
    feedbackRejected: Number(rejected.changes),
    events: Number(events.changes),
  };
}

// Retence se vymáhá při každém startu serveru (1.15.4).
purgeExpired();

export const EVENT_TYPES = ["visit", "training_started", "training_completed", "apk_download"];
export const SCENARIO_IDS = [
  "pozar", "uraz", "bezvedomi", "ztraceny", "nehoda",
  "cizinec", "popalenina", "krvaceni", "plyn", "rodic-nedoma",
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
  if (body.publishConsent !== true) {
    return "Odeslání podnětu vyžaduje souhlas se zveřejněním po schválení.";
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

/** Jednoduchý rate limit v paměti: max. N zápisů za minutu z jedné IP. */
const WRITE_LIMIT = 30;
const WINDOW_MS = 60_000;
const hits = new Map();
function rateLimit(req, res, next) {
  const ip = req.ip ?? "unknown";
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (list.length > WRITE_LIMIT) {
    return res.status(429).json({ ok: false, error: "Příliš mnoho požadavků, zkuste to za chvíli." });
  }
  next();
}

/** Rate limit serverové AI (1.16.0): max. 20 hovorů za minutu na uživatele. */
const AI_LIMIT = 20;
const aiHits = new Map();
function aiRateLimit(userId, res) {
  const now = Date.now();
  const list = (aiHits.get(userId) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  aiHits.set(userId, list);
  if (list.length > AI_LIMIT) {
    res.status(429).json({ ok: false, error: "Příliš mnoho dotazů na AI, zkuste to za chvíli." });
    return false;
  }
  return true;
}

/** Náhodný token pro OAuth state/nonce (1.16.0). */
function randomToken() {
  return randomBytes(32).toString("base64url");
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
  if (typeof body.systemPrompt !== "string" || body.systemPrompt.length === 0 || body.systemPrompt.length > 4000) {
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
  return null;
}

/**
 * Důvěryhodná proxy (1.15.4, nález P1): důvěryhodná proxy je jediná
 * proxy před backendem. Důvěřujeme jen jí — tj. jen když je přímý
 * protějšek spojení na loopbacku nebo v privátní síti (interní síť,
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

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", isTrustedProxy);
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));

  /**
   * Verze aktuálního vydání pro automatické aktualizace (1.15.5).
   * Android při startu porovná versionCode s nainstalovanou verzí
   * a při vyšší verzi nabídne stažení APK z apkUrl. Instalaci pak
   * musí uživatel potvrdit v systémovém instalátoru (sideload nejde
   * plně tiše) — klient to tak uvádí ve výzvě i v nápovědě.
   */
  app.get("/api/version", (_req, res) =>
    res.json({
      version: APP_VERSION,
      versionCode: APP_VERSION_CODE,
      apkUrl: APK_URL,
      changelog: APP_CHANGELOG,
    }),
  );

  app.post("/api/stats/event", rateLimit, (req, res) => {
    const error = isValidEvent(req.body);
    if (error) return res.status(400).json({ ok: false, error });
    db.prepare("INSERT INTO events (type, scenario_id, app_version) VALUES (?, ?, ?)").run(
      req.body.type,
      req.body.scenarioId ?? null,
      req.body.appVersion,
    );
    res.status(202).json({ ok: true });
  });

  app.get("/api/stats/summary", (_req, res) => {
    const counts = db.prepare("SELECT type, COUNT(*) AS n FROM events GROUP BY type").all();
    const byType = Object.fromEntries(counts.map((r) => [r.type, r.n]));
    const byScenario = db
      .prepare(
        `SELECT scenario_id AS scenarioId,
                SUM(CASE WHEN type = 'training_started' THEN 1 ELSE 0 END) AS started,
                SUM(CASE WHEN type = 'training_completed' THEN 1 ELSE 0 END) AS completed
           FROM events WHERE scenario_id IS NOT NULL GROUP BY scenario_id`,
      )
      .all()
      .map((r) => ({ scenarioId: r.scenarioId, started: r.started, completed: r.completed }));
    const updated = db.prepare("SELECT MAX(created_at) AS m FROM events").get();
    res.json({
      visits: byType.visit ?? 0,
      trainingsStarted: byType.training_started ?? 0,
      trainingsCompleted: byType.training_completed ?? 0,
      apkDownloads: byType.apk_download ?? 0,
      byScenario,
      updatedAt: updated?.m ?? null,
    });
  });

  app.post("/api/feedback", rateLimit, (req, res) => {
    const error = isValidFeedback(req.body);
    if (error) return res.status(400).json({ ok: false, error });
    const contact = typeof req.body.contact === "string" && req.body.contact.trim() !== ""
      ? req.body.contact.trim()
      : null;
    const result = db
      .prepare("INSERT INTO feedback (text, contact, publish_consent) VALUES (?, ?, 1)")
      .run(req.body.text.trim(), contact);
    res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
  });

  /** Veřejný výpis: jen schválené podněty, bez kontaktu. */
  app.get("/api/feedback", (_req, res) => {
    const rows = db
      .prepare("SELECT id, text, created_at AS createdAt FROM feedback WHERE status = 'approved' ORDER BY id DESC LIMIT 100")
      .all();
    res.json({ feedback: rows });
  });

  function requireAdmin(req, res, next) {
    if (!ADMIN_TOKEN) {
      return res.status(503).json({ ok: false, error: "Správa podnětů není na serveru zapnutá." });
    }
    if (req.get("x-admin-token") !== ADMIN_TOKEN) {
      return res.status(401).json({ ok: false, error: "Neplatný token." });
    }
    next();
  }

  app.post("/api/feedback/:id/approve", requireAdmin, (req, res) => {
    const result = db
      .prepare(
        "UPDATE feedback SET status = 'approved', decided_at = datetime('now'), contact = NULL WHERE id = ? AND status = 'pending'",
      )
      .run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ ok: false, error: "Podnět nenalezen nebo už vyřízený." });
    res.json({ ok: true });
  });

  app.post("/api/feedback/:id/reject", requireAdmin, (req, res) => {
    const result = db
      .prepare(
        "UPDATE feedback SET status = 'rejected', decided_at = datetime('now'), contact = NULL WHERE id = ? AND status = 'pending'",
      )
      .run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ ok: false, error: "Podnět nenalezen nebo už vyřízený." });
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
    res.json({ ok: true });
  });

  /** Ruční spuštění retence (1.15.4) — smaže prošlé záznamy, vrátí počty. */
  app.post("/api/admin/purge", requireAdmin, (_req, res) => {
    res.json({ ok: true, purged: purgeExpired() });
  });

  /** Čekající podněty — jen pro Jiřího (moderace z Termuxu). */
  app.get("/api/feedback/pending", requireAdmin, (_req, res) => {
    const rows = db
      .prepare("SELECT id, text, contact, created_at AS createdAt FROM feedback WHERE status = 'pending' ORDER BY id ASC")
      .all();
    res.json({ feedback: rows });
  });

  // ── Kontaktní tickety (1.18.4) ──────────────────────────────────
  // Soukromá pošta od rodičů (chyba / dotaz / nápad): na rozdíl od
  // podnětů se nikdy nezveřejňuje. E-mail je povinný (jinak nejde
  // odpovědět) a po vyřízení ticketu se z databáze smaže, text
  // zůstává pro evidenci. Žádná e-mailová upozornění — není SMTP.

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
    res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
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
            .prepare("UPDATE tickets SET status = 'resolved', email = NULL WHERE id = ?")
            .run(req.params.id)
        : db.prepare("UPDATE tickets SET status = ? WHERE id = ?").run(status, req.params.id);
    if (result.changes === 0) return res.status(404).json({ ok: false, error: "Ticket nenalezen." });
    res.json({ ok: true });
  });

  /** Smazání ticketu — jen pro Jiřího (výmaž na žádost, GDPR čl. 17). */
  app.delete("/api/tickets/:id", requireAdmin, (req, res) => {
    const result = db.prepare("DELETE FROM tickets WHERE id = ?").run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ ok: false, error: "Ticket nenalezen." });
    res.json({ ok: true });
  });

  // ── Účty rodičů a souhlas (1.16.0) ──────────────────────────────

  /** Registrace rodiče: e-mail + heslo (min. 8 znaků). Heslo jen jako scrypt hash. */
  app.post("/api/auth/register", (req, res) => {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!isValidEmail(email)) return res.status(400).json({ ok: false, error: "Neplatná e-mailová adresa." });
    if (password.length < 8) return res.status(400).json({ ok: false, error: "Heslo musí mít aspoň 8 znaků." });
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) return res.status(409).json({ ok: false, error: "Účet s tímto e-mailem už existuje." });
    const result = db
      .prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)")
      .run(email, hashPassword(password));
    const token = createSession(db, Number(result.lastInsertRowid));
    res.status(201).json({ ok: true, token, email });
  });

  /** Přihlášení rodiče. Špatný e-mail i heslo hlásí stejně (neprozradit, co existuje). */
  app.post("/api/auth/login", (req, res) => {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const row = db.prepare("SELECT id AS id, email AS email, password_hash AS hash FROM users WHERE email = ?").get(email);
    if (!row || !verifyPassword(password, row.hash)) {
      return res.status(401).json({ ok: false, error: "Nesprávný e-mail nebo heslo." });
    }
    const token = createSession(db, row.id);
    res.json({ ok: true, token, email: row.email });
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
    res.json({
      ok: true,
      email: req.user.email,
      serverConsent: hasServerConsent(req.user.id),
      chatgptConnected: !!chatgpt && hasPlanUsageScope(chatgpt.scope),
    });
  });

  /**
   * Požadavek na reset hesla (1.16.0). POCTIVĚ: odeslání e-mailu
   * zatím neběží (není SMTP) — požadavek se jen zapíše a odkaz
   * přijde, až bude odesílání nastavené. Odpověď nikdy neprozradí,
   * jestli účet existuje.
   */
  app.post("/api/auth/reset-request", (req, res) => {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (isValidEmail(email)) {
      const row = db.prepare("SELECT id AS id FROM users WHERE email = ?").get(email);
      if (row) createResetToken(db, row.id);
    }
    res.json({
      ok: true,
      message: "Požadavek uložen. Odkaz na reset zatím e-mailem nechodí — přijde, až bude nastavené odesílání e-mailů.",
    });
  });

  /** Dokončení resetu hesla tokenem (funguje, jakmile se token k rodiči dostane). */
  app.post("/api/auth/reset", (req, res) => {
    const token = typeof req.body?.token === "string" ? req.body.token : "";
    const password = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
    if (password.length < 8) return res.status(400).json({ ok: false, error: "Heslo musí mít aspoň 8 znaků." });
    const userId = getResetTokenUser(db, token);
    if (!userId) return res.status(400).json({ ok: false, error: "Neplatný nebo vypršelý odkaz." });
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(password), userId);
    deleteResetToken(db, token);
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
    res.json({ ok: true });
  });

  /** Souhlas zákonného zástupce se serverovým hovorem/ukládáním. */
  app.post("/api/consent", requireAuth, (req, res) => {
    if (typeof req.body?.consent !== "boolean") {
      return res.status(400).json({ ok: false, error: "Souhlas musí být true nebo false." });
    }
    db.prepare(
      `INSERT INTO consents (user_id, server_storage, updated_at) VALUES (?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET server_storage = excluded.server_storage, updated_at = datetime('now')`,
    ).run(req.user.id, req.body.consent ? 1 : 0);
    res.json({ ok: true, consent: req.body.consent });
  });

  app.get("/api/consent", requireAuth, (req, res) => {
    res.json({ ok: true, consent: hasServerConsent(req.user.id) });
  });

  /** Výmaz účtu a všech jeho dat ze serveru (odvolání souhlasu + GDPR čl. 17). */
  app.post("/api/account/delete", requireAuth, (req, res) => {
    deleteUserData(db, req.user.id);
    res.json({ ok: true });
  });

  // ── Serverová cesta AI (1.16.0) ─────────────────────────────────

  /**
   * POST /api/ai/chat — autentizovaný požadavek (session rodiče)
   * + souhlas. Server volá poskytovatele svým klíčem z env (nebo
   * přes ChatGPT účet), payload znovu rediguje a odpověď znovu
   * validuje. Obsah hovorů ani klíče se nelogují.
   */
  app.post("/api/ai/chat", requireAuth, async (req, res) => {
    if (!hasServerConsent(req.user.id)) {
      return res.status(403).json({ ok: false, error: "Serverová cesta vyžaduje souhlas zákonného zástupce." });
    }
    if (!aiRateLimit(req.user.id, res)) return;
    const error = isValidAiChat(req.body);
    if (error) return res.status(400).json({ ok: false, error });
    const systemPrompt = redactForServer(req.body.systemPrompt);
    const history = redactHistoryForServer(req.body.history);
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
      const check = validateServerReply(reply);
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
      connected: !!tokens && hasPlanUsageScope(tokens.scope),
      email: tokens?.email ?? null,
    });
  });

  /**
   * Vrátí authorize URL + uloží PKCE/state pro callback.
   * První registrace: client_id=dynamic_agent_client; příště se
   * použije vydané client_id z DB.
   */
  app.get("/api/oauth/chatgpt/authorize", requireAuth, (req, res) => {
    const tokens = getChatgptTokens(db, req.user.id, CHATGPT_TOKEN_KEY);
    const state = randomToken();
    const nonce = randomToken();
    const codeVerifier = newCodeVerifier();
    const clientId = tokens?.clientId ?? "dynamic_agent_client";
    db.prepare(
      "INSERT INTO oauth_states (state, user_id, code_verifier, nonce, redirect_uri, client_id) VALUES (?, ?, ?, ?, ?, ?)",
    ).run(state, req.user.id, codeVerifier, nonce, CHATGPT_REDIRECT_URI, clientId);
    const authorizeUrl = buildAuthorizeUrl({
      clientId,
      hostId: getHostId(db),
      redirectUri: CHATGPT_REDIRECT_URI,
      state,
      nonce,
      codeChallenge: codeChallengeS256(codeVerifier),
      idTokenHint: tokens?.idToken ?? undefined,
    });
    res.json({ ok: true, authorizeUrl });
  });

  /**
   * Callback z OpenAI: ověří state, vymění kód za tokeny (bez
   * client secret), ověří ID token proti JWKS a tokeny uloží.
   * Vrátí jednoduchou HTML stránku (okno se otevřelo z nastavení).
   * ODCHYLKA: oficiální open-source postup počítá s loopback
   * callbackem na 127.0.0.1; hostovaný callback vyžaduje schválení
   * OpenAI (limited trial).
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
    res.status(500).json({ ok: false, error: "Chyba serveru." });
  });

  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const app = createApp();
  app.listen(PORT, HOST, () => {
    console.log(`Bezpečně se Samem — backend 1.18.7 běží na http://${HOST}:${PORT}`);
    console.log(`Databáze: ${join(DATA_DIR, "maly-zachranar.db")}`);
    console.log(`Správa podnětů: ${ADMIN_TOKEN ? "zapnutá (ADMIN_TOKEN nastavený)" : "VYPNUTÁ — nastav ADMIN_TOKEN v .env"}`);
  });
}
