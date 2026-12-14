/**
 * Veřejné stažení aktuální APK z vlastního serveru (1.20.0).
 *
 * Soubor leží mimo webový dist v samostatném download adresáři
 * (APK_DOWNLOAD_DIR; v produkci jen pro čtení namountovaný
 * ~/maly-zachranar/download → /download). Servíruje se výhradně
 * pevné jméno bezpecne-se-samem.apk — žádná cesta od klienta se
 * do souborového systému nepromítá, takže traversal neexistuje.
 *
 * Metadata (verze, versionCode, balíček, velikost, SHA-256) se
 * generují z nasazeného souboru samotného: verze a versionCode se
 * čtou z binárního AndroidManifest.xml uvnitř APK, SHA-256 a
 * velikost z bajtů souboru. Ručně psané hodnoty se nepoužívají;
 * soubor cizího balíčku nebo nečitelný manifest se veřejně
 * nenabídne (fail-closed 404), aby se nikdy neservírovala cizí
 * aplikace pod naší adresou.
 */
import { createHash } from "node:crypto";
import { closeSync, createReadStream, openSync, readSync, statSync } from "node:fs";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";

export const APK_FILENAME = "bezpecne-se-samem.apk";
export const APK_PACKAGE_NAME = "cz.tatovacesta.malyzachranar";
export const APK_MIME_TYPE = "application/vnd.android.package-archive";
export const APK_DOWNLOAD_PATH = `/download/${APK_FILENAME}`;
export const APK_METADATA_PATH = "/download/metadata.json";
export const APK_PUBLIC_URL = `https://zachranar.tatovacesta.cz${APK_DOWNLOAD_PATH}`;
export const APK_METADATA_URL = `https://zachranar.tatovacesta.cz${APK_METADATA_PATH}`;

/** Cesta k nasazenému souboru APK v download adresáři. */
export function apkFilePath(downloadDir) {
  return join(downloadDir, APK_FILENAME);
}

/**
 * Přečte jednu položku ze ZIP archivu (APK) bez načtení celého
 * souboru: konec centrálního adresáře → záznam položky → lokální
 * hlavička → data (stored nebo deflate). Vrací Buffer, nebo null
 * při jakékoli nesrovnalosti (poškozený/cizí soubor).
 */
