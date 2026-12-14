#!/usr/bin/env node
/**
 * Záloha a obnova databáze Malého záchranáře (1.15.4, zpřísněno
 * v opravné fázi po auditu 1.19.x — P1-04).
 *
 * Proč ne prostá kopie .db souboru: databáze běží v režimu WAL
 * a kopie souboru může minout transakce, které jsou zatím jen
 * v -wal souboru. `VACUUM INTO` je SQLite online backup přes SQL:
 * vytvoří konzistentní, samostatný soubor celé databáze včetně
 * WAL transakcí — i za běhu serveru, bez jeho zastavování.
 * (Poznámka: `db.serialize()` v tomto Node.js jen načte snímek
 * do paměti a soubor nezapíše — proto se nepoužívá.)
 *
 * Bezpečnostní zásady (P1-04):
 *  - Flagové argumenty se parsují striktně: neznámý flag, chybějící
 *    hodnota i nadbytečný poziční argument jsou chyba použití,
 *    nikdy se flag tiše neinterpretuje jako cesta k souboru
 *    (dřív `--restore zaloha.db --force` zapsalo do souboru
 *    jménem `--force` v aktuálním adresáři).
 *  - Zdroj obnovy se ověří DŘÍV, než se sáhne na cíl: musí to být
 *    čitelný SQLite soubor, `PRAGMA integrity_check` musí vrátit
 *    `ok`, schéma musí obsahovat jádrové tabulky aplikace se
 *    sloupci, které server používá, a `PRAGMA user_version` nesmí
 *    být vyšší, než jakou tahle verze kódu zná (SCHEMA_VERSION
 *    v server.mjs) — novější databázi starší kód nepřepíše ani
 *    „neobnoví" do stavu, kterému nerozumí.
 *  - Zdroj = cíl se odmítá vždy, i přes symlink a hardlink
 *    (porovnání realpath + dev/ino), stejně jako cíl, který je
 *    symlink nebo adresář.
 *  - Obnova i záloha píšou nejdřív do dočasného souboru ve stejném
 *    adresáři jako cíl, dočasný soubor se znovu ověří a teprve
 *    pak se atomicky přejmenuje (rename) na cíl. Záloha cílový
 *    soubor nikdy nepřepíše (link bez přepisu).
 *  - Přepsání existujícího cíle vyžaduje --force a před ním vznikne
 *    záloha dosavadního cíle (včetně -wal/-shm) vedle něj; její
 *    cesta se vypíše. Stale -wal/-shm se před rename odsunou
 *    stranou a smažou až po úspěšném ověření obnovené databáze;
 *    při chybě se vrátí zpět. Žádná chyba nesmí ztratit dosavadní
 *    databázi — při selhání ověření po rename se původní cíl
 *    obnoví ze zálohy.
 *
 * Použití:
 *   node scripts/backup.mjs [cesta-k-zaloze]
 *   node scripts/backup.mjs --restore <zaloha> [cilova-db] [--force]
 *   (cestu začínající pomlčkou lze předat za `--`)
 *
 * Výchozí záloha: data/maly-zachranar-YYYY-MM-DD.db
 * (DATA_DIR jde přepsat přes env, stejně jako u serveru).
 * Před obnovou živé databáze zastavte server (systemd stop) —
 * atomický rename chrání soubor, ne běžící proces s otevřenou DB.
 */
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import {
  chmodSync,
  closeSync,
  copyFileSync,
  existsSync,
  fsyncSync,
  linkSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  unlinkSync,
} from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = process.env.DATA_DIR || join(root, "data");
const DB_PATH = join(DATA_DIR, "maly-zachranar.db");

/**
 * Nejvyšší verze schématu, kterou tenhle kód zná. MUSÍ souhlasit
 * se SCHEMA_VERSION v server.mjs (hlídá test-backup.mjs) —
 * server.mjs sem importovat nejde, jeho načtení spouští server.
 */
export const KNOWN_SCHEMA_VERSION = 6;

/**
 * Jádrové tabulky a sloupce, bez kterých záloha není databáze
 * téhle aplikace (staré zálohy před účty/synchronizací mají jen
 * tyhle; zbytek server při startu vytvoří přes CREATE IF NOT
 * EXISTS). Sloupce navíc nevadí, chybějící ano.
 */
