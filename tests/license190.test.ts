import { test } from "node:test";
import assert from "node:assert/strict";
import {
  COMMUNITY_ENTITLEMENTS,
  canUseFeature,
  effectiveEntitlements,
  licenseStatus,
  normalizeAdminLicense,
  parseLicenseToken,
  verifyLicenseTokenOffline,
  type LicensePayload,
} from "../src/lib/license";
import { DEFAULT_FEATURE_FLAGS } from "../src/lib/featureFlags";
import { SAFETY_EXIT_ACTIVE } from "../src/lib/safetyExit";
import { translateSk } from "../src/lib/i18n";

/**
 * Bezplatné licence 1.19.0 — klient: parse tokenu, platnost
 * a grace, entitlementy, pořadí bran canUseFeature (přepínač →
 * licence → rodič), offline ověření Ed25519 podpisu a SK fráze.
 * Bez licence platí COMMUNITY, základní funkce se nikdy neblokují.
 */

const NOW = new Date("2026-12-13T12:00:00Z");

function payload(overrides: Partial<LicensePayload> = {}): LicensePayload {
  return {
    license_id: "lic-1",
    product_id: "BEZPECNE_SE_SAMEM",
    edition: "GRANTED_PARTNER",
    kind: "school",
    holder: "Základní škola Test",
    entitlements: ["sam.training.core", "sam.school.mode", "sam.print.pack"],
    issued_at: "2026-09-01T00:00:00Z",
    expires_at: "2027-08-31T00:00:00Z",
    ...overrides,
  };
}

function tokenFor(p: unknown, signature = "cG9kcGlz"): string {
  const body = Buffer.from(JSON.stringify(p), "utf8").toString("base64url");
  return `${body}.${signature}`;
}

test("parseLicenseToken přijme platný token a odmítne cizí/neplatné", () => {
  const parsed = parseLicenseToken(tokenFor(payload()));
  assert.ok(parsed);
  assert.equal(parsed.payload.license_id, "lic-1");
  assert.equal(parsed.payload.edition, "GRANTED_PARTNER");
  assert.deepEqual(parsed.payload.entitlements, [
    "sam.training.core",
    "sam.school.mode",
    "sam.print.pack",
  ]);

  assert.equal(parseLicenseToken(""), null);
  assert.equal(parseLicenseToken("jen-jedna-cast"), null);
  assert.equal(parseLicenseToken("a.b.c"), null);
  assert.equal(parseLicenseToken(null), null);
  assert.equal(parseLicenseToken(tokenFor(payload({ product_id: "JINY_PRODUKT" }))), null);
  assert.equal(parseLicenseToken(tokenFor(payload({ license_id: "" }))), null);
  assert.equal(
    parseLicenseToken(tokenFor({ ...payload(), edition: "COMMERCIAL" })),
    null,
  );
  assert.equal(
    parseLicenseToken(tokenFor({ ...payload(), entitlements: "sam.school.mode" })),
    null,
  );
  assert.equal(parseLicenseToken(tokenFor(payload({ expires_at: "nesmysl" }))), null);
  // Bez expirace (COMMUNITY) je v pořádku.
  assert.ok(parseLicenseToken(tokenFor(payload({ edition: "COMMUNITY", expires_at: null }))));
});

test("licenseStatus: valid, grace 30 dní, pak expired", () => {
  assert.equal(licenseStatus(payload({ expires_at: null }), NOW), "valid");
  assert.equal(licenseStatus(payload(), NOW), "valid");
  const expired10 = payload({ expires_at: "2026-12-03T12:00:00Z" });
  assert.equal(licenseStatus(expired10, NOW), "grace");
  const expired30 = payload({ expires_at: "2026-11-13T12:00:00Z" });
  assert.equal(licenseStatus(expired30, NOW), "grace");
  const expired31 = payload({ expires_at: "2026-11-12T12:00:00Z" });
  assert.equal(licenseStatus(expired31, NOW), "expired");
});

test("effectiveEntitlements: bez licence a po vypršení jen core", () => {
  assert.deepEqual(effectiveEntitlements(null, NOW), COMMUNITY_ENTITLEMENTS);
  assert.deepEqual(
    effectiveEntitlements(payload({ expires_at: "2026-01-01T00:00:00Z" }), NOW),
    ["sam.training.core"],
  );
  // Grace entitlementy drží, neznámé se filtrují, core je vždy.
  const grace = effectiveEntitlements(
    payload({
      expires_at: "2026-12-03T12:00:00Z",
      entitlements: ["sam.school.mode", "neznamy.entitlement"],
    }),
    NOW,
  );
  assert.deepEqual(grace.sort(), ["sam.school.mode", "sam.training.core"]);
  const valid = effectiveEntitlements(payload(), NOW);
  assert.ok(valid.includes("sam.school.mode"));
  assert.ok(valid.includes("sam.print.pack"));
  assert.ok(valid.includes("sam.training.core"));
});