export function readZipEntry(filePath, entryName) {
  let fd;
  try {
    fd = openSync(filePath, "r");
    const size = statSync(filePath).size;
    // EOCD je na konci, komentář ZIPu může mít až 64 KiB.
    const tailLength = Math.min(size, 22 + 65535);
    const tail = Buffer.alloc(tailLength);
    readSync(fd, tail, 0, tailLength, size - tailLength);
    let eocd = -1;
    for (let i = tailLength - 22; i >= 0; i--) {
      if (tail.readUInt32LE(i) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) return null;
    const entryCount = tail.readUInt16LE(eocd + 10);
    const centralSize = tail.readUInt32LE(eocd + 12);
    const centralOffset = tail.readUInt32LE(eocd + 16);
    if (centralOffset + centralSize > size || entryCount > 100000) return null;
    const central = Buffer.alloc(centralSize);
    readSync(fd, central, 0, centralSize, centralOffset);
    let pos = 0;
    for (let n = 0; n < entryCount; n++) {
      if (pos + 46 > central.length || central.readUInt32LE(pos) !== 0x02014b50) return null;
      const method = central.readUInt16LE(pos + 10);
      const compressedSize = central.readUInt32LE(pos + 20);
      const nameLength = central.readUInt16LE(pos + 28);
      const extraLength = central.readUInt16LE(pos + 30);
      const commentLength = central.readUInt16LE(pos + 32);
      const localOffset = central.readUInt32LE(pos + 42);
      const name = central.toString("utf8", pos + 46, pos + 46 + nameLength);
      if (name === entryName) {
        const local = Buffer.alloc(30);
        readSync(fd, local, 0, 30, localOffset);
        if (local.readUInt32LE(0) !== 0x04034b50) return null;
        const dataOffset =
          localOffset + 30 + local.readUInt16LE(26) + local.readUInt16LE(28);
        if (compressedSize > 16 * 1024 * 1024 || dataOffset + compressedSize > size) return null;
        const compressed = Buffer.alloc(compressedSize);
        readSync(fd, compressed, 0, compressedSize, dataOffset);
        if (method === 0) return compressed;
        if (method === 8) return inflateRawSync(compressed);
        return null;
      }
      pos += 46 + nameLength + extraLength + commentLength;
    }
    return null;
  } catch {
    return null;
  } finally {
    if (fd !== undefined) {
      try { closeSync(fd); } catch { /* už zavřené */ }
    }
  }
}

/** Řetězce z binárního XML (string pool, UTF-8 i UTF-16). */
function parseStringPool(buf, offset) {
  const headerSize = buf.readUInt16LE(offset + 2);
  const stringCount = buf.readUInt32LE(offset + 8);
  const flags = buf.readUInt32LE(offset + 16);
  const stringsStart = buf.readUInt32LE(offset + 20);
  const utf8 = (flags & 0x100) !== 0;
  const strings = [];
  for (let i = 0; i < stringCount; i++) {
    const at = offset + stringsStart + buf.readUInt32LE(offset + headerSize + i * 4);
    if (utf8) {
      // UTF-8 pool: nejdřív délka v znacích, pak délka v bajtech,
      // obě jako 1–2 bajty (horní bit = pokračování).
      let p = at;
      const readLen = () => {
        let v = buf[p++];
        if (v & 0x80) v = ((v & 0x7f) << 8) | buf[p++];
        return v;
      };
      readLen();
      const byteLength = readLen();
      strings.push(buf.toString("utf8", p, p + byteLength));
    } else {
      let length = buf.readUInt16LE(at);
      let p = at + 2;
      if (length & 0x8000) {
        length = ((length & 0x7fff) << 16) | buf.readUInt16LE(p);
        p += 2;
      }
      strings.push(buf.toString("utf16le", p, p + length * 2));
    }
  }
  return strings;
}

/**
 * Z binárního AndroidManifest.xml vytáhne package, versionCode a
 * versionName z elementu <manifest>. Vrací null, když manifest
 * chybí, je poškozený, nebo hodnoty nedávají smysl.
 */
export function parseApkManifest(buf) {
  try {
    if (!buf || buf.length < 8 || buf.readUInt16LE(0) !== 0x0003) return null;
    let strings = [];
    let pos = buf.readUInt16LE(2);
    while (pos + 8 <= buf.length) {
      const type = buf.readUInt16LE(pos);
      const headerSize = buf.readUInt16LE(pos + 2);
      const chunkSize = buf.readUInt32LE(pos + 4);
      if (chunkSize < 8 || pos + chunkSize > buf.length) return null;
      if (type === 0x0001) {
        strings = parseStringPool(buf, pos);
      } else if (type === 0x0102) {
        // Start element: hlavička 16 B + lineNumber/comment (8 B) +
        // ns/name (8 B) + attributeStart/size/count (6 B) + …
        const nameIndex = buf.readUInt32LE(pos + 20);
        const elementName = strings[nameIndex];
        if (elementName === "manifest") {
          const attributeStart = buf.readUInt16LE(pos + 24);
          const attributeSize = buf.readUInt16LE(pos + 26);
          const attributeCount = buf.readUInt16LE(pos + 28);
          const attrs = {};
          for (let i = 0; i < attributeCount; i++) {
            const at = pos + 16 + attributeStart + i * attributeSize;
            const attrName = strings[buf.readUInt32LE(at + 4)];
            const rawValue = buf.readUInt32LE(at + 8);
            const dataType = buf[at + 15];
            const data = buf.readUInt32LE(at + 16);
            if (dataType === 0x10) attrs[attrName] = data; // int
            else if (dataType === 0x03) attrs[attrName] = strings[data];
            else if (rawValue !== 0xffffffff) attrs[attrName] = strings[rawValue];
          }
          const versionCode = attrs.versionCode;
          const version = attrs.versionName;
          const packageName = attrs.package;
          if (
            typeof packageName !== "string" || packageName === "" ||
            !Number.isInteger(versionCode) || versionCode <= 0 ||
            typeof version !== "string" || version.trim() === ""
          ) {
            return null;
          }
          return { packageName, versionCode, version: version.trim() };
        }
      }
      pos += chunkSize;
    }
    return null;
  } catch {
    return null;
  }
}

/** SHA-256 souboru po částech (APK má desítky MB, nečte se celá). */
export function sha256FileSync(filePath) {
  const hash = createHash("sha256");
  const fd = openSync(filePath, "r");
  try {
    const chunk = Buffer.alloc(1024 * 1024);
    let read;
    while ((read = readSync(fd, chunk, 0, chunk.length, null)) > 0) {
      hash.update(chunk.subarray(0, read));
    }
  } finally {
    closeSync(fd);
  }
  return hash.digest("hex");
}

// Cache metadat podle otisku souboru (velikost + mtime + inode):
// hash desítek MB se nepočítá při každém požadavku, ale výměna
// souboru (i při stejné velikosti) cache spolehlivě zneplatní.
let metadataCache = null;

/**
 * Metadata nasazené APK generovaná z jejího souboru, nebo null,
 * když soubor chybí / není čitelný / patří cizímu balíčku.
 * Volající (route) pak odpovídá 404 a nic nenabízí.
 */
export function getApkMetadata(downloadDir) {
  const filePath = apkFilePath(downloadDir);
  let stat;
  try {
    stat = statSync(filePath);
  } catch {
    metadataCache = null;
    return null;
  }
  if (!stat.isFile() || stat.size <= 0) {
    metadataCache = null;
    return null;
  }
  const cacheKey = `${filePath}|${stat.size}|${stat.mtimeMs}|${stat.ino}`;
  if (metadataCache?.key === cacheKey) return metadataCache.metadata;
  const manifest = parseApkManifest(readZipEntry(filePath, "AndroidManifest.xml"));
  if (!manifest || manifest.packageName !== APK_PACKAGE_NAME) {
    metadataCache = null;
    return null;
  }
  const metadata = {
    available: true,
    fileName: APK_FILENAME,
    packageName: manifest.packageName,
    version: manifest.version,
    versionCode: manifest.versionCode,
    sizeBytes: stat.size,
    sha256: sha256FileSync(filePath),
    modifiedAt: stat.mtime.toISOString(),
    downloadUrl: APK_PUBLIC_URL,
    metadataUrl: APK_METADATA_URL,
  };
  metadataCache = { key: cacheKey, metadata };
  return metadata;
}

/** Jen pro testy: zahodit cache metadat. */
export function resetApkMetadataCache() {
  metadataCache = null;
}

/**
 * Jednoduchý Range požadavek (bytes=start-end). Vrací
 * {start, end} (včetně), null bez Range hlavičky, nebo "invalid".
 */
export function parseRangeHeader(header, size) {
  if (header === undefined || header === null || header === "") return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(String(header).trim());
  if (!match || (match[1] === "" && match[2] === "")) return "invalid";
  let start;
  let end;
  if (match[1] === "") {
    const suffix = Number(match[2]);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return "invalid";
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === "" ? size - 1 : Number(match[2]);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) return "invalid";
    if (start >= size || end < start) return "invalid";
    end = Math.min(end, size - 1);
  }
  return { start, end };
}