const REQUIRED_SCHEMA = {
  events: ["id", "type", "scenario_id", "app_version", "created_at"],
  feedback: ["id", "text", "contact", "publish_consent", "status", "created_at"],
};

class UsageError extends Error {}
class RestoreError extends Error {}

const USAGE = [
  "Použití:",
  "  node scripts/backup.mjs [cesta-k-zaloze]",
  "  node scripts/backup.mjs --restore <zaloha> [cilova-db] [--force]",
].join("\n");

/**
 * Striktní parsování argumentů. Vrací { mode, source, target, force }
 * nebo vyhazuje UsageError. Flag nikdy neskončí jako cesta:
 * `--force` smí být jen u obnovy, pozičních argumentů je přesně
 * tolik, kolik režim dovoluje, cesta začínající pomlčkou jen za `--`.
 */
export function parseArgs(argv) {
  const positional = [];
  let restore = false;
  let force = false;
  let onlyPositional = false;
  for (const arg of argv) {
    if (!onlyPositional && arg === "--") {
      onlyPositional = true;
    } else if (!onlyPositional && arg === "--restore") {
      if (restore) throw new UsageError("Flag --restore je uvedený dvakrát.");
      restore = true;
    } else if (!onlyPositional && arg === "--force") {
      if (force) throw new UsageError("Flag --force je uvedený dvakrát.");
      force = true;
    } else if (!onlyPositional && (arg === "--help" || arg === "-h")) {
      throw new UsageError(USAGE);
    } else if (!onlyPositional && arg.startsWith("-") && arg !== "-") {
      throw new UsageError(`Neznámý flag: ${arg}\n${USAGE}`);
    } else {
      positional.push(arg);
    }
  }
  if (restore) {
    if (positional.length < 1 || positional.length > 2) {
      throw new UsageError(
        `Obnova potřebuje zálohu a volitelně cílovou databázi.\n${USAGE}`,
      );
    }
    return {
      mode: "restore",
      source: positional[0],
      target: positional[1] ?? DB_PATH,
      force,
    };
  }
  if (force) {
    throw new UsageError(`Flag --force dává smysl jen s --restore.\n${USAGE}`);
  }
  if (positional.length > 1) {
    throw new UsageError(`Záloha bere nejvýš jednu cestu.\n${USAGE}`);
  }
  return {
    mode: "backup",
    source: DB_PATH,
    target: positional[0] ?? join(DATA_DIR, `maly-zachranar-${today()}.db`),
    force: false,
  };
}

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

/** lstat, nebo null, když cesta neexistuje (i visící symlink vrátí stat). */
function lstatOrNull(path) {
  try {
    return lstatSync(path);
  } catch (err) {
    if (err?.code === "ENOENT" || err?.code === "ENOTDIR") return null;
    throw err;
  }
}

/**
 * Jsou to dva názvy téhož souboru? Porovná absolutní cestu,
 * realpath (symlinky) i dev+ino (hardlinky). Neexistující cesta
 * se porovná jen podle absolutního tvaru.
 */
function isSameFile(a, b) {
  if (resolve(a) === resolve(b)) return true;
  try {
    if (realpathSync(a) === realpathSync(b)) return true;
  } catch {
    // Aspoň jedna cesta neexistuje — rozhodne stat níže.
  }
  try {
    const sa = statSync(a);
    const sb = statSync(b);
    return sa.dev === sb.dev && sa.ino === sb.ino;
  } catch {
    return false;
  }
}

