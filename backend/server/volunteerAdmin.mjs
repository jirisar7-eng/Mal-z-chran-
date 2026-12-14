/**
 * Administrace dobrovolníků podle RBAC rolí.
 *
 * Dobrovolnické role jsou ODDĚLENÉ od systémové role účtu
 * (users.role user/admin v auth.mjs): dobrovolnický "admin"
 * spravuje dobrovolníky, podněty a tickety, ale nedostane se
 * k systémové administraci (účty, přepínače, licence, záznamy
 * hovorů) — ta zůstává jen systémovému adminovi / ADMIN_TOKENu.
 *
 * Role (kumulativní oprávnění, princip nejmenšího přístupu):
 * - volunteer: přehled (jen počty, žádná osobní ani dětská data)
 * - reviewer:  + čtení čekajících podnětů BEZ kontaktu
 * - editor:    + schválení/zamítnutí podnětu
 * - moderator: + mazání podnětu, tickety vč. e-mailu a změna stavu
 * - admin:     + správa dobrovolnických rolí a čtení audit logu
 *
 * Podmínky přístupu (kontrolují se při KAŽDÉM požadavku, takže
 * odebrání role i odvolání e-smlouvy platí okamžitě):
 * ověřený e-mail + aktivní e-smlouva v aktuální verzi + aktivní
 * (neodebraná) role + platné školení podle role a u rolí
 * moderator/admin ověření totožnosti (safeguarding.mjs).
 * Žádná role neopravňuje ke kontaktu s dítětem. Bez role není přístup k žádným datům
 * administrace — ani k počtům.
 *
 * Udělení/změna/odebrání role: jen systémový admin, ADMIN_TOKEN
 * nebo dobrovolnický admin. Vlastní roli si session aktér změnit
 * ani odebrat nemůže (pojistka proti zamknutí správy).
 * Všechny mutace i čtení ticketů (osobní údaje) jdou do
 * admin_audit_logu bez obsahu zpráv a bez kontaktů.
 */
import { VOLUNTEER_DOC_VERSION, getVolunteerAgreement } from "./volunteer.mjs";
import { ROLE_SAFEGUARDING_REQUIREMENTS, safeguardingStatus } from "./safeguarding.mjs";

export const VOLUNTEER_ROLES = ["volunteer", "reviewer", "editor", "moderator", "admin"];

export const VOLUNTEER_PERMISSIONS = {
  volunteer: ["dashboard.read"],
  reviewer: ["dashboard.read", "feedback.read"],
  editor: ["dashboard.read", "feedback.read", "feedback.decide"],
  moderator: [
    "dashboard.read",
    "feedback.read",
    "feedback.decide",
    "feedback.delete",
    "tickets.read",
    "tickets.status",
  ],
  admin: [
    "dashboard.read",
    "feedback.read",
    "feedback.decide",
    "feedback.delete",
    "tickets.read",
    "tickets.status",
    "roles.manage",
    "audit.read",
  ],
};

export function isVolunteerRole(role) {
  return VOLUNTEER_ROLES.includes(role);
}

export function permissionsForRole(role) {
  return isVolunteerRole(role) ? [...VOLUNTEER_PERMISSIONS[role]] : [];
}

