/**
 * Testy 1.20.0 — oprávnění zařízení (princip minimálních oprávnění):
 * poloha jen jednorázově na vyžádání rodiče/uživatele (výchozí
 * vypnutá, nikdy průběžné sledování), notifikace jen po souhlasu,
 * úložiště aplikační + SAF bez širokého čtení, mikrofon/kamera
 * v APK bez oprávnění. Manifest se čte z Android sourozence,
 * když je k dispozici (v CI bez binárek se přeskočí).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const androidRoot = join(root, "..", "bezpecne-se-samem-android");
const hasAndroid = existsSync(join(androidRoot, "app", "src", "main", "AndroidManifest.xml"));

test("manifest APK: jen minimální oprávnění, žádná poloha na pozadí/mikrofon/kamera/široké úložiště", (t) => {
  if (!hasAndroid || process.env.MZ_CI_BEZ_BINAREK === "1") {
    t.skip("Android sourozenec není k dispozici");
    return;
  }
  const manifest = readFileSync(
    join(androidRoot, "app", "src", "main", "AndroidManifest.xml"),
    "utf8",
  );
  const perms = [...manifest.matchAll(/uses-permission android:name="android\.permission\.([A-Z_]+)"/g)].map(
    (m) => m[1],
  );
  assert.deepEqual(perms.sort(), [
    "ACCESS_COARSE_LOCATION",
    "ACCESS_FINE_LOCATION",
    "INTERNET",
    "POST_NOTIFICATIONS",
    "REQUEST_INSTALL_PACKAGES",
  ]);
  for (const forbidden of [
    "ACCESS_BACKGROUND_LOCATION",
    "RECORD_AUDIO",
    "CAMERA",
    "READ_EXTERNAL_STORAGE",
    "WRITE_EXTERNAL_STORAGE",
    "MANAGE_EXTERNAL_STORAGE",
    "CALL_PHONE",
    "READ_MEDIA_IMAGES",
    "SCHEDULE_EXACT_ALARM",
  ]) {
    assert.ok(!perms.includes(forbidden), `manifest nesmí mít ${forbidden}`);
  }
});

test("nativní obal: poloha jednorázově, notifikace po oprávnění, SAF export, mic/kamera deny", (t) => {
  if (!hasAndroid || process.env.MZ_CI_BEZ_BINAREK === "1") {
    t.skip("Android sourozenec není k dispozici");
    return;
  }
  const main = readFileSync(
    join(
      androidRoot,
      "app", "src", "main", "java", "cz", "tatovacesta", "malyzachranar", "MainActivity.java",
    ),
    "utf8",
  );
  assert.ok(main.includes("requestSingleUpdate"), "poloha jen jednorázově");
  assert.ok(!main.includes("requestLocationUpdates"), "žádné průběžné sledování polohy");
  assert.ok(main.includes("removeUpdates"), "listener polohy se odhlásí");
  assert.ok(main.includes("ACTION_CREATE_DOCUMENT"), "SAF export");
  assert.ok(main.includes("POST_NOTIFICATIONS"), "notifikace");
  assert.ok(main.includes("onGeolocationPermissionsShowPrompt"), "webová poloha jen s oprávněním");
  assert.ok(main.includes("request.deny()"), "mikrofon/kamera webovým stránkám nikdy");
  assert.ok(main.includes('"not_used"'), "mikrofon/kamera = nepoužívá se");
  assert.ok(main.includes('"not_required"'), "úložiště bez oprávnění");
});

test("webová vrstva: souhlasy výchozí vypnuté, poloha se neposílá na server", () => {
  const lib = read("src/lib/permissions.ts");
  assert.ok(lib.includes("mz_perm_location_consent"));
  assert.ok(lib.includes("mz_perm_notifications_consent"));
  assert.ok(!lib.includes("fetch("), "poloha/notifikace se neposílají na server");
  assert.ok(lib.includes("getCurrentPosition"), "web: jednorázová poloha");
  assert.ok(!lib.includes("watchPosition"), "web: žádné průběžné sledování");
  const screen = read("src/components/settings/SettingsPermissions.tsx");
  for (const text of [
    "Oprávnění zařízení",
    "Jednorázová poloha na vyžádání",
    "nikdy",
    "nesleduje průběžně ani na pozadí",
    "na server se neposílají",
    "Notifikace připomínek a aktualizací",
    "Úložiště a soubory",
    "Mikrofon a kamera",
    "Instalace aktualizací",
  ]) {
    assert.ok(screen.includes(text), `nastavení oprávnění: chybí „${text}“`);
  }
  assert.ok(read("src/components/SettingsScreen.tsx").includes("SettingsPermissions"));
  // Slovenské fráze nastavení oprávnění.
  const i18n = read("src/lib/i18n.ts");
  assert.ok(i18n.includes('"Oprávnění zařízení": "Oprávnenia zariadenia"'));
  assert.ok(i18n.includes("Jednorazová poloha na vyžiadanie"));
});

test("podmínky CZ+SK popisují oprávnění zařízení (9.15)", () => {
  const cz = read("prezentace/podminky.html");
  const sk = read("prezentace/sk/podminky.html");
  assert.ok(cz.includes("9.15.") && cz.includes("Oprávnění zařízení"));
  assert.ok(cz.includes("nikdy nesleduje průběžně ani na pozadí"));
  assert.ok(sk.includes("9.15.") && sk.includes("Oprávnenia zariadenia"));
  assert.ok(sk.includes("nikdy nesleduje priebežne ani na pozadí"));
  assert.ok(read("src/components/TermsScreen.tsx").includes("9.15."));
});
