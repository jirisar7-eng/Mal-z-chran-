#!/usr/bin/env node
/**
 * Záloha a obnova databáze Malého záchranáře (1.15.4).
 *
 * Proč ne prostá kopie .db souboru: databáze běží v režimu WAL
 * a kopie souboru může minout transakce, které jsou zatím jen
 * v -wal souboru. `VACUUM INTO` je SQLite online backup přes SQL:
 * vytvoří konzistentní, samostatný soubor celé databáze včetně
 * WAL transakcí — i za běhu serveru, bez jeho zastavování.
 * (Poznámka: `db.serialize()` v tomto Node.js jen načte snímek
 * do paměti a soubor nezapíše — proto se nepoužívá.)
 *
 * Obnova = kopie záložního souboru na místo živé databáze.
 * Záloha z VACUUM INTO je úplná databáze bez WAL, takže prostá
 * kopie souboru je tu bezpečná.
 *
 * Použití:
 *   node scripts/backup.mjs [cesta-k-zaloze]
 *   node scripts/backup.mjs --restore <zaloha> [cilova-db] [--force]
 *
 * Výchozí záloha: data/maly-zachranar-YYYY-MM-DD.db
 * (DATA_DIR jde přepsat přes env, stejně jako u serveru).
 * Obnova nikdy nepřepíše existující soubor bez --force.
 * Před obnovou živé databáze zastavte server (systemd stop).
 */
import { DatabaseSync } from "node:sqlite";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  unlinkSync,
} from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = process.env.DATA_DIR ?? join(root, "data");
const DB_PATH = join(DATA_DIR, "maly-zachranar.db");

function today() {
  return new Date().toISOString().slice(0, 10);
}

function counts(db) {
  const events = db.prepare("SELECT COUNT(*) AS n FROM events").get()?.n ?? 0;
  const feedback = db.prepare("SELECT COUNT(*) AS n FROM feedback").get()?.n ?? 0;
  return { events, feedback };
}

/** SQL literál pro cestu (VACUUM INTO nebere vázané parametry). */
function sqlLiteral(value) {
  return `'${value.replace(/'/g, "''")}'`;
}

function backup(target) {
  if (!existsSync(DB_PATH)) {
    console.error(`Databáze neexistuje: ${DB_PATH}`);
    process.exit(1);
  }
  if (existsSync(target)) {
    console.error(`Záloha už existuje: ${target} — smažte ji, nebo zadejte jinou cestu.`);
    process.exit(1);
  }
  const db = new DatabaseSync(DB_PATH, { readOnly: true });
  try {
    mkdirSync(dirname(target), { recursive: true });
    // VACUUM INTO = online backup: konzistentní snímek včetně WAL.
    db.exec(`VACUUM INTO ${sqlLiteral(target)}`);
    const { events, feedback } = counts(db);
    console.log(`Záloha hotová: ${target}`);
    console.log(`Událostí: ${events}, podnětů: ${feedback}`);
  } finally {
    db.close();
  }
}

function restore(source, target, force) {
  if (!existsSync(source)) {
    console.error(`Záloha neexistuje: ${source}`);
    process.exit(1);
  }
  if (existsSync(target) && !force) {
    console.error(
      `Cíl už existuje: ${target} — obnova by ho přepsala. Použij --force, nebo jiný cíl.`,
    );
    process.exit(1);
  }
  if (existsSync(target)) {
    // Přepsání: nejdřív smazat i -wal/-shm, ať nezůstane starý WAL.
    unlinkSync(target);
    for (const suffix of ["-wal", "-shm"]) {
      const sidecar = `${target}${suffix}`;
      if (existsSync(sidecar)) unlinkSync(sidecar);
    }
  }
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(source, target);
  const db = new DatabaseSync(target, { readOnly: true });
  try {
    const { events, feedback } = counts(db);
    console.log(`Obnova hotová: ${target}`);
    console.log(`Událostí: ${events}, podnětů: ${feedback}`);
  } finally {
    db.close();
  }
}

const args = process.argv.slice(2);
if (args[0] === "--restore") {
  const source = args[1];
  const target = args[2] ?? DB_PATH;
  const force = args.includes("--force");
  if (!source) {
    console.error("Použití: node scripts/backup.mjs --restore <zaloha> [cilova-db] [--force]");
    process.exit(1);
  }
  restore(source, target, force);
} else {
  const target = args[0] ?? join(DATA_DIR, `maly-zachranar-${today()}.db`);
  backup(target);
}
