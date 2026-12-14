/**
 * E-smlouva dobrovolníka Bezpečně se Samem.
 *
 * Přihlášený účet (rodič/dospělý) si zobrazí dobrovolnický kodex
 * a dohodu o dobrovolnické spolupráci, výslovně je odsouhlasí
 * checkboxem a server eviduje: účet, verzi dokumentů, otisk
 * (SHA-256) přesného znění, čas souhlasu a jednosměrný HMAC otisk
 * IP adresy. Samotná IP se nikdy neukládá. Souhlas jde kdykoli
 * odvolat; odvolání se eviduje časem, záznam se nemaže (důkaz
 * o tom, že souhlas existoval a kdy skončil).
 *
 * POZOR: znění je návrh. Právní platnost e-smlouvy, kodexu
 * i dohody musí potvrdit advokát; do té doby se nesmí tvrdit,
 * že jde o právně závazný podpis.
 */
import { createHash, createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const VOLUNTEER_DOC_VERSION = "2026-12-14.1";

export const VOLUNTEER_CODEX_CS = `DOBROVOLNICKÝ KODEX — Bezpečně se Samem (verze ${VOLUNTEER_DOC_VERSION})

1. Respekt: dobrovolník jedná s dětmi, rodiči i ostatními dobrovolníky s respektem, bez diskriminace, nátlaku a ponižování.
2. Nejlepší zájem dítěte je vždy před rychlostí vydání, propagací i osobními zájmy.
3. Mlčenlivost: neveřejné údaje, kontakty a citlivé případy se nesdílejí mimo projekt, a to ani po ukončení spolupráce.
4. Hranice činnosti: dobrovolník dělá jen domluvenou činnost a bez oprávnění nezasahuje do účtů, dat ani produkce.
5. Zákaz vydávat se za odborníka: bez prokazatelné kvalifikace se neposkytují zdravotnické, právní ani psychologické rady.
6. Ohlašovací povinnost: podezření na ohrožení dítěte, zneužívání nebo bezpečnostní chybu dobrovolník okamžitě ohlásí koordinátorovi; v akutním nebezpečí volá 112.
7. Ochrana dětí (safeguarding): žádná role neopravňuje ke kontaktu s dítětem. Dobrovolník nikdy nekontaktuje dítě soukromě (zprávy, hovory, sociální sítě, schůzky ani dárky), nežádá fotografie, adresu ani osobní údaje, nekomunikuje mimo schválené kanály projektu a pokus o soukromý kontakt okamžitě ohlásí koordinátorovi.
8. Střet zájmů (rodinný, finanční, pracovní) se předem oznamuje; dobrovolník se nepodílí na rozhodnutí, z něhož má prospěch.
9. Přístupy jsou jen nezbytné, osobní, nesdílejí se a po ukončení spolupráce se okamžitě odeberou.
10. Obsah pro děti musí být věcně ověřený, bez strašení, bez tvrzení, že pomoc už jede, a s obecnými osobami ve scénářích.`;

export const VOLUNTEER_AGREEMENT_CS = `DOHODA O DOBROVOLNICKÉ SPOLUPRÁCI — Bezpečně se Samem (verze ${VOLUNTEER_DOC_VERSION})

Návrh znění; právní platnost musí potvrdit advokát.

1. Vymezení činnosti: dobrovolník vykonává činnost z vlastní svobodné vůle, bezplatně, bez nároku na odměnu, mzdu či úhradu nákladů. Vztah nezakládá pracovní poměr, dohodu o provedení práce ani dohodu o pracovní činnosti. Rozsah a čas si dobrovolník organizuje podle svých možností.
2. Mlčenlivost: dobrovolník zachovává mlčenlivost o neveřejných informacích, citlivých případech, osobních údajích a technickém zabezpečení projektu, a to i po ukončení spolupráce.
3. Autorská práva: k obsahu vytvořenému pro projekt (texty, grafika, kód, šablony) uděluje dobrovolník projektu nevýhradní, územně a časově neomezenou, bezúplatnou licenci slučitelnou s licencí MIT, včetně práva dílo upravovat a překládat. Autorství se uvádí podle pravidel projektu.
4. Přístupy: oprávnění do administrace či neveřejných částí uděluje koordinátor jen v nezbytném rozsahu a může je kdykoli s okamžitou platností odebrat, zejména při porušení kodexu nebo podezření na zneužití dat.
5. Ukončení: spolupráci může kterákoli strana kdykoli ukončit bez udání důvodu. Po ukončení se odeberou přístupy a dobrovolník smaže neveřejné kopie dat.
6. Evidence souhlasu: server eviduje účet, verzi a otisk tohoto znění, čas souhlasu a jednosměrný otisk IP adresy. Souhlas lze kdykoli odvolat; odvolání ukončuje spolupráci do budoucna.
7. Dobrovolnická spolupráce nenahrazuje odborné posouzení ani právní služby. Citlivý obsah se zveřejní až po odborné revizi.
8. Školení a ověření podle role: přístup do administrace vyžaduje platné školení (safeguarding, GDPR, případně revize obsahu a řešení incidentů, platnost 12 měsíců) a u rolí s osobními údaji dospělých ověření totožnosti koordinátorem. Eviduje se jen modul, verze, čas a ověřovatel, nikdy kopie dokladu. Po vypršení platnosti přístup zaniká do obnovení.`;

export const VOLUNTEER_CODEX_SK = `DOBROVOĽNÍCKY KÓDEX — Bezpečne so Samom (verzia ${VOLUNTEER_DOC_VERSION})

1. Rešpekt: dobrovoľník jedná s deťmi, rodičmi aj ostatnými dobrovoľníkmi s rešpektom, bez diskriminácie, nátlaku a ponižovania.
2. Najlepší záujem dieťaťa je vždy pred rýchlosťou vydania, propagáciou aj osobnými záujmami.
3. Mlčanlivosť: neverejné údaje, kontakty a citlivé prípady sa nezdieľajú mimo projektu, a to ani po ukončení spolupráce.
4. Hranice činnosti: dobrovoľník robí len dohodnutú činnosť a bez oprávnenia nezasahuje do účtov, dát ani produkcie.
5. Zákaz vydávať sa za odborníka: bez preukázateľnej kvalifikácie sa neposkytujú zdravotnícke, právne ani psychologické rady.
6. Ohlasovacia povinnosť: podozrenie na ohrozenie dieťaťa, zneužívanie alebo bezpečnostnú chybu dobrovoľník okamžite ohlási koordinátorovi; v akútnom nebezpečenstve volá 112.
7. Ochrana detí (safeguarding): žiadna rola neoprávňuje na kontakt s dieťaťom. Dobrovoľník nikdy nekontaktuje dieťa súkromne (správy, hovory, sociálne siete, stretnutia ani darčeky), nežiada fotografie, adresu ani osobné údaje, nekomunikuje mimo schválených kanálov projektu a pokus o súkromný kontakt okamžite ohlási koordinátorovi.
8. Konflikt záujmov (rodinný, finančný, pracovný) sa vopred oznamuje; dobrovoľník sa nepodieľa na rozhodnutí, z ktorého má prospech.
9. Prístupy sú len nevyhnutné, osobné, nezdieľajú sa a po ukončení spolupráce sa okamžite odoberú.
10. Obsah pre deti musí byť vecne overený, bez strašenia, bez tvrdenia, že pomoc už ide, a so všeobecnými osobami v scenároch.`;

export const VOLUNTEER_AGREEMENT_SK = `DOHODA O DOBROVOĽNÍCKEJ SPOLUPRÁCI — Bezpečne so Samom (verzia ${VOLUNTEER_DOC_VERSION})

Návrh znenia; právnu platnosť musí potvrdiť advokát.

1. Vymedzenie činnosti: dobrovoľník vykonáva činnosť z vlastnej slobodnej vôle, bezplatne, bez nároku na odmenu, mzdu či úhradu nákladov. Vzťah nezakladá pracovný pomer ani dohodu o vykonaní práce. Rozsah a čas si dobrovoľník organizuje podľa svojich možností.
2. Mlčanlivosť: dobrovoľník zachováva mlčanlivosť o neverejných informáciách, citlivých prípadoch, osobných údajoch a technickom zabezpečení projektu, a to aj po ukončení spolupráce.
3. Autorské práva: k obsahu vytvorenému pre projekt (texty, grafika, kód, šablóny) udeľuje dobrovoľník projektu nevýhradnú, územne a časovo neobmedzenú, bezodplatnú licenciu zlučiteľnú s licenciou MIT vrátane práva dielo upravovať a prekladať. Autorstvo sa uvádza podľa pravidiel projektu.
4. Prístupy: oprávnenia do administrácie či neverejných častí udeľuje koordinátor len v nevyhnutnom rozsahu a môže ich kedykoľvek s okamžitou platnosťou odobrať, najmä pri porušení kódexu alebo podozrení na zneužitie dát.
5. Ukončenie: spoluprácu môže ktorákoľvek strana kedykoľvek ukončiť bez udania dôvodu. Po ukončení sa odoberú prístupy a dobrovoľník zmaže neverejné kópie dát.
6. Evidencia súhlasu: server eviduje účet, verziu a odtlačok tohto znenia, čas súhlasu a jednosmerný odtlačok IP adresy. Súhlas možno kedykoľvek odvolať; odvolanie ukončuje spoluprácu do budúcnosti.
7. Dobrovoľnícka spolupráca nenahrádza odborné posúdenie ani právne služby. Citlivý obsah sa zverejní až po odbornej revízii.
8. Školenie a overenie podľa roly: prístup do administrácie vyžaduje platné školenie (safeguarding, GDPR, prípadne revízia obsahu a riešenie incidentov, platnosť 12 mesiacov) a pri rolách s osobnými údajmi dospelých overenie totožnosti koordinátorom. Eviduje sa len modul, verzia, čas a overovateľ, nikdy kópia dokladu. Po vypršaní platnosti prístup zaniká do obnovenia.`;

export function volunteerDocuments(language = "cs") {
  const sk = language === "sk";
  const codex = sk ? VOLUNTEER_CODEX_SK : VOLUNTEER_CODEX_CS;
  const agreement = sk ? VOLUNTEER_AGREEMENT_SK : VOLUNTEER_AGREEMENT_CS;
  return {
    version: VOLUNTEER_DOC_VERSION,
    language: sk ? "sk" : "cs",
    codex,
    agreement,
    documentHash: volunteerDocumentHash(codex, agreement),
    legalNote: sk
      ? "Návrh znenia. Právnu platnosť e-zmluvy musí potvrdiť advokát."
      : "Návrh znění. Právní platnost e-smlouvy musí potvrdit advokát.",
  };
}

/** Otisk přesného znění obou dokumentů (důkaz, s čím se souhlasilo). */
export function volunteerDocumentHash(codex, agreement) {
  return createHash("sha256").update(`${codex}\n---\n${agreement}`, "utf8").digest("hex");
}

/**
 * Jednosměrný otisk IP (HMAC se serverovým tajemstvím).
 * Bez tajemství se IP neukládá vůbec (null), nikdy jako text.
 */
export function volunteerIpHash(secret, ip) {
  if (!secret || !ip) return null;
  const clean = String(ip).replace(/^::ffff:/, "");
  return createHmac("sha256", secret).update(`volunteer|${clean}`).digest("hex");
}

export function createVolunteerTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS volunteer_agreements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      doc_version TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'cs',
      document_hash TEXT NOT NULL,
      accepted_at TEXT NOT NULL DEFAULT (datetime('now')),
      revoked_at TEXT,
      ip_hash TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_volunteer_user
      ON volunteer_agreements(user_id, id);
  `);
}

function rowToAgreement(row) {
  if (!row) return null;
  return {
    id: row.id,
    version: row.doc_version,
    language: row.language,
    documentHash: row.document_hash,
    acceptedAt: row.accepted_at,
    revokedAt: row.revoked_at,
    active: row.revoked_at === null,
    ipHashStored: row.ip_hash !== null,
  };
}

/** Poslední záznam e-smlouvy účtu (aktivní i odvolaný), nebo null. */
export function getVolunteerAgreement(db, userId) {
  const row = db
    .prepare(
      `SELECT id, doc_version, language, document_hash, accepted_at,
              revoked_at, ip_hash
         FROM volunteer_agreements
        WHERE user_id = ?
        ORDER BY id DESC LIMIT 1`,
    )
    .get(userId);
  return rowToAgreement(row);
}

/**
 * Zaznamená výslovný souhlas s aktuální verzí. Opakovaný souhlas
 * se stejnou aktivní verzí nevytváří duplicitní záznam.
 */
export function acceptVolunteerAgreement(db, userId, { language = "cs", ipHash = null } = {}) {
  const docs = volunteerDocuments(language);
  const current = getVolunteerAgreement(db, userId);
  if (current?.active && current.version === docs.version && current.documentHash === docs.documentHash) {
    return { agreement: current, created: false };
  }
  const info = db
    .prepare(
      `INSERT INTO volunteer_agreements
         (user_id, doc_version, language, document_hash, ip_hash)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(userId, docs.version, docs.language, docs.documentHash, ipHash);
  const row = db
    .prepare(
      `SELECT id, doc_version, language, document_hash, accepted_at,
              revoked_at, ip_hash
         FROM volunteer_agreements WHERE id = ?`,
    )
    .get(info.lastInsertRowid);
  return { agreement: rowToAgreement(row), created: true };
}

