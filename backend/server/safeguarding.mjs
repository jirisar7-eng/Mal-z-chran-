/**
 * Safeguarding dobrovolníků + evidence souhlasu rodiče.
 *
 * Zásady (návrh k odborné a právní revizi, ne schválený stav):
 * - Žádná dobrovolnická role neopravňuje ke kontaktu s dítětem.
 *   Soukromý kontakt s dítětem (zprávy, hovory, schůzky, žádosti
 *   o fotografie/adresu/osobní údaje, komunikace mimo schválené
 *   kanály projektu) je zakázaný pro všechny role bez výjimky.
 *   Role pracují jen s obsahem, podněty rodičů a tickety dospělých
 *   v rozsahu RBAC (volunteerAdmin.mjs).
 * - Přístup podle role vyžaduje školení s platností 12 měsíců;
 *   role s přístupem k osobním údajům dospělých (moderator/admin)
 *   navíc ověření totožnosti koordinátorem. Eviduje se jen modul,
 *   verze školení, čas a kdo záznam pořídil — nikdy kopie dokladu,
 *   číslo dokladu ani výpis z rejstříku trestů. Protože role nemají
 *   přímý ani pravidelný kontakt s dětmi, výpis pro práci s dětmi
 *   (dětský certifikát, účinnost 1. 1. 2027) se nevyžaduje; kdyby
 *   se rozsah role na kontakt s dětmi změnil, musí se předem
 *   posoudit znovu (právní základ čl. 10 GDPR + odborná revize).
 * - Souhlas dítěte se službou informační společnosti: ČR od
 *   15 let (§ 7 zákona č. 110/2019 Sb.), SR od 16 let (§ 15
 *   zákona č. 18/2018 Z. z.), čl. 8 GDPR. V této aplikaci souhlasy
 *   se zpracováním údajů dítěte na serveru uděluje vždy dospělý
 *   zákonný zástupce; dítě nemá účet ani login.
 */

export const SAFEGUARDING_VERSION = "2026-12-14";
export const TRAINING_VALIDITY_MONTHS = 12;

/** Věk, od kterého dítě samo uděluje souhlas (čl. 8 GDPR). */
export const CHILD_CONSENT_AGE = { cz: 15, sk: 16 };

/**
 * Potřebuje zpracování na základě souhlasu souhlas zákonného
 * zástupce? Neznámá země = přísnější hranice 16 (fail-closed).
 */
export function requiresParentalConsent(country, ageYears) {
  const threshold = CHILD_CONSENT_AGE[String(country ?? "").toLowerCase()] ?? 16;
  return !(typeof ageYears === "number" && ageYears >= threshold);
}

export const TRAINING_MODULES = [
  "safeguarding_basics",
  "gdpr_privacy",
  "content_review",
  "incident_response",
];

/**
 * Požadavky podle role. childContact je u všech rolí zakázaný;
 * identityVerification = ověření totožnosti koordinátorem
 * (jen záznam o ověření, bez kopie/čísla dokladu).
 */
export const ROLE_SAFEGUARDING_REQUIREMENTS = {
  volunteer: { training: ["safeguarding_basics"], identityVerification: false, childContact: "prohibited" },
  reviewer: { training: ["safeguarding_basics", "gdpr_privacy"], identityVerification: false, childContact: "prohibited" },
  editor: { training: ["safeguarding_basics", "gdpr_privacy", "content_review"], identityVerification: false, childContact: "prohibited" },
  moderator: { training: ["safeguarding_basics", "gdpr_privacy", "incident_response"], identityVerification: true, childContact: "prohibited" },
  admin: { training: ["safeguarding_basics", "gdpr_privacy", "incident_response"], identityVerification: true, childContact: "prohibited" },
};

export const IDENTITY_VERIFICATION_METHODS = [
  "coordinator_video_call",
  "coordinator_in_person",
];

