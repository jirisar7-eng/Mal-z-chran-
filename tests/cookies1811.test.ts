import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  captureSource,
  isValidVisitSource,
  parseConsentCookie,
  referrerDomain,
  sanitizeUtm,
} from "../src/lib/consent";
import { isValidStatsEvent } from "../src/lib/stats";

const root = process.cwd();

test("1.18.12 zdroj návštěvy: jen doména referreru, bez cesty a parametrů", () => {
  assert.equal(
    referrerDomain("https://www.facebook.com/groups/123/?ref=secret", "zachranar.tatovacesta.cz"),
    "facebook.com",
  );
  assert.equal(referrerDomain("", "zachranar.tatovacesta.cz"), "direct");
  assert.equal(referrerDomain(null), "direct");
  assert.equal(
    referrerDomain("https://zachranar.tatovacesta.cz/app/", "zachranar.tatovacesta.cz"),
    "direct",
    "vlastní doména je přímá návštěva",
  );
  assert.equal(referrerDomain("neplatna adresa"), "direct");
});

test("1.18.12 UTM parametry se čistí na bezpečný tvar", () => {
  const src = captureSource(
    "?utm_source=Facebook&utm_medium=social&utm_campaign=beta-1&jmeno=nekdo",
    "https://www.google.com/search?q=tajne",
    "zachranar.tatovacesta.cz",
  );
  assert.deepEqual(src, {
    referrerDomain: "google.com",
    utmSource: "facebook",
    utmMedium: "social",
    utmCampaign: "beta-1",
  });
  assert.equal(sanitizeUtm("špatný vstup!"), undefined);
  assert.equal(sanitizeUtm("a".repeat(100)), undefined);
  assert.equal(sanitizeUtm(null), undefined);
});

test("1.18.12 cookies souhlas: čtení volby a validace zdroje", () => {
  assert.equal(parseConsentCookie("mz_cookie_consent=accepted"), "accepted");
  assert.equal(parseConsentCookie("jina=1; mz_cookie_consent=rejected; x=2"), "rejected");
  assert.equal(parseConsentCookie("mz_cookie_consent=mozna"), null);
  assert.equal(parseConsentCookie(""), null);
  assert.ok(isValidVisitSource({ referrerDomain: "direct" }));
  assert.ok(isValidVisitSource({ referrerDomain: "facebook.com", utmSource: "fb" }));
  assert.ok(!isValidVisitSource({ referrerDomain: "facebook.com/groups/1" }));
  assert.ok(!isValidVisitSource({ referrerDomain: "direct", utmSource: "a b" }));
  assert.ok(isValidStatsEvent({ type: "visit", appVersion: "1.18.12", source: { referrerDomain: "direct" } }));
  assert.ok(!isValidStatsEvent({ type: "visit", appVersion: "1.18.12", source: { referrerDomain: "x/y" } }));
});

test("1.18.21 součty běží všem, souhlas gateuje jen otisk; lišta a podmínky to říkají poctivě", () => {
  const stats = readFileSync(join(root, "src/lib/stats.ts"), "utf8");
  assert.ok(stats.includes('consent === "rejected"'), "odmítnuto vypíná příznak otisku");
  assert.ok(stats.includes("uniqueConsent"), "příznak souhlasu s unikátním připojením");
  const banner = readFileSync(join(root, "src/components/CookieBanner.tsx"), "utf8");
  assert.ok(banner.includes("počítáme anonymně u všech"));
  assert.ok(banner.includes("Odmítnutí anonymní součty nezastaví"));
  assert.ok(banner.includes("Nesouhlasím"), "odmítnutí stejně dostupné");
  const terms = readFileSync(join(root, "src/components/TermsScreen.tsx"), "utf8");
  assert.ok(terms.includes("mz_cookie_consent"));
  assert.ok(terms.includes("jen se souhlasem"));
});