/** Odvolá aktivní souhlas (eviduje čas, záznam nemaže). */
export function revokeVolunteerAgreement(db, userId) {
  const current = getVolunteerAgreement(db, userId);
  if (!current?.active) return { agreement: current, revoked: false };
  db.prepare(
    "UPDATE volunteer_agreements SET revoked_at = datetime('now') WHERE id = ? AND revoked_at IS NULL",
  ).run(current.id);
  return { agreement: getVolunteerAgreement(db, userId), revoked: true };
}

/** Textová kopie e-smlouvy pro dobrovolníka (stažení .txt). */
export function volunteerAgreementText(user, agreement) {
  const docs = volunteerDocuments(agreement?.language ?? "cs");
  const sk = docs.language === "sk";
  const lines = [
    sk ? "E-ZMLUVA DOBROVOĽNÍKA — Bezpečne so Samom" : "E-SMLOUVA DOBROVOLNÍKA — Bezpečně se Samem",
    "",
    `${sk ? "Účet" : "Účet"}: ${user.email}`,
    `${sk ? "Verzia dokumentov" : "Verze dokumentů"}: ${agreement?.version ?? docs.version}`,
    `${sk ? "Odtlačok znenia (SHA-256)" : "Otisk znění (SHA-256)"}: ${agreement?.documentHash ?? docs.documentHash}`,
    `${sk ? "Súhlas udelený (UTC)" : "Souhlas udělen (UTC)"}: ${agreement?.acceptedAt ?? "—"}`,
    `${sk ? "Súhlas odvolaný (UTC)" : "Souhlas odvolán (UTC)"}: ${agreement?.revokedAt ?? "—"}`,
    "",
    docs.legalNote,
    "",
    docs.codex,
    "",
    docs.agreement,
    "",
  ];
  return lines.join("\n");
}