export function createSafeguardingTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS volunteer_training_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module TEXT NOT NULL CHECK (module IN
        ('safeguarding_basics','gdpr_privacy','content_review','incident_response')),
      training_version TEXT NOT NULL,
      completed_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      recorded_by TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_volunteer_training_user
      ON volunteer_training_records(user_id, module, expires_at);
    CREATE TABLE IF NOT EXISTS volunteer_identity_verifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      method TEXT NOT NULL CHECK (method IN
        ('coordinator_video_call','coordinator_in_person')),
      verified_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      verified_by TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_volunteer_identity_user
      ON volunteer_identity_verifications(user_id, expires_at);
  `);
}

function addMonthsIso(iso, months) {
  const d = new Date(iso);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString();
}

function validIso(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

/** Zaznamená absolvované školení (platnost 12 měsíců od dokončení). */
export function recordVolunteerTraining(db, userId, module, recordedBy, { completedAt, trainingVersion } = {}) {
  if (!TRAINING_MODULES.includes(module)) {
    return { error: { status: 400, code: "invalid_training_module", error: `Školení musí být jedno z: ${TRAINING_MODULES.join(", ")}.` } };
  }
  const target = db.prepare("SELECT id FROM users WHERE id = ?").get(userId);
  if (!target) return { error: { status: 404, code: "user_not_found", error: "Účet nenalezen." } };
  const done = validIso(completedAt) ? new Date(completedAt).toISOString() : new Date().toISOString();
  if (Date.parse(done) > Date.now() + 60_000) {
    return { error: { status: 400, code: "training_in_future", error: "Datum školení nemůže být v budoucnosti." } };
  }
  const version = typeof trainingVersion === "string" && trainingVersion.trim()
    ? trainingVersion.trim().slice(0, 64)
    : SAFEGUARDING_VERSION;
  const expiresAt = addMonthsIso(done, TRAINING_VALIDITY_MONTHS);
  const info = db
    .prepare(
      `INSERT INTO volunteer_training_records
         (user_id, module, training_version, completed_at, expires_at, recorded_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(userId, module, version, done, expiresAt, String(recordedBy));
  return { id: Number(info.lastInsertRowid), module, trainingVersion: version, completedAt: done, expiresAt };
}

/**
 * Zaznamená ověření totožnosti koordinátorem. Ukládá se jen
 * metoda, čas, platnost a ověřovatel — nikdy kopie ani číslo
 * dokladu. Platnost 12 měsíců, pak se ověřuje znovu.
 */
export function recordIdentityVerification(db, userId, method, verifiedBy, { verifiedAt } = {}) {
  if (!IDENTITY_VERIFICATION_METHODS.includes(method)) {
    return { error: { status: 400, code: "invalid_identity_method", error: `Metoda ověření musí být jedna z: ${IDENTITY_VERIFICATION_METHODS.join(", ")}.` } };
  }
  const target = db.prepare("SELECT id FROM users WHERE id = ?").get(userId);
  if (!target) return { error: { status: 404, code: "user_not_found", error: "Účet nenalezen." } };
  const at = validIso(verifiedAt) ? new Date(verifiedAt).toISOString() : new Date().toISOString();
  if (Date.parse(at) > Date.now() + 60_000) {
    return { error: { status: 400, code: "verification_in_future", error: "Datum ověření nemůže být v budoucnosti." } };
  }
  const expiresAt = addMonthsIso(at, TRAINING_VALIDITY_MONTHS);
  const info = db
    .prepare(
      `INSERT INTO volunteer_identity_verifications
         (user_id, method, verified_at, expires_at, verified_by)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(userId, method, at, expiresAt, String(verifiedBy));
  return { id: Number(info.lastInsertRowid), method, verifiedAt: at, expiresAt };
}

/**
 * Stav safeguarding požadavků účtu pro danou roli k času `now`.
 * Tabulky můžou v izolovaném testu chybět — pak je vše chybějící
 * (fail-closed), ne splněné.
 */
export function safeguardingStatus(db, userId, role, now = new Date()) {
  const req = ROLE_SAFEGUARDING_REQUIREMENTS[role];
  if (!req) {
    return { ok: false, role: role ?? null, childContact: "prohibited", missingTraining: [], expiredTraining: [], identityRequired: false, identityVerified: false };
  }
  const nowIso = now.toISOString();
  const missingTraining = [];
  const expiredTraining = [];
  const training = {};
  for (const module of req.training) {
    let row = null;
    try {
      row = db
        .prepare(
          `SELECT training_version AS trainingVersion, completed_at AS completedAt,
                  expires_at AS expiresAt
             FROM volunteer_training_records
            WHERE user_id = ? AND module = ?
            ORDER BY expires_at DESC LIMIT 1`,
        )
        .get(userId, module);
    } catch { row = null; }
    if (!row) {
      missingTraining.push(module);
      training[module] = null;
    } else if (row.expiresAt <= nowIso) {
      expiredTraining.push(module);
      training[module] = { ...row, valid: false };
    } else {
      training[module] = { ...row, valid: true };
    }
  }
  let identity = null;
  try {
    identity = db
      .prepare(
        `SELECT method, verified_at AS verifiedAt, expires_at AS expiresAt
           FROM volunteer_identity_verifications
          WHERE user_id = ? ORDER BY expires_at DESC LIMIT 1`,
      )
      .get(userId) ?? null;
  } catch { identity = null; }
  const identityVerified = !!identity && identity.expiresAt > nowIso;
  return {
    ok: missingTraining.length === 0 && expiredTraining.length === 0 &&
      (!req.identityVerification || identityVerified),
    role,
    childContact: req.childContact,
    requiredTraining: [...req.training],
    training,
    missingTraining,
    expiredTraining,
    identityRequired: req.identityVerification,
    identityVerified,
    identity: identity ? { ...identity, valid: identityVerified } : null,
  };
}