test("canUseFeature: vypnutý přepínač přebije licenci", () => {
  const all = effectiveEntitlements(
    payload({ entitlements: ["sam.school.mode", "sam.safety_exit", "branding.partner"] }),
    NOW,
  );
  const flagsOff = { ...DEFAULT_FEATURE_FLAGS, freeCall: false, safetyExit: false };
  assert.equal(canUseFeature("freeCall", flagsOff, all, true), false);
  assert.equal(canUseFeature("safetyExit", flagsOff, all, true), false);
  // Základní funkce bez licence běží, když je přepínač zapnutý.
  assert.equal(canUseFeature("freeCall", { ...DEFAULT_FEATURE_FLAGS, freeCall: true }, COMMUNITY_ENTITLEMENTS, false), true);
});

test("canUseFeature: core vždy, funkce navíc jen s entitlementem", () => {
  const allOff = {
    safetyExit: false,
    freeCall: false,
    serverAi: false,
    sync: false,
    feedback: false,
    registration: false,
  };
  assert.equal(canUseFeature("sam.training.core", allOff, [], false), true);
  assert.equal(canUseFeature("sam.school.mode", DEFAULT_FEATURE_FLAGS, COMMUNITY_ENTITLEMENTS, true), false);
  assert.equal(
    canUseFeature("sam.school.mode", DEFAULT_FEATURE_FLAGS, ["sam.training.core", "sam.school.mode"], false),
    true,
  );
  assert.equal(canUseFeature("branding.partner", DEFAULT_FEATURE_FLAGS, COMMUNITY_ENTITLEMENTS, true), false);
});

test("canUseFeature: safetyExit bez rodiče nepovolí a zatím není aktivní vůbec", () => {
  const flagsOn = { ...DEFAULT_FEATURE_FLAGS, safetyExit: true };
  const withEntitlement = ["sam.training.core", "sam.safety_exit"];
  assert.equal(canUseFeature("safetyExit", flagsOn, withEntitlement, false), false);
  assert.equal(canUseFeature("safetyExit", flagsOn, withEntitlement, undefined), false);
  assert.equal(canUseFeature("sam.safety_exit", flagsOn, withEntitlement, false), false);
  // Bez entitlementu nepovolí ani rodič.
  assert.equal(canUseFeature("safetyExit", flagsOn, COMMUNITY_ENTITLEMENTS, true), false);
  // SAFETY_EXIT je zatím trvale neaktivní — ani vše zapnuté nepovolí.
  assert.equal(SAFETY_EXIT_ACTIVE, false);
  assert.equal(canUseFeature("safetyExit", flagsOn, withEntitlement, true), false);
});

test("verifyLicenseTokenOffline ověří Ed25519 podpis a bez klíče vrátí null", async () => {
  const keyPair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, [
    "sign",
    "verify",
  ])) as CryptoKeyPair;
  const publicJwk = await crypto.subtle.exportKey("jwk", keyPair.publicKey);
  const body = Buffer.from(JSON.stringify(payload()), "utf8").toString("base64url");
  const signature = await crypto.subtle.sign(
    { name: "Ed25519" },
    keyPair.privateKey,
    new TextEncoder().encode(body),
  );
  const token = `${body}.${Buffer.from(signature).toString("base64url")}`;

  assert.equal(await verifyLicenseTokenOffline(token, publicJwk), true);
  // Pozměněný payload se stejným podpisem nesedí.
  const tampered = tokenFor(payload({ holder: "Někdo jiný" }), token.split(".")[1]);
  assert.equal(await verifyLicenseTokenOffline(tampered, publicJwk), false);
  // Nelze ověřit offline: chybí klíč / cizí typ klíče.
  assert.equal(await verifyLicenseTokenOffline(token, null), null);
  assert.equal(await verifyLicenseTokenOffline(token, { kty: "RSA" }), null);
  assert.equal(await verifyLicenseTokenOffline("nesmysl", publicJwk), false);
});

test("normalizeAdminLicense snese snake_case i holder objekt", () => {
  const license = normalizeAdminLicense({
    license_id: "lic-9",
    edition: "GRANTED_PARTNER",
    kind: "sponsor",
    holder: { name: "Partner s.r.o.", email: "partner@example.cz" },
    entitlements: ["branding.partner"],
    expires_at: "2027-12-31T00:00:00Z",
    revoked_at: null,
  });
  assert.equal(license.id, "lic-9");
  assert.equal(license.holderName, "Partner s.r.o.");
  assert.equal(license.holderEmail, "partner@example.cz");
  assert.equal(license.expiresAt, "2027-12-31T00:00:00Z");
});

test("SK fráze nových licenčních textů", () => {
  assert.equal(translateSk("Licence"), "Licencia");
  assert.equal(translateSk("Ověřit a uložit licenci"), "Overiť a uložiť licenciu");
  assert.equal(translateSk("Licence pro školy a partnery"), "Licencie pre školy a partnerov");
  assert.equal(translateSk("Zneplatnit licenci"), "Zneplatniť licenciu");
  assert.equal(
    translateSk("Aktuální edice: COMMUNITY — zdarma, bez registrace"),
    "Aktuálna edícia: COMMUNITY — zadarmo, bez registrácie",
  );
  const paragraph = translateSk(
    "Globální přepínače funkcí administrátora jsou nadřazené licenci: ani platná licence nezapne funkci, kterou administrátor vypnul. Skutečné volání z aplikace navíc vždy vyžaduje povolení rodiče a zatím vůbec není aktivní.",
  );
  assert.ok(paragraph.includes("nadriadené licencii"));
  assert.ok(paragraph.includes("povolenie rodiča"));
});