function fsyncFile(path) {
  const fd = openSync(path, "r");
  try {
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
}

/** fsync adresáře, aby rename přežil pád systému (best-effort). */
function fsyncDir(dir) {
  try {
    const fd = openSync(dir, "r");
    try {
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
  } catch {
    // Některé filesystémy fsync adresáře neumí — rename platí i tak.
  }
}

/**
 * Ověří soubor jako databázi téhle aplikace, aniž by ho měnil:
 * SQLite hlavička, integrity_check = ok, jádrové schéma,
 * user_version v rozsahu 0..KNOWN_SCHEMA_VERSION. Vrací počty
 * řádků; při jakémkoli problému vyhazuje RestoreError s důvodem.
 */
function verifyDatabase(path, label) {
  let header;
  try {
    const fd = openSync(path, "r");
    try {
      header = Buffer.alloc(16);
      const read = readSync(fd, header, 0, 16, 0);
      header = header.subarray(0, read);
    } finally {
      closeSync(fd);
    }
  } catch (err) {
    throw new RestoreError(`${label} nejde přečíst: ${path} (${err.message})`);
  }
  if (header.toString("latin1") !== "SQLite format 3\0") {
    throw new RestoreError(`${label} není SQLite databáze: ${path}`);
  }
  let db;
  try {
    db = new DatabaseSync(path, { readOnly: true });
  } catch (err) {
    throw new RestoreError(`${label} nejde otevřít: ${path} (${err.message})`);
  }
  try {
    const integrity = db.prepare("PRAGMA integrity_check").all();
    const verdicts = integrity.map((row) => Object.values(row)[0]);
    if (verdicts.length !== 1 || verdicts[0] !== "ok") {
      throw new RestoreError(
        `${label} neprošla kontrolou integrity (integrity_check): ${path} — ${verdicts.slice(0, 3).join("; ")}`,
      );
    }
    const fk = db.prepare("PRAGMA foreign_key_check").all();
    if (fk.length > 0) {
      throw new RestoreError(
        `${label} má porušené cizí klíče (foreign_key_check, ${fk.length} řádků): ${path}`,
      );
    }
    for (const [table, columns] of Object.entries(REQUIRED_SCHEMA)) {
      const present = db
        .prepare(`PRAGMA table_info(${table})`)
        .all()
        .map((row) => row.name);
      if (present.length === 0) {
        throw new RestoreError(
          `${label} nemá tabulku ${table} — není to databáze téhle aplikace: ${path}`,
        );
      }
      const missing = columns.filter((col) => !present.includes(col));
      if (missing.length > 0) {
        throw new RestoreError(
          `${label}: tabulce ${table} chybí sloupce ${missing.join(", ")}: ${path}`,
        );
      }
    }
    const version = Number(
      db.prepare("PRAGMA user_version").get()?.user_version ?? 0,
    );
    if (!Number.isInteger(version) || version < 0 || version > KNOWN_SCHEMA_VERSION) {
      throw new RestoreError(
        `${label} má user_version ${version}, tenhle kód zná nejvýš ${KNOWN_SCHEMA_VERSION} — obnovu odmítám, ať novější databázi nepřepíše starší kód: ${path}`,
      );
    }
    return { ...counts(db), userVersion: version };
  } catch (err) {
    if (err instanceof RestoreError) throw err;
    throw new RestoreError(`${label} nejde ověřit: ${path} (${err.message})`);
  } finally {
    db.close();
  }
}

/**
 * Konzistentní kopie databáze `source` do nového souboru `temp`
 * přes VACUUM INTO (včetně WAL transakcí zdroje). `temp` nesmí
 * existovat. Výsledek se ověří a nastaví se mu práva 0600
 * (databáze obsahuje e-maily a tokeny).
 */
function vacuumCopy(source, temp, label) {
  const db = new DatabaseSync(source, { readOnly: true });
  try {
    db.exec(`VACUUM INTO ${sqlLiteral(temp)}`);
  } catch (err) {
    throw new RestoreError(`${label} se nepodařilo zkopírovat: ${err.message}`);
  } finally {
    db.close();
  }
  chmodSync(temp, 0o600);
  fsyncFile(temp);
  return verifyDatabase(temp, label);
}

/** Jedinečný dočasný adresář vedle cíle (stejný filesystém = atomický rename). */
function tempDirBeside(target) {
  const dir = dirname(resolve(target));
  mkdirSync(dir, { recursive: true });
  return mkdtempSync(join(dir, `.${basename(target)}.tmp-`));
}

function backup(target) {
  const sourceStat = lstatOrNull(DB_PATH);
  if (!sourceStat) {
    throw new RestoreError(`Databáze neexistuje: ${DB_PATH}`);
  }
  if (isSameFile(DB_PATH, target)) {
    throw new RestoreError(
      `Cíl zálohy je samotná databáze (${target}) — záloha musí být jiný soubor.`,
    );
  }
  if (lstatOrNull(target)) {
    throw new RestoreError(
      `Záloha už existuje: ${target} — smažte ji, nebo zadejte jinou cestu.`,
    );
  }
  verifyDatabase(DB_PATH, "Databáze");
  const tmpDir = tempDirBeside(target);
  try {
    const temp = join(tmpDir, "backup.db");
    const info = vacuumCopy(DB_PATH, temp, "Záloha");
    // link místo rename: když cíl mezitím vznikl, selže místo přepsání.
    try {
      linkSync(temp, target);
    } catch (err) {
      if (err?.code === "EEXIST") {
        throw new RestoreError(`Záloha už existuje: ${target}`);
      }
      throw err;
    }
    fsyncDir(dirname(resolve(target)));
    console.log(`Záloha hotová: ${target}`);
    console.log(`Událostí: ${info.events}, podnětů: ${info.feedback}`);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

/**
 * Záloha dosavadního cíle před přepsáním: bajtová kopie hlavního
 * souboru i -wal/-shm (i poškozený cíl se zachová tak, jak byl).
 * Vrací cestu zálohy, nebo null, když cíl ani sidecary neexistují.
 */
function backupExistingTarget(target) {
  const parts = ["", "-wal", "-shm"].filter((suffix) =>
    lstatOrNull(`${target}${suffix}`),
  );
  if (parts.length === 0) return null;
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace("T", "-")
    .slice(0, 15);
  const backupPath = `${target}.pred-obnovou-${stamp}-${randomUUID().slice(0, 8)}.db`;
  for (const suffix of parts) {
    copyFileSync(`${target}${suffix}`, `${backupPath}${suffix}`);
    chmodSync(`${backupPath}${suffix}`, 0o600);
    fsyncFile(`${backupPath}${suffix}`);
  }
  fsyncDir(dirname(resolve(target)));
  return backupPath;
}

function restore(source, target, force) {
  // 1) Zdroj: existuje, je to běžný soubor, není to cíl.
  const sourceStat = lstatOrNull(source);
  if (!sourceStat) {
    throw new RestoreError(`Záloha neexistuje: ${source}`);
  }
  let sourceRealStat;
  try {
    sourceRealStat = statSync(source);
  } catch (err) {
    throw new RestoreError(`Záloha nejde přečíst: ${source} (${err.message})`);
  }
  if (!sourceRealStat.isFile()) {
    throw new RestoreError(`Záloha není běžný soubor: ${source}`);
  }
  if (isSameFile(source, target)) {
    throw new RestoreError(
      `Zdroj a cíl obnovy jsou tentýž soubor (${source} = ${target}) — obnova odmítnuta, nic se nezměnilo.`,
    );
  }
  // 2) Cíl: symlink ani adresář se nepřepisuje; existující cíl
  //    (včetně osamělých -wal/-shm) vyžaduje --force.
  const targetStat = lstatOrNull(target);
  if (targetStat?.isSymbolicLink()) {
    throw new RestoreError(
      `Cíl obnovy je symlink: ${target} — obnovte přímo do souboru, na který odkazuje, nebo symlink odstraňte.`,
    );
  }
  if (targetStat && !targetStat.isFile()) {
    throw new RestoreError(`Cíl obnovy není běžný soubor: ${target}`);
  }
  const targetExists =
    targetStat !== null ||
    lstatOrNull(`${target}-wal`) !== null ||
    lstatOrNull(`${target}-shm`) !== null;
  if (targetExists && !force) {
    throw new RestoreError(
      `Cíl už existuje: ${target} — obnova by ho přepsala. Použij --force, nebo jiný cíl.`,
    );
  }
  // 3) Ověřit zdroj DŘÍV, než se sáhne na cíl.
  verifyDatabase(source, "Záloha");

  const tmpDir = tempDirBeside(target);
  const aside = [];
  let preBackup = null;
  try {
    // 4) Konzistentní kopie zdroje (vč. jeho WAL) do temp souboru
    //    vedle cíle + ověření kopie.
    const temp = join(tmpDir, "restore.db");
    const info = vacuumCopy(source, temp, "Obnovená databáze");
    // 5) Záloha dosavadního cíle (chyba tady = cíl nedotčený).
    if (targetExists) {
      preBackup = backupExistingTarget(target);
    }
    // 6) Stale -wal/-shm odsunout stranou (ne mazat), ať je nová
    //    databáze nikdy neuvidí a při chybě jdou vrátit.
    for (const suffix of ["-wal", "-shm"]) {
      const sidecar = `${target}${suffix}`;
      if (lstatOrNull(sidecar)) {
        const asidePath = join(tmpDir, `stale${suffix}`);
        renameSync(sidecar, asidePath);
        aside.push({ from: sidecar, asidePath });
      }
    }
    // 7) Atomický rename temp → cíl.
    try {
      renameSync(temp, target);
    } catch (err) {
      // Vrátit sidecary zpět; hlavní soubor cíle se nezměnil.
      for (const { from, asidePath } of aside) {
        try {
          renameSync(asidePath, from);
        } catch {
          // Záloha cíle z kroku 5 existuje, cesta se vypíše níže.
        }
      }
      aside.length = 0;
      throw new RestoreError(
        `Obnova selhala při nahrazení cíle (${err.message}); původní databáze zůstala na místě.` +
          (preBackup ? ` Její záloha: ${preBackup}` : ""),
      );
    }
    fsyncDir(dirname(resolve(target)));
    // 8) Ověřit, co je teď na cíli. Když to nesedí, vrátit původní.
    let verified;
    try {
      verified = verifyDatabase(target, "Obnovená databáze");
      if (verified.events !== info.events || verified.feedback !== info.feedback) {
        throw new RestoreError(
          "Počty řádků po obnově nesedí s ověřenou kopií zdroje.",
        );
      }
    } catch (err) {
      rollback(target, preBackup, aside, tmpDir);
      throw new RestoreError(
        `Obnova se neověřila (${err.message}); původní databáze byla vrácena zpět.` +
          (preBackup ? ` Její záloha: ${preBackup}` : ""),
      );
    }
    console.log(`Obnova hotová: ${target}`);
    console.log(`Událostí: ${verified.events}, podnětů: ${verified.feedback}`);
    if (preBackup) {
      console.log(`Záloha předchozí databáze: ${preBackup}`);
    }
  } finally {
    // Temp adresář vč. odsunutých stale sidecarů; po úspěchu už
    // nejsou potřeba (původní stav drží záloha z kroku 5).
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

/**
 * Vrátí původní cíl ze zálohy po neúspěšném ověření obnovené DB:
 * vadný nový soubor se odsuneme do temp adresáře, záloha se
 * zkopíruje zpět přes temp + rename a sidecary se vrátí.
 * Best-effort: když ani to nejde, záloha zůstává na disku a její
 * cesta je v chybové hlášce volajícího.
 */
function rollback(target, preBackup, aside, tmpDir) {
  try {
    if (lstatOrNull(target)) {
      renameSync(target, join(tmpDir, "failed-restore.db"));
    }
    if (preBackup && existsSync(preBackup)) {
      const temp = join(tmpDir, "rollback.db");
      copyFileSync(preBackup, temp);
      chmodSync(temp, 0o600);
      fsyncFile(temp);
      renameSync(temp, target);
    }
    for (const { from, asidePath } of aside) {
      if (existsSync(asidePath)) renameSync(asidePath, from);
    }
    aside.length = 0;
    fsyncDir(dirname(resolve(target)));
  } catch {
    // Záloha preBackup zůstává; operátor ji může obnovit ručně.
  }
}

function main() {
  let parsed;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (err) {
    if (err instanceof UsageError) {
      console.error(err.message);
      process.exit(2);
    }
    throw err;
  }
  try {
    if (parsed.mode === "restore") {
      restore(parsed.source, parsed.target, parsed.force);
    } else {
      backup(parsed.target);
    }
  } catch (err) {
    console.error(`Chyba: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}

// Spustit jen jako skript, ne při importu z testů.
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main();
}
