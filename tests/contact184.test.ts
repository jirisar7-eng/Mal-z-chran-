import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CONTACT_CATEGORIES,
  CONTACT_MESSAGE_MAX_LENGTH,
  CONTACT_MESSAGE_MIN_LENGTH,
  CONTACT_NAME_MAX_LENGTH,
  clearContactDraft,
  loadContactDraft,
  saveContactDraft,
  submitContact,
  validateContact,
} from "../src/lib/contact";
import type { ContactDraft } from "../src/lib/contact";

/**
 * Kontaktní formulář (1.18.4): validace, odeslání na /api/tickets,
 * obrazovka Kontakt ve Více za PINem a bod 9.9 v podmínkách.
 */

const candidates = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), ".."),
];
const root = candidates.find((c) => existsSync(join(c, "src", "data", "changelog.ts")));
assert.ok(root, "kořen projektu s src/data/changelog.ts nenalezen");
const read = (p: string) => readFileSync(join(root as string, p), "utf8");

function installFakeStorage() {
  const store = new Map<string, string>();
  (globalThis as Record<string, unknown>).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
  return store;
}

const good: ContactDraft = {
  name: "Jana",
  email: "jana@example.cz",
  category: "bug",
  message: "V kvízu na adresu se mi nedaří odeslat odpověď.",
};

test("1.18.4 kontakt: platná zpráva projde, kategorie jsou 4 podle zadání", () => {
  assert.deepEqual(validateContact(good), { ok: true, errors: [] });
  assert.deepEqual(validateContact({ ...good, name: "" }), { ok: true, errors: [] });
  assert.deepEqual(
    CONTACT_CATEGORIES.map((c) => c.label),
    ["Nahlásit chybu", "Dotaz", "Nápad na zlepšení", "Jiné"],
  );
  assert.equal(CONTACT_NAME_MAX_LENGTH, 100);
  assert.equal(CONTACT_MESSAGE_MIN_LENGTH, 10);
  assert.equal(CONTACT_MESSAGE_MAX_LENGTH, 1000);
});

test("1.18.4 kontakt: e-mail je povinný a musí mít správný formát", () => {
  assert.equal(validateContact({ ...good, email: "" }).ok, false);
  assert.equal(validateContact({ ...good, email: "   " }).ok, false);
  assert.equal(validateContact({ ...good, email: "neni-email" }).ok, false);
  assert.equal(validateContact({ ...good, email: "jana@" }).ok, false);
  assert.equal(validateContact({ ...good, email: "jana@example.cz" }).ok, true);
});

test("1.18.4 kontakt: zpráva 10–1000 znaků, jméno max. 100, kategorie z nabídky", () => {
  assert.equal(validateContact({ ...good, message: "krátké" }).ok, false);
  assert.equal(validateContact({ ...good, message: "x".repeat(9) }).ok, false);
  assert.equal(validateContact({ ...good, message: "x".repeat(10) }).ok, true);
  assert.equal(validateContact({ ...good, message: "x".repeat(1000) }).ok, true);
  assert.equal(validateContact({ ...good, message: "x".repeat(1001) }).ok, false);
  assert.equal(validateContact({ ...good, name: "x".repeat(101) }).ok, false);
  assert.equal(validateContact({ ...good, name: "x".repeat(100) }).ok, true);
  assert.equal(
    validateContact({ ...good, category: "spam" as ContactDraft["category"] }).ok,
    false,
  );
});

test("1.18.4 kontakt: neplatná zpráva se na backend vůbec neposílá", async () => {
  let called = false;
  const fetchImpl = (async () => {
    called = true;
    return new Response("{}", { status: 201 });
  }) as typeof fetch;
  const result = await submitContact({ ...good, message: "krátké" }, fetchImpl);
  assert.deepEqual(result, { ok: false, error: "invalid" });
  assert.equal(called, false);
});

test("1.18.4 kontakt: odeslání jde na POST /api/tickets se správným tělem", async () => {
  let seenUrl = "";
  let seenBody = "";
  const fetchImpl = (async (url: string, init: { body?: string }) => {
    seenUrl = url;
    seenBody = init.body ?? "";
    return new Response(JSON.stringify({ ok: true, id: 7 }), { status: 201 });
  }) as unknown as typeof fetch;
  const result = await submitContact(good, fetchImpl);
  assert.deepEqual(result, { ok: true, id: 7 });
  assert.ok(seenUrl.endsWith("/api/tickets"), `URL není /api/tickets: ${seenUrl}`);
  const body = JSON.parse(seenBody) as Record<string, unknown>;
  assert.equal(body.email, "jana@example.cz");
  assert.equal(body.category, "bug");
  assert.equal(body.message, good.message);
  assert.equal(body.name, "Jana");
});