export function createVolunteerAdminTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS volunteer_roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK (role IN ('volunteer','reviewer','editor','moderator','admin')),
      granted_by TEXT NOT NULL,
      granted_at TEXT NOT NULL DEFAULT (datetime('now')),
      revoked_by TEXT,
      revoked_at TEXT,
      revoke_reason TEXT
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_volunteer_roles_active
      ON volunteer_roles(user_id) WHERE revoked_at IS NULL;
    CREATE INDEX IF NOT EXISTS idx_volunteer_roles_user
      ON volunteer_roles(user_id, id);
  `);
}

/** Aktivní (neodebraná) dobrovolnická role účtu, nebo null. */
export function getVolunteerRole(db, userId) {
  const row = db
    .prepare(
      `SELECT id, role, granted_by AS grantedBy, granted_at AS grantedAt
         FROM volunteer_roles
        WHERE user_id = ? AND revoked_at IS NULL
        ORDER BY id DESC LIMIT 1`,
    )
    .get(userId);
  return row && isVolunteerRole(row.role) ? row : null;
}

/**
 * Efektivní přístup do administrace dobrovolníků pro přihlášený
 * účet. Systémový admin (users.role='admin', ověřený) má roli
 * admin i bez dobrovolnické role a e-smlouvy — je to provozovatel.
 * Ostatní: ověřený e-mail + aktivní e-smlouva aktuální verze +
 * aktivní role. Vrací { role, permissions, via } nebo
 * { error: { status, code, error } }.
 */
export function volunteerAdminAccess(db, user) {
  if (!user) {
    return { error: { status: 401, code: "not_logged_in", error: "Nejste přihlášeni." } };
  }
  if (user.emailVerified !== true) {
    return {
      error: {
        status: 403,
        code: "email_not_verified",
        error: "Administrace dobrovolníků vyžaduje ověřený e-mail účtu.",
      },
    };
  }
  if (user.role === "admin") {
    return { role: "admin", permissions: permissionsForRole("admin"), via: "system-admin" };
  }
  const agreement = getVolunteerAgreement(db, user.id);
  if (!agreement?.active || agreement.version !== VOLUNTEER_DOC_VERSION) {
    return {
      error: {
        status: 403,
        code: "agreement_inactive",
        error: "Administrace dobrovolníků vyžaduje aktivní e-smlouvu dobrovolníka v aktuální verzi.",
      },
    };
  }
  const granted = getVolunteerRole(db, user.id);
  if (!granted) {
    return {
      error: {
        status: 403,
        code: "no_volunteer_role",
        error: "Váš účet nemá přidělenou dobrovolnickou roli.",
      },
    };
  }
  const safeguarding = safeguardingStatus(db, user.id, granted.role);
  if (!safeguarding.ok) {
    return {
      error: {
        status: 403,
        code: safeguarding.identityRequired && !safeguarding.identityVerified &&
          safeguarding.missingTraining.length === 0 && safeguarding.expiredTraining.length === 0
          ? "identity_not_verified"
          : "training_incomplete",
        error: "Přístup vyžaduje platné školení podle role" +
          (safeguarding.identityRequired ? " a ověření totožnosti koordinátorem" : "") +
          ". Soukromý kontakt s dítětem je zakázaný pro všechny role.",
        safeguarding,
      },
    };
  }
  return { role: granted.role, permissions: permissionsForRole(granted.role), via: "volunteer-role", safeguarding };
}

export function hasPermission(access, permission) {
  return !!access && !access.error && access.permissions.includes(permission);
}

/**
 * Udělí nebo změní dobrovolnickou roli. Cíl musí mít ověřený
 * e-mail a aktivní e-smlouvu aktuální verze — role bez smlouvy
 * nevznikne. Změna = odebrání starého záznamu + nový záznam,
 * historie zůstává. Vrací { role, previousRole } nebo { error }.
 */
export function grantVolunteerRole(db, targetUserId, role, grantedBy) {
  if (!isVolunteerRole(role)) {
    return {
      error: {
        status: 400,
        code: "invalid_role",
        error: `Role musí být jedna z: ${VOLUNTEER_ROLES.join(", ")}.`,
      },
    };
  }
  const target = db
    .prepare("SELECT id, email, email_verified_at AS emailVerifiedAt FROM users WHERE id = ?")
    .get(targetUserId);
  if (!target) {
    return { error: { status: 404, code: "user_not_found", error: "Účet nenalezen." } };
  }
  if (target.emailVerifiedAt === null) {
    return {
      error: {
        status: 409,
        code: "email_not_verified",
        error: "Dobrovolnickou roli může mít jen účet s ověřeným e-mailem.",
      },
    };
  }
  const agreement = getVolunteerAgreement(db, target.id);
  if (!agreement?.active || agreement.version !== VOLUNTEER_DOC_VERSION) {
    return {
      error: {
        status: 409,
        code: "agreement_inactive",
        error: "Dobrovolnickou roli může mít jen účet s aktivní e-smlouvou v aktuální verzi.",
      },
    };
  }
  const safeguarding = safeguardingStatus(db, target.id, role);
  if (!safeguarding.ok) {
    return {
      error: {
        status: 409,
        code: safeguarding.identityRequired && !safeguarding.identityVerified &&
          safeguarding.missingTraining.length === 0 && safeguarding.expiredTraining.length === 0
          ? "identity_not_verified"
          : "training_incomplete",
        error: "Roli lze udělit až po platném školení podle role" +
          (safeguarding.identityRequired ? " a ověření totožnosti koordinátorem" : "") + ".",
        safeguarding,
      },
    };
  }
  const current = getVolunteerRole(db, target.id);
  if (current?.role === role) {
    return { role, previousRole: role, changed: false, userId: target.id };
  }
  db.exec("BEGIN");
  try {
    if (current) {
      db.prepare(
        "UPDATE volunteer_roles SET revoked_at = datetime('now'), revoked_by = ?, revoke_reason = 'role_change' WHERE id = ? AND revoked_at IS NULL",
      ).run(String(grantedBy), current.id);
    }
    db.prepare(
      "INSERT INTO volunteer_roles (user_id, role, granted_by) VALUES (?, ?, ?)",
    ).run(target.id, role, String(grantedBy));
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
  return { role, previousRole: current?.role ?? null, changed: true, userId: target.id };
}

/** Odebere aktivní roli okamžitě (historie zůstává). */
export function revokeVolunteerRole(db, targetUserId, revokedBy, reason = null) {
  const current = getVolunteerRole(db, targetUserId);
  if (!current) return { revoked: false, previousRole: null };
  const cleanReason =
    typeof reason === "string" && reason.trim() ? reason.trim().slice(0, 200) : null;
  db.prepare(
    "UPDATE volunteer_roles SET revoked_at = datetime('now'), revoked_by = ?, revoke_reason = ? WHERE id = ? AND revoked_at IS NULL",
  ).run(String(revokedBy), cleanReason, current.id);
  return { revoked: true, previousRole: current.role };
}

/**
 * Seznam pro správu rolí (jen admin): účty s aktivní e-smlouvou
 * nebo aktivní rolí. E-maily vidí jen admin — je to správa
 * přístupů, ne dětská data.
 */
export function listVolunteerRoleCandidates(db) {
  const rows = db
    .prepare(
      `SELECT u.id AS id, u.email AS email, u.role AS systemRole,
              u.email_verified_at AS emailVerifiedAt,
              vr.role AS volunteerRole, vr.granted_at AS roleGrantedAt,
              va.doc_version AS agreementVersion, va.accepted_at AS agreementAcceptedAt,
              va.revoked_at AS agreementRevokedAt
         FROM users u
         LEFT JOIN volunteer_roles vr
           ON vr.user_id = u.id AND vr.revoked_at IS NULL
         LEFT JOIN volunteer_agreements va
           ON va.id = (SELECT MAX(id) FROM volunteer_agreements WHERE user_id = u.id)
        WHERE vr.id IS NOT NULL OR va.id IS NOT NULL
        ORDER BY u.id ASC`,
    )
    .all();
  return rows.map((r) => ({
    safeguarding: safeguardingStatus(
      db, r.id, isVolunteerRole(r.volunteerRole) ? r.volunteerRole : "volunteer"),
    id: r.id,
    email: r.email,
    systemRole: r.systemRole === "admin" ? "admin" : "user",
    emailVerified: r.emailVerifiedAt !== null,
    volunteerRole: isVolunteerRole(r.volunteerRole) ? r.volunteerRole : null,
    roleGrantedAt: r.roleGrantedAt ?? null,
    agreement:
      r.agreementVersion === null
        ? null
        : {
            version: r.agreementVersion,
            active: r.agreementRevokedAt === null && r.agreementVersion === VOLUNTEER_DOC_VERSION,
            acceptedAt: r.agreementAcceptedAt,
          },
  }));
}

export { ROLE_SAFEGUARDING_REQUIREMENTS };