// ── PDF kopie ────────────────────────────────────────────────────
// Minimální PDF generátor bez závislostí: vložený subset fontu
// DejaVu Sans (licence DejaVu, viz assets/volunteer-font.ttf)
// jako CIDFontType2 s ToUnicode, takže česká/slovenská diakritika
// je čitelná i kopírovatelná.

const ASSETS_DIR = join(dirname(fileURLToPath(import.meta.url)), "assets");
let fontCache = null;
function loadFont() {
  if (!fontCache) {
    fontCache = {
      ttf: readFileSync(join(ASSETS_DIR, "volunteer-font.ttf")),
      map: JSON.parse(readFileSync(join(ASSETS_DIR, "volunteer-font.json"), "utf8")),
    };
  }
  return fontCache;
}

function wrapLine(line, maxChars) {
  if (line.length <= maxChars) return [line];
  const out = [];
  let rest = line;
  while (rest.length > maxChars) {
    let cut = rest.lastIndexOf(" ", maxChars);
    if (cut < 20) cut = maxChars;
    out.push(rest.slice(0, cut).trimEnd());
    rest = rest.slice(cut).trimStart();
  }
  if (rest) out.push(rest);
  return out;
}

/** PDF kopie e-smlouvy (Buffer). */
export function volunteerAgreementPdf(user, agreement) {
  const { ttf, map } = loadFont();
  const text = volunteerAgreementText(user, agreement);
  const lines = text.split("\n").flatMap((l) => wrapLine(l, 88));
  const perPage = 46;
  const pages = [];
  for (let i = 0; i < lines.length; i += perPage) pages.push(lines.slice(i, i + perPage));

  const glyphHex = (line) =>
    [...line]
      .map((ch) => {
        const g = map[ch] ?? map["?"];
        return g[0].toString(16).padStart(4, "0");
      })
      .join("");

  const objects = [];
  const add = (body) => {
    objects.push(body);
    return objects.length;
  };
  // 1 katalog, 2 stránky, 3 font, 4 CIDFont, 5 deskriptor, 6 font file,
  // 7 ToUnicode, pak dvojice stránka+obsah.
  const pageIds = pages.map((_, i) => 8 + i * 2);
  add("<< /Type /Catalog /Pages 2 0 R >>");
  add(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`);
  add("<< /Type /Font /Subtype /Type0 /BaseFont /DejaVuSans-Volunteer /Encoding /Identity-H /DescendantFonts [4 0 R] /ToUnicode 7 0 R >>");
  const widths = Object.values(map)
    .map(([gid, w]) => `${gid} [${w}]`)
    .join(" ");
  add(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /DejaVuSans-Volunteer /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor 5 0 R /DW 600 /W [${widths}] >>`);
  add(`<< /Type /FontDescriptor /FontName /DejaVuSans-Volunteer /Flags 4 /FontBBox [-1000 -300 2000 1000] /Ascent 900 /Descent -300 /CapHeight 700 /StemV 80 /FontFile2 6 0 R >>`);
  objects.push({ stream: ttf, dict: `<< /Length ${ttf.length} /Length1 ${ttf.length} >>` });
  const cmapEntries = Object.entries(map)
    .map(([ch, [gid]]) => `<${gid.toString(16).padStart(4, "0")}> <${ch.codePointAt(0).toString(16).padStart(4, "0")}>`)
    .join("\n");
  const cmap = `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${Object.keys(map).length} beginbfchar\n${cmapEntries}\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`;
  objects.push({ stream: Buffer.from(cmap, "utf8"), dict: `<< /Length ${Buffer.byteLength(cmap)} >>` });

  for (const [i, pageLines] of pages.entries()) {
    const contentId = pageIds[i] + 1;
    add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`);
    const ops = ["BT /F1 10.5 Tf 48 790 Td 15 TL"];
    for (const line of pageLines) {
      ops.push(line ? `<${glyphHex(line)}> Tj T*` : "T*");
    }
    ops.push("ET");
    const stream = Buffer.from(ops.join("\n"), "utf8");
    objects.push({ stream, dict: `<< /Length ${stream.length} >>` });
  }

  const chunks = [Buffer.from("%PDF-1.5\n%\xe2\xe3\xcf\xd3\n", "latin1")];
  const offsets = [0];
  let pos = chunks[0].length;
  objects.forEach((obj, i) => {
    offsets.push(pos);
    const head = Buffer.from(`${i + 1} 0 obj\n`, "utf8");
    const body =
      typeof obj === "string"
        ? Buffer.from(`${obj}\n`, "utf8")
        : Buffer.concat([
            Buffer.from(`${obj.dict}\nstream\n`, "utf8"),
            obj.stream,
            Buffer.from("\nendstream\n", "utf8"),
          ]);
    const tail = Buffer.from("endobj\n", "utf8");
    chunks.push(head, body, tail);
    pos += head.length + body.length + tail.length;
  });
  const xrefPos = pos;
  const xref =
    `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` +
    offsets
      .slice(1)
      .map((o) => `${String(o).padStart(10, "0")} 00000 n \n`)
      .join("") +
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, "utf8"));
  return Buffer.concat(chunks);
}