/**
 * Odeslání APK souboru s přesným názvem a MIME typem Android
 * balíčku. HEAD vrátí jen hlavičky. Range umožní pokračování
 * přerušeného stažení. Volající počítá stažení anonymně jen pro
 * plný GET bez Range (viz server.mjs) — tady se nic neukládá.
 */
export function sendApkFile(req, res, downloadDir, metadata) {
  const filePath = apkFilePath(downloadDir);
  const range = parseRangeHeader(req.get("range"), metadata.sizeBytes);
  res.setHeader("Content-Type", APK_MIME_TYPE);
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${APK_FILENAME}"`,
  );
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("ETag", `"sha256-${metadata.sha256}"`);
  // Krátká cache + revalidace přes ETag; aktualizace se pozná
  // z metadat (/api/version, metadata.json jsou no-store).
  res.setHeader("Cache-Control", "public, max-age=300, must-revalidate");
  if (range === "invalid") {
    res.setHeader("Content-Range", `bytes */${metadata.sizeBytes}`);
    return res.status(416).json({ ok: false, error: "Neplatný rozsah stažení." });
  }
  if (req.get("if-none-match") === `"sha256-${metadata.sha256}"` && !range) {
    return res.status(304).end();
  }
  const start = range ? range.start : 0;
  const end = range ? range.end : metadata.sizeBytes - 1;
  if (range) {
    res.status(206);
    res.setHeader("Content-Range", `bytes ${start}-${end}/${metadata.sizeBytes}`);
  }
  res.setHeader("Content-Length", String(end - start + 1));
  if (req.method === "HEAD") return res.end();
  const stream = createReadStream(filePath, { start, end });
  stream.on("error", () => {
    if (!res.headersSent) res.status(500).json({ ok: false, error: "Soubor se nepodařilo odeslat." });
    else res.destroy();
  });
  return stream.pipe(res);
}