test("1.18.4 kontakt: nedostupný backend vrátí error backend (koncept se uloží)", async () => {
  installFakeStorage();
  const fetchImpl = (async () => {
    throw new Error("down");
  }) as unknown as typeof fetch;
  const result = await submitContact(good, fetchImpl);
  assert.deepEqual(result, { ok: false, error: "backend" });
  saveContactDraft(good);
  assert.deepEqual(loadContactDraft(), good);
  clearContactDraft();
  assert.equal(loadContactDraft(), null);
});

test("1.18.4 kontakt: obrazovka má všechna pole a vysvětluje smazání e-mailu", () => {
  const screen = read("src/components/ContactScreen.tsx");
  assert.ok(screen.includes("Kontakt"), "chybí nadpis Kontakt");
  assert.ok(screen.includes('id="contact-name"'), "chybí pole jména");
  assert.ok(screen.includes('id="contact-email"'), "chybí pole e-mailu");
  assert.ok(screen.includes('id="contact-category"'), "chybí volba kategorie");
  assert.ok(screen.includes('id="contact-message"'), "chybí pole zprávy");
  assert.ok(screen.includes("CONTACT_CATEGORIES"), "kategorie nejsou z lib/contact");
  assert.ok(screen.includes("Po vyřízení zprávy ho smažeme"), "chybí vysvětlení smazání e-mailu");
  assert.ok(screen.includes("nikde se nezveřejňuje"), "chybí, že se zpráva nezveřejňuje");
  assert.ok(screen.includes("Odeslat zprávu"), "chybí tlačítko odeslání");
  assert.ok(screen.includes("/api/tickets") || screen.includes("submitContact"), "odeslání nejde přes lib/contact");
});

test("1.18.4 kontakt: položka je ve Více a obrazovka je za rodičovským PINem", () => {
  const more = read("src/components/MoreScreen.tsx");
  assert.ok(more.includes("Kontakt"), "Více: chybí položka Kontakt");
  assert.ok(more.includes("onContact"), "Více: chybí onContact");
  const app = read("src/App.tsx");
  assert.ok(
    app.includes('onContact={() => goParent({ name: "contact" })}'),
    "App: Kontakt nejde přes goParent (PIN)",
  );
  assert.ok(app.includes('screen.name === "contact"'), "App: chybí routování obrazovky contact");
  assert.ok(app.includes("ContactScreen"), "App: chybí import ContactScreen");
});

test("1.18.4 kontakt: podmínky užití mají bod 9.9 o kontaktním formuláři", () => {
  const terms = read("src/components/TermsScreen.tsx");
  assert.ok(terms.includes("9.9."), "podmínky: chybí bod 9.9");
  assert.ok(terms.includes("Kontaktní formulář"), "podmínky: chybí nadpis kontaktního formuláře");
  assert.ok(terms.includes("po vyřízení zprávy ze serveru smaže"), "podmínky: chybí smazání e-mailu po vyřízení");
  assert.ok(terms.includes("nikde nezveřejňuje"), "podmínky: chybí, že se zpráva nezveřejňuje");
  assert.ok(terms.includes("9.8"), "podmínky: bod 9.8 zůstal na svém místě");
});

test("1.18.4 kontakt: backend má endpointy ticketů (když je tu zrcadlo backendu)", () => {
  if (!existsSync(join(root as string, "backend", "server.mjs"))) return;
  const server = read("backend/server.mjs");
  for (const route of [
    "/api/tickets",
    "/api/tickets/pending",
    "/api/tickets/:id/status",
  ]) {
    assert.ok(server.includes(`"${route}"`), `server.mjs: chybí ${route}`);
  }
  assert.ok(server.includes("CREATE TABLE IF NOT EXISTS tickets"), "server.mjs: chybí tabulka tickets");
  assert.ok(server.includes("TICKET_STATUSES"), "server.mjs: chybí stavy ticketu");
  assert.ok(
    server.includes("email = NULL WHERE id = ?") || server.includes("email = NULL"),
    "server.mjs: vyřízení nemá smazat e-mail",
  );
});
