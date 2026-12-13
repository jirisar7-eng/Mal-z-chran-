#!/usr/bin/env node
/**
 * Kontrola / sjednocení verze (1.18.21, dokumentační fáze).
 *
 * Verze žije na více místech a musí být všude stejná:
 *   package.json, version.json (kořen), src/data/changelog.ts
 *   (APP_VERSION + APP_VERSION_LABEL), backend/package.json
 *   a nadpis v CHANGELOG.md. Jsou-li vedle tohoto stromu sourozenecké
 *   stromy (plain / PWA / samostatný backend), kontrolují se taky;
 *   v čistém repozitáři (CI) sourozenci nejsou a přeskočí se s poznámkou.
 *
 * Použití:
 *   node scripts/kontrola-verze.mjs              # jen kontrola, exit 1 při neshodě
 *   node scripts/kontrola-verze.mjs --nastav 1.18.22
 *        # přepíše JSONy a konstanty v changelog.ts; záznam do
 *        # CHANGELOG.md a text changelogu ve version.json se píšou ručně
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const parent = resolve(root, "..");

function readJson(p) {
  return JSON.parse(readFileSync(p, "utf8"));
}

function places() {
  const list = [];
  const add = (label, path, get) => {
    if (existsSync(path)) list.push({ label, path, version: get(path) });
    else console.log(`poznámka: ${label} (${path}) neexistuje, přeskočeno`);
  };
  const jsonVersion = (p) => readJson(p).version;
  const appVersion = (p) => {
    const m = readFileSync(p, "utf8").match(/APP_VERSION = "([^"]+)"/);
    return m ? m[1] : null;
  };
  const changelogHeading = (p) => {
    const m = readFileSync(p, "utf8").match(/^## (\d+\.\d+\.\d+)/m);
    return m ? m[1] : null;
  };

  add("package.json", join(root, "package.json"), jsonVersion);
  add("version.json", join(root, "version.json"), jsonVersion);
  add("src/data/changelog.ts APP_VERSION", join(root, "src/data/changelog.ts"), appVersion);
  add("backend/package.json", join(root, "backend/package.json"), jsonVersion);
  add("CHANGELOG.md nadpis", join(root, "CHANGELOG.md"), changelogHeading);

  for (const sib of ["maly-zachranar", "maly-zachranar-pwa"]) {
    const dir = join(parent, sib);
    if (dir === root || !existsSync(dir)) continue;
    add(`${sib}/package.json`, join(dir, "package.json"), jsonVersion);
    add(`${sib}/version.json`, join(dir, "version.json"), jsonVersion);
    add(`${sib}/src/data/changelog.ts`, join(dir, "src/data/changelog.ts"), appVersion);
    add(`${sib}/CHANGELOG.md nadpis`, join(dir, "CHANGELOG.md"), changelogHeading);
  }
  const backendSib = join(parent, "maly-zachranar-backend", "package.json");
  if (existsSync(backendSib)) add("maly-zachranar-backend/package.json", backendSib, jsonVersion);
  return list;
}

const arg = process.argv[2];
if (arg === "--nastav") {
  const v = process.argv[3];
  if (!/^\d+\.\d+\.\d+$/.test(v ?? "")) {
    console.error("Použití: node scripts/kontrola-verze.mjs --nastav X.Y.Z");
    process.exit(2);
  }
  for (const rel of ["package.json", "version.json", "backend/package.json"]) {
    const p = join(root, rel);
    if (!existsSync(p)) continue;
    const data = readJson(p);
    data.version = v;
    writeFileSync(p, JSON.stringify(data, null, 2) + "\n");
    console.log(`nastaveno ${rel} -> ${v}`);
  }
  const cl = join(root, "src/data/changelog.ts");
  let t = readFileSync(cl, "utf8");
  t = t.replace(/APP_VERSION = "[^"]+"/, `APP_VERSION = "${v}"`);
  t = t.replace(/APP_VERSION_LABEL = "[^"]+"/, `APP_VERSION_LABEL = "${v} beta"`);
  writeFileSync(cl, t);
  console.log(`nastaveno src/data/changelog.ts -> ${v}`);
  console.log("Ručně doplň: záznam v CHANGELOG.md, text changelogu ve version.json, záznam v CHANGELOG pole v changelog.ts a sourozenecké stromy (spusť skript i tam).");
}

const list = places();
for (const p of list) console.log(`${p.version ?? "???"}  ${p.label}`);
const versions = new Set(list.map((p) => p.version));
if (versions.size !== 1 || versions.has(null)) {
  console.error(`CHYBA: verze se neshodují (${[...versions].join(", ")}).`);
  process.exit(1);
}
console.log(`OK: verze ${[...versions][0]} je všude stejná (${list.length} míst).`);
