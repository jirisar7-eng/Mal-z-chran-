#!/usr/bin/env node
/**
 * Test runner pro Bezpečně se Samem (1.10.1, nález 13).
 *
 * Vezme všechny tests/*.test.ts, každý zbundluje esbuildem
 * (--bundle --platform=node --format=esm) do dočasného adresáře
 * a spustí přes `node --test`. Na konci vypíše souhrn a skončí
 * nenulově při jakémkoli selhání.
 *
 * Prázdné tests/ není chyba — vypíše „žádné testy" a skončí 0.
 * Testy se pouští po jednom souboru, aby selhání jednoho nebránilo
 * ostatním a souhrn ukázal, který soubor padl.
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, basename, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const testsDir = join(root, "tests");
const esbuildBin = join(root, "node_modules", ".bin", "esbuild");

const testFiles = readdirSync(testsDir, { withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith(".test.ts"))
  .map((e) => join(testsDir, e.name))
  .sort();

if (testFiles.length === 0) {
  console.log("Žádné testy k spuštění (tests/ je prázdné).");
  process.exit(0);
}

const tmp = mkdtempSync(join(tmpdir(), "mz-tests-"));
let failed = 0;
let passed = 0;

try {
  for (const testFile of testFiles) {
    const name = basename(testFile);
    const outFile = join(tmp, name.replace(/\.test\.ts$/, ".test.mjs"));
    console.log(`\n=== ${name} ===`);

    const bundle = spawnSync(
      esbuildBin,
      [testFile, "--bundle", "--platform=node", "--format=esm", `--outfile=${outFile}`],
      { stdio: "inherit" },
    );
    if (bundle.status !== 0) {
      console.error(`✖ ${name}: bundlování selhalo (esbuild exit ${bundle.status})`);
      failed += 1;
      continue;
    }

    const run = spawnSync(process.execPath, ["--test", outFile], { stdio: "inherit" });
    if (run.status === 0) {
      console.log(`✔ ${name}: OK`);
      passed += 1;
    } else {
      console.error(`✖ ${name}: testy selhaly (exit ${run.status})`);
      failed += 1;
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

console.log(`\nSouhrn: ${passed} soubor(ů) OK, ${failed} soubor(ů) selhalo, celkem ${testFiles.length}.`);
process.exit(failed > 0 ? 1 : 0);
