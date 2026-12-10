/**
 * Malý záchranář — backend pro anonymní statistiky a podněty rodičů (1.15.0).
 *
 * Malý projekt: Node + Express + SQLite (vestavěný node:sqlite, žádná
 * nativní závislost). Žádná placená služba, žádná data třetích stran.
 *
 * Co se ukládá:
 * - Anonymní události: typ (visit / training_started / training_completed /
 *   apk_download), volitelně id scénáře, verze aplikace. Žádná jména,
 *   adresy, IP adresy ani identifikátory zařízení se neukládají.
 * - Podněty rodičů: text, nepovinný kontakt, souhlas se zveřejněním,
 *   stav (pending / approved / rejected). Kontakt se NIKDY nevrací
 *   ve veřejném výpisu. Veřejně se ukáže jen schválený podnět.
 *
 * Prostředí (.env, nikdy do Gitu):
 *   PORT        port, na kterém backend poslouchá (výchozí 3001)
 *   HOST        adresa (výchozí 127.0.0.1 — jen lokálně, ven ho pouští Caddy)
 *   DATA_DIR    adresář pro SQLite soubor (výchozí ./data)
 *   ADMIN_TOKEN token pro schvalování podnětů (hlavička x-admin-token);
 *               když není nastavený, jsou admin endpointy vypnuté (503)
 */
import express from "express";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, existsSync, readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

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

const PORT = Number(process.env.PORT ?? "3001");
const HOST = process.env.HOST ?? "127.0.0.1";
const DATA_DIR = process.env.DATA_DIR ?? join(root, "data");
const ADMIN_TOKEN = process.env.ADMIN_TOKEN ?? "";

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
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_events_type ON events(type);
  CREATE INDEX IF NOT EXISTS idx_events_scenario ON events(scenario_id);
  CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback(status);
`);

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

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));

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
    const result = db.prepare("UPDATE feedback SET status = 'approved' WHERE id = ? AND status = 'pending'").run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ ok: false, error: "Podnět nenalezen nebo už vyřízený." });
    res.json({ ok: true });
  });

  app.post("/api/feedback/:id/reject", requireAdmin, (req, res) => {
    const result = db.prepare("UPDATE feedback SET status = 'rejected' WHERE id = ? AND status = 'pending'").run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ ok: false, error: "Podnět nenalezen nebo už vyřízený." });
    res.json({ ok: true });
  });

  /** Čekající podněty — jen pro Jiřího (moderace z Termuxu). */
  app.get("/api/feedback/pending", requireAdmin, (_req, res) => {
    const rows = db
      .prepare("SELECT id, text, contact, created_at AS createdAt FROM feedback WHERE status = 'pending' ORDER BY id ASC")
      .all();
    res.json({ feedback: rows });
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
    console.log(`Malý záchranář — backend 1.15.0 běží na http://${HOST}:${PORT}`);
    console.log(`Databáze: ${join(DATA_DIR, "maly-zachranar.db")}`);
    console.log(`Správa podnětů: ${ADMIN_TOKEN ? "zapnutá (ADMIN_TOKEN nastavený)" : "VYPNUTÁ — nastav ADMIN_TOKEN v .env"}`);
  });
}
